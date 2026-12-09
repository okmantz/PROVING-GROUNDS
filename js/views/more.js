import { html, set, on } from '../lib/dom.js';
import * as store from '../lib/store.js';
import * as auth from '../lib/auth.js';
import { head } from './ui.js';
import { PACKS } from '../disciplines/registry.js';

const ITEMS = [
  ['#/work', 'Paid work', 'Career paths, live jobs and paying markets', 'M4 8h16v12H4zM9 8V5h6v3'],
  ['#/community', 'Community', 'Circles, groups and organisations', 'M8 11a3 3 0 100-6 3 3 0 000 6zm8 0a3 3 0 100-6 3 3 0 000 6zM2 20c0-3 3-5 6-5s6 2 6 5m0-5c3-1 8 1 8 5'],
  ['#/progress', 'Progress', 'Streaks, habits and milestones', 'M4 20V11m6 9V4m6 16v-6m5 6H3'],
  ['#/portfolio', 'Portfolio', 'Your public page and sample pieces', 'M5 3h14v18H5zM9 8h6M9 12h6M9 16h3'],
  ['#/settings', 'Settings', 'Goals, appearance, account and backups', 'M4 7h10m4 0h2M4 17h2m4 0h10M16 5v4M8 15v4']
];

export default function more(el, { app }){
  const u = auth.user(), s = store.settings(), who = s.name || u?.name || 'Writer';
  const planned = PACKS.filter(p => !p.enabled).map(p => p.name);
  set(el, html`${head('More', '')}
    <ul class="menu">${ITEMS.map(([h, t, d, icon]) => html`<li><a href="${h}"><span class="menu-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="${icon}"/></svg></span><span class="menu-text"><strong>${t}</strong><small>${d}</small></span><span class="menu-go" aria-hidden="true">›</span></a></li>`)}</ul>
    <section class="panel account-card"><div class="me-row"><span class="avatar" aria-hidden="true">${who.trim().charAt(0).toUpperCase() || 'W'}</span><span><strong>${who}</strong><small class="muted">${u?.email || ''}</small></span></div>
      <button class="btn ghost" data-out>Log out</button></section>
    ${planned.length > 0 && html`<p class="fine center">${planned.join(' and ')} are planned next.</p>`}`);
  on(el, 'click', '[data-out]', () => app.signOut());
}
