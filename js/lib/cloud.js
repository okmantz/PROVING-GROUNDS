// Minimal Supabase client over REST (no third-party script).
import { CONFIG } from '../config.js';
import * as store from './store.js';

export const enabled = !!(CONFIG.supabaseUrl && CONFIG.supabaseKey);
const base = CONFIG.supabaseUrl.replace(/\/+$/, '');
const SKEY = 'pg:cloud-session';
let session = null;
try { session = JSON.parse(localStorage.getItem(SKEY) || 'null'); } catch {}

const keep = s => {
  session = s;
  if (s) localStorage.setItem(SKEY, JSON.stringify(s)); else localStorage.removeItem(SKEY);
};
export const currentUser = () => session?.user || null;

async function call(path, { method = 'GET', body, headers = {}, token } = {}){
  const res = await fetch(base + path, {
    method,
    headers: { apikey: CONFIG.supabaseKey, 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}), ...headers },
    body: body ? JSON.stringify(body) : undefined
  });
  const text = await res.text();
  let data = null; try { data = text ? JSON.parse(text) : null; } catch { data = text; }
  if (!res.ok) {
    const err = new Error(data?.msg || data?.error_description || data?.message || `Request failed (${res.status})`);
    err.status = res.status; err.code = data?.code || data?.error_code; throw err;
  }
  return data;
}

function adopt(d){
  keep({ access_token: d.access_token, refresh_token: d.refresh_token, expires_at: Math.floor(Date.now()/1000) + (d.expires_in || 3600), user: d.user });
}
const here = () => location.origin + location.pathname;

export async function signUp(email, password, name){
  const d = await call('/auth/v1/signup?redirect_to=' + encodeURIComponent(here()), { method: 'POST', body: { email, password, data: { name } } });
  if (d?.access_token) { adopt(d); return { signedIn: true }; }
  return { signedIn: false };
}
export async function signIn(email, password){
  adopt(await call('/auth/v1/token?grant_type=password', { method: 'POST', body: { email, password } }));
}
export const recover = email => call('/auth/v1/recover?redirect_to=' + encodeURIComponent(here()), { method: 'POST', body: { email } });

let refreshing = null;
async function token(){
  if (!session) return null;
  if (session.expires_at - 60 > Date.now()/1000) return session.access_token;
  refreshing ||= call('/auth/v1/token?grant_type=refresh_token', { method: 'POST', body: { refresh_token: session.refresh_token } })
    .then(adopt)
    .catch(e => { if (e.status === 400 || e.status === 401) { keep(null); location.reload(); } throw e; })
    .finally(() => { refreshing = null; });
  await refreshing;
  return session?.access_token;
}
export const api = async (path, opts = {}) => call(path, { ...opts, token: await token() });
export const anonApi = (path, opts = {}) => call(path, opts);

export const updatePassword = password => api('/auth/v1/user', { method: 'PUT', body: { password } });
export async function signOut(){
  try { await api('/auth/v1/logout?scope=local', { method: 'POST' }); } catch {}
  keep(null);
}
export async function deleteAccount(){
  await api('/rest/v1/rpc/delete_my_account', { method: 'POST', body: {} });
  keep(null);
}

// Handles links from confirmation / password-reset emails.
export async function consumeRedirect(){
  if (!enabled || !/(access_token|error_description)=/.test(location.hash)) return null;
  const p = new URLSearchParams(location.hash.slice(1));
  history.replaceState(null, '', location.pathname);
  if (p.get('error_description')) return { error: p.get('error_description') };
  const access_token = p.get('access_token');
  const user = await call('/auth/v1/user', { token: access_token });
  adopt({ access_token, refresh_token: p.get('refresh_token'), expires_in: +p.get('expires_in') || 3600, user });
  return { type: p.get('type') };
}

// ── sync ─────────────────────────────────────────────────
export let status = enabled ? 'idle' : 'device';
const watchers = new Set();
export const watch = f => { watchers.add(f); return () => watchers.delete(f); };
const setStatus = s => { status = s; watchers.forEach(f => f(s)); };

let running = null, again = false, timer = null;
export function schedule(ms = 2500){
  if (!enabled || !session) return;
  clearTimeout(timer); timer = setTimeout(sync, ms);
}

async function pull(uid){
  const key = 'pg:cursor:' + uid;
  // Step back a minute so rows committed out of order are not missed.
  const saved = localStorage.getItem(key);
  const since = saved ? new Date(Date.parse(saved) - 60000).toISOString() : '1970-01-01T00:00:00Z';
  let offset = 0, newest = saved, changed = false;
  for (;;) {
    const rows = await api(`/rest/v1/records?select=id,kind,data,updated_ms,deleted,synced_at&user_id=eq.${uid}&synced_at=gt.${encodeURIComponent(since)}&order=synced_at.asc,id.asc&limit=500&offset=${offset}`);
    if (store.ownerId() !== uid) return false;
    for (const row of rows) {
      newest = row.synced_at;
      const local = store.record(row.id), ms = Number(row.updated_ms);
      if (local && local.updatedAt >= ms) continue;
      // Two devices edited the same page: keep the losing text as its own copy.
      if (local?.dirty && local.kind === 'doc' && !row.deleted && local.data.text !== row.data.text) {
        store.put('doc', { ...local.data, id: undefined, title: (local.data.title || 'Untitled') + ' (copy from this device)' }, crypto.randomUUID());
      }
      store.applyRemote({ id: row.id, kind: row.kind, data: row.data, updatedAt: ms, deleted: row.deleted, dirty: false });
      changed = true;
    }
    if (rows.length < 500) break;
    offset += 500;
  }
  if (newest) localStorage.setItem(key, newest);
  return changed;
}
async function push(uid){
  const queue = store.dirty();
  for (let i = 0; i < queue.length; i += 40) {
    if (store.ownerId() !== uid) return;
    const batch = queue.slice(i, i + 40).map(r => ({ id: r.id, kind: r.kind, data: r.data, updatedAt: r.updatedAt, deleted: r.deleted }));
    await api('/rest/v1/records?on_conflict=user_id,id', {
      method: 'POST', headers: { Prefer: 'resolution=merge-duplicates,return=minimal' },
      body: batch.map(r => ({ user_id: uid, id: r.id, kind: r.kind, data: r.data, updated_ms: r.updatedAt, deleted: r.deleted }))
    });
    batch.forEach(r => store.markClean(r.id, r.updatedAt));
  }
}
// Callers that arrive mid-sync wait for the same run, so "sync then log out" is safe.
export function sync(){
  const uid = session?.user?.id;
  if (!enabled || !uid || store.ownerId() !== uid) return Promise.resolve();
  if (running) { again = true; return running; }
  setStatus('syncing');
  running = (async () => {
    try {
      const changed = await pull(uid);
      await push(uid);
      setStatus('synced');
      if (changed) store.emitRemote();
    } catch (e) {
      console.warn('Sync failed', e);
      setStatus(navigator.onLine ? 'error' : 'offline');
    } finally {
      running = null;
      if (again) { again = false; schedule(500); }
    }
  })();
  return running;
}
