import { html, set, $, toast, sheet, formData, on } from './lib/dom.js';
import * as store from './lib/store.js';
import * as auth from './lib/auth.js';
import * as cloud from './lib/cloud.js';
import { authScreen, onboarding } from './views/auth.js';
import today from './views/today.js';
import library, { editor } from './views/studio.js';
import learn, { course, lessonView } from './views/learn.js';
import publish from './views/publish.js';
import work from './views/work.js';
import community, { circle } from './views/community.js';
import progress from './views/progress.js';
import portfolio, { publicPage } from './views/portfolio.js';
import settings from './views/settings.js';
import more from './views/more.js';

// Every file this one imports has loaded by the time this line runs, which is what
// js/boot-guard.js is waiting to hear.
window.__pgReady = true;

const root = $('#app');
const TITLES = { today: 'Today', write: 'Studio', learn: 'Courses', course: 'Courses', lesson: 'Lesson', publish: 'Publishing desk', work: 'Paid work', community: 'Community', circle: 'Community', progress: 'Progress', portfolio: 'Portfolio', settings: 'Settings', more: 'More' };
const ROUTES = { today, write: (el, p) => p.args[0] ? editor(el, p) : library(el, p), learn, course, lesson: lessonView, publish, work, community, circle, progress, portfolio, settings, more };
const SECTION = { course: 'learn', lesson: 'learn', circle: 'community' };
const NAV = [['today','Today','M4 11l8-7 8 7v9h-5v-6H9v6H4z'], ['write','Write','M4 20h4L19 9l-4-4L4 16zM13 7l4 4'], ['learn','Learn','M3 6l9-3 9 3-9 3zM6 9v6c3 3 9 3 12 0V9'], ['publish','Publish','M3 11l18-8-8 18-2-8z'],
  ['work','Paid work','M4 8h16v12H4zM9 8V5h6v3'], ['community','Community','M8 11a3 3 0 100-6 3 3 0 000 6zm8 0a3 3 0 100-6 3 3 0 000 6zM2 20c0-3 3-5 6-5s6 2 6 5m0-5c3-1 8 1 8 5'], ['progress','Progress','M4 20V11m6 9V4m6 16v-6m5 6H3'], ['portfolio','Portfolio','M5 3h14v18H5zM9 8h6M9 12h6M9 16h3'], ['settings','Settings','M4 7h10m4 0h2M4 17h2m4 0h10M16 5v4M8 15v4'], ['more','More','M5 12h.01M12 12h.01M19 12h.01']];
