// Local-first record store. IndexedDB per account; cloud.js syncs it.
import { uid, dayKey } from './dom.js';

let db = null, owner = null;
const mem = new Map();
const listeners = new Set();
let memoryOnly = false;

const req = r => new Promise((res, rej) => { r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });

export const deviceId = (() => {
  try {
    let d = localStorage.getItem('pg:device');
    if (!d) { d = uid().slice(0, 8); localStorage.setItem('pg:device', d); }
    return d;
  } catch { return uid().slice(0, 8); }
})();

export async function open(userId){
  close(); owner = userId;
  try {
    const r = indexedDB.open('pg-' + userId, 1);
    r.onupgradeneeded = () => r.result.createObjectStore('records', { keyPath: 'id' });
    db = await req(r);
    for (const rec of await req(db.transaction('records').objectStore('records').getAll())) mem.set(rec.id, rec);
    memoryOnly = false;
  } catch (e) {
    console.warn('Storage unavailable; changes will not survive a reload.', e);
    memoryOnly = true;
  }
}
export function close(){ if (db) db.close(); db = null; owner = null; mem.clear(); }
export const isMemoryOnly = () => memoryOnly;
export const ownerId = () => owner;

function persist(rec){
  if (!db) return;
  try {
    const tx = db.transaction('records', 'readwrite');
    tx.objectStore('records').put(rec);
    tx.onerror = () => console.error('Save failed', tx.error);
  } catch (e) { console.error('Save failed', e); }
}
const emit = why => listeners.forEach(f => f(why));
export const subscribe = f => { listeners.add(f); return () => listeners.delete(f); };

export const get = id => { const r = mem.get(id); return r && !r.deleted ? r.data : null; };
export const record = id => mem.get(id);
export const list = kind => [...mem.values()].filter(r => r.kind === kind && !r.deleted).map(r => r.data);

export function put(kind, data, id = data.id || uid()){
  const prev = mem.get(id);
  const now = Math.max(Date.now(), (prev?.updatedAt || 0) + 1);
  const rec = { id, kind, data: { ...data, id }, updatedAt: now, deleted: false, dirty: true };
  mem.set(id, rec); persist(rec); emit('local');
  return rec.data;
}
export const patch = (id, changes) => { const r = mem.get(id); return r ? put(r.kind, { ...r.data, ...changes }, id) : null; };
export function remove(id){
  const r = mem.get(id); if (!r) return;
  const rec = { ...r, data: { id }, deleted: true, dirty: true, updatedAt: Math.max(Date.now(), r.updatedAt + 1) };
  mem.set(id, rec); persist(rec); emit('local');
}
// Used by sync only.
export function applyRemote(rec){ mem.set(rec.id, rec); persist(rec); }
export const dirty = () => [...mem.values()].filter(r => r.dirty);
export function markClean(id, updatedAt){
  const r = mem.get(id);
  if (r && r.updatedAt === updatedAt) { r.dirty = false; persist(r); }
}
export const emitRemote = () => emit('remote');

// ── backup ───────────────────────────────────────────────
export const exportAll = () => ({ app: 'proving-grounds', version: 1, exportedAt: new Date().toISOString(),
  records: [...mem.values()].filter(r => !r.deleted).map(({ id, kind, data, updatedAt }) => ({ id, kind, data, updatedAt })) });
export function importAll(blob){
  if (blob?.app !== 'proving-grounds' || !Array.isArray(blob.records)) throw new Error('That file is not a Proving Grounds backup.');
  let n = 0;
  for (const r of blob.records) {
    if (!r.id || !r.kind || !r.data) continue;
    const cur = mem.get(r.id);
    if (cur && cur.updatedAt >= r.updatedAt) continue;
    const rec = { id: r.id, kind: r.kind, data: r.data, updatedAt: r.updatedAt || Date.now(), deleted: false, dirty: true };
    mem.set(rec.id, rec); persist(rec); n++;
  }
  emit('local'); return n;
}
export async function destroy(userId){
  if (owner === userId) close();
  await new Promise(res => { const r = indexedDB.deleteDatabase('pg-' + userId); r.onsuccess = r.onerror = r.onblocked = () => res(); });
}

// ── settings & activity ──────────────────────────────────
export const DEFAULT_SETTINGS = { id: 'settings', name: '', minutes: 20, wordGoal: 300, days: [1,2,3,4,5], forms: ['fiction'], theme: 'auto', onboarded: false, bio: '', city: '' };
export const settings = () => ({ ...DEFAULT_SETTINGS, ...(get('settings') || {}) });
export const saveSettings = c => put('settings', { ...settings(), ...c }, 'settings');

export function logActivity({ words = 0, seconds = 0, sprints = 0, drills = 0 }){
  if (!words && !seconds && !sprints && !drills) return;
  const date = dayKey(), id = `day:${date}:${deviceId}`;
  const d = get(id) || { date, words: 0, seconds: 0, sprints: 0, drills: 0 };
  put('day', { ...d, words: d.words + words, seconds: d.seconds + seconds, sprints: d.sprints + sprints, drills: d.drills + drills }, id);
}
export function days(){
  const out = {};
  for (const d of list('day')) {
    const t = out[d.date] ||= { date: d.date, words: 0, seconds: 0, sprints: 0, drills: 0 };
    t.words += d.words; t.seconds += d.seconds; t.sprints += d.sprints; t.drills += d.drills;
  }
  return out;
}
export const goalMet = (d, s = settings()) => !!d && (d.seconds >= s.minutes * 60 || (s.wordGoal > 0 && d.words >= s.wordGoal));
// Consecutive goal days. Days off never break a streak; today only counts once met.
export function streak(){
  const all = days(), s = settings();
  let n = 0, d = new Date();
  if (goalMet(all[dayKey(d)], s)) n++;
  for (let i = 1; i < 1500; i++) {
    d.setDate(d.getDate() - 1);
    if (goalMet(all[dayKey(d)], s)) n++;
    else if (s.days.includes(d.getDay())) break;
  }
  return n;
}
