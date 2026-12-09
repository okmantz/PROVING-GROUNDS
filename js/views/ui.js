import { html } from '../lib/dom.js';
export const head = (title, sub, actions = '') => html`<header class="page-head"><div><h1>${title}</h1>${sub && html`<p class="lede">${sub}</p>`}</div>${actions && html`<div class="row">${actions}</div>`}</header>`;
export const tabs = (items, active) => html`<nav class="tabs" aria-label="Sections">${items.map(([href, label, id]) => html`<a href="${href}" ${id === active ? 'aria-current="page"' : ''}>${label}</a>`)}</nav>`;
export const bar = (value, max, label) => html`<div class="bar" role="progressbar" aria-label="${label}" aria-valuemin="0" aria-valuemax="${max}" aria-valuenow="${Math.min(value, max)}"><i style="width:${max ? Math.min(100, value / max * 100) : 0}%"></i></div>`;
export const empty = (title, text, action = '') => html`<div class="empty"><h3>${title}</h3><p>${text}</p>${action}</div>`;
export const go = hash => { location.hash = hash; };
// Stable shuffle so quiz options do not move between renders.
export function shuffled(items, seed){
  let h = 2166136261;
  for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) { h = (Math.imul(h, 48271) + 1) >>> 0; const j = (h >>> 8) % (i + 1); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
export function ics(title, date, details = ''){
  const clean = s => String(s).replace(/\\/g, '\\\\').replace(/\r?\n/g, '\\n').replace(/[,;]/g, m => '\\' + m);
  const day = date.replaceAll('-', '');
  const next = new Date(date + 'T12:00'); next.setDate(next.getDate() + 1);
  const end = next.toISOString().slice(0, 10).replaceAll('-', '');
  return ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Proving Grounds//EN','BEGIN:VEVENT',`UID:${day}-${Math.random().toString(36).slice(2)}@provinggrounds`,
    `DTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d{3}/g, '')}`,`DTSTART;VALUE=DATE:${day}`,`DTEND;VALUE=DATE:${end}`,`SUMMARY:${clean(title)}`,`DESCRIPTION:${clean(details)}`,'END:VEVENT','END:VCALENDAR'].join('\r\n');
}