const icon = d => html`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const link = ([id, label, d], cls = '') => html`<a href="#/${id}" data-nav="${id}" class="${cls}">${icon(d)}<span>${label}</span></a>`;

let view = null, running = false;

// Keeps the phone's status bar and browser chrome matched to the page colour.
function themeColor(){
  requestAnimationFrame(() => {
    const c = getComputedStyle(document.documentElement).getPropertyValue('--desk').trim();
    if (!c) return;
    document.querySelectorAll('meta[name=theme-color]').forEach(m => m.remove());
    const m = document.createElement('meta'); m.name = 'theme-color'; m.content = c; document.head.append(m);
  });
}
window.matchMedia?.('(prefers-color-scheme: dark)').addEventListener?.('change', themeColor);

const app = {
  theme(){
    const t = store.settings().theme;
    if (t === 'auto') delete document.documentElement.dataset.theme; else document.documentElement.dataset.theme = t;
    themeColor();
  },
  async signOut(){ leave(); await auth.signOut(); running = false; location.hash = ''; location.reload(); }
};

function leave(){ view?.destroy?.(); view = null; document.querySelectorAll('dialog').forEach(d => d.close()); }

const parse = () => {
  const [path, qs] = location.hash.replace(/^#\/?/, '').split('?');
  const [name = 'today', ...args] = path.split('/').filter(Boolean).map(decodeURIComponent);
  return { name, args, query: new URLSearchParams(qs || '') };
};

function route(){
  let p; try { p = parse(); } catch { p = { name: 'today', args: [], query: new URLSearchParams() }; }
  if (p.name === 'p') { leave(); running = false; document.body.classList.remove('in-app'); return publicPage(root, p.args[0] || ''); }
  if (!running) return boot();
  if (!ROUTES[p.name]) p = { ...p, name: 'today', args: [] };
  leave();
  const main = $('#main');
  const el = document.createElement('div'); el.className = 'view';
  main.replaceChildren(el);
  const section = SECTION[p.name] || p.name;
  document.querySelectorAll('[data-nav]').forEach(a => {
    const on = a.dataset.nav === section || (a.dataset.nav === 'more' && a.closest('.tabbar') && ['work','community','progress','portfolio','settings'].includes(section));
    on ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current');
  });
  document.body.classList.toggle('writing', p.name === 'write' && !!p.args[0]);
  document.title = (TITLES[p.name] || 'Today') + ' · Proving Grounds';
  try { view = ROUTES[p.name](el, { ...p, app }) || null; }
  catch (e) { console.error(e); set(el, html`<div class="empty"><h3>This screen hit a problem</h3><p>${e.message}</p><a class="btn" href="#/today">Go to Today</a></div>`); }
  window.scrollTo(0, 0);
}

function shell(){
  document.body.classList.add('in-app');
  const u = auth.user(), s = store.settings(), who = s.name || u?.name || u?.email || 'Writer';
  set(root, html`
    <aside class="side"><a class="brand" href="#/today"><img src="icons/icon.svg" alt="" width="30" height="30"> Proving Grounds</a>
      <nav aria-label="Main">${NAV.slice(0, 9).map(n => link(n))}</nav>
      <a class="me" href="#/settings" aria-label="Account and settings"><span class="avatar" aria-hidden="true">${who.trim().charAt(0).toUpperCase() || 'W'}</span><span class="me-text"><strong>${who}</strong><small class="sync" data-sync></small></span></a></aside>
    <main id="main" tabindex="-1"></main>
    <nav class="tabbar" aria-label="Main">${[...NAV.slice(0, 4), NAV[9]].map(n => link(n))}</nav>`);
  showSync(cloud.status);
}
function showSync(s){
  const el = $('[data-sync]');
  if (el) { el.dataset.state = s; el.textContent = { device: 'Saved on this device', idle: 'Connected', syncing: 'Syncing…', synced: 'All changes synced', offline: 'Offline. Saved here, will sync.', error: 'Sync problem. Saved here, will retry.' }[s]; }
}

let booting = false;
async function boot(){
  if (booting) return;
  booting = true;
  try {
    let redirect = null;
    try { redirect = await cloud.consumeRedirect(); } catch (e) { redirect = { error: e.message }; }
    const user = auth.user();
    if (!user) {
      document.body.classList.remove('in-app');
      const el = document.createElement('div'); root.replaceChildren(el);
      authScreen(el, () => { if (!location.hash.startsWith('#/p/')) location.hash = '#/today'; boot(); }, redirect?.error || '');
      return;
    }
    await store.open(user.id);
    if (cloud.enabled) {
      // Fetch the account before deciding whether this writer needs onboarding.
      await Promise.race([cloud.sync(), new Promise(r => setTimeout(r, store.get('settings') ? 0 : 6000))]);
    }
    app.theme();
    if (!store.settings().onboarded) {
      document.body.classList.remove('in-app');
      const el = document.createElement('div'); root.replaceChildren(el);
      onboarding(el, () => { location.hash = '#/today'; boot(); });
      return;
    }
    navigator.storage?.persist?.();
    shell(); running = true; route();
    if (redirect?.type === 'recovery') {
      const s = sheet('Choose a new password', html`<form><label>New password<input type="password" name="password" minlength="8" required autocomplete="new-password"></label><div class="row end"><button class="btn">Save password</button></div></form>`);
      on(s.el, 'submit', 'form', async (e, f) => { e.preventDefault(); try { await auth.changePassword(formData(f).password); s.close(); toast('Password changed'); } catch (x) { toast(x.message); } });
    }
  } catch (e) {
    console.error(e);
    set(root, html`<div class="empty"><h3>Proving Grounds could not start</h3><p>${e.message}</p></div>`);
  } finally { booting = false; }
}

store.subscribe(why => {
  if (why === 'local') cloud.schedule();
  if (why === 'remote') { app.theme(); if (!document.querySelector('dialog[open]')) view?.refresh?.(); }
});
cloud.watch(showSync);
window.addEventListener('hashchange', route);
window.addEventListener('online', () => cloud.schedule(300));
document.addEventListener('visibilitychange', () => cloud.schedule(document.hidden ? 0 : 800));
setInterval(() => { if (!document.hidden) cloud.schedule(0); }, 90000);
$('.skip')?.addEventListener('click', e => { e.preventDefault(); $('#main')?.focus(); });
themeColor();
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
route();
