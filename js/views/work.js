import { html, set, on, ext, niceDate, dayKey } from '../lib/dom.js';
import * as store from '../lib/store.js';
import { pack } from '../disciplines/registry.js';
import { head, tabs, bar, empty } from './ui.js';
import { entryCard, trackEntry, contactSheet } from './publish.js';

const TABS = [['#/work/paths','Career paths','paths'], ['#/work/live','Live remote jobs','live'], ['#/work/boards','Job boards','boards'], ['#/work/markets','Paying markets','markets']];
const CACHE = 'pg:jobs';
const MATCH = /\b(writer|writing|editor|editorial|copywriter|copy|content|journalist|proofread\w*|screenwriter|author|ghostwrit\w*|communications)\b/i;
const NOT = /\b(video editor|photo editor|software|engineer|developer|designer)\b/i;
const decode = s => new DOMParser().parseFromString(String(s || ''), 'text/html').body.textContent.trim();

async function fetchJobs(force){
  try {
    const c = JSON.parse(localStorage.getItem(CACHE) || 'null');
    if (!force && c && Date.now() - c.at < 6 * 3600e3) return c;
  } catch {}
  const urls = ['industry=copywriting', 'tag=writer', 'tag=editor'].map(q => 'https://jobicy.com/api/v2/remote-jobs?count=50&' + q);
  const results = await Promise.allSettled(urls.map(u => fetch(u).then(r => r.ok ? r.json() : Promise.reject(new Error(r.status)))));
  if (results.every(r => r.status === 'rejected')) throw new Error('unreachable');
  const seen = new Set(), jobs = [];
  for (const r of results) for (const j of r.value?.jobs || []) {
    const title = decode(j.jobTitle);
    if (seen.has(j.id) || !MATCH.test(title) || NOT.test(title)) continue;
    seen.add(j.id);
    jobs.push({ title, company: decode(j.companyName), url: j.url, geo: decode(j.jobGeo), type: [].concat(j.jobType || []).join(', '), level: decode(j.jobLevel), date: String(j.pubDate || '').slice(0, 10) });
  }
  jobs.sort((a, b) => b.date.localeCompare(a.date));
  const out = { at: Date.now(), jobs };
  try { localStorage.setItem(CACHE, JSON.stringify(out)); } catch {}
  return out;
}

export default function work(el, { args }){
  const section = args[0] || 'paths';
  let jobs = [], q = '', alive = true;
  const frame = body => html`${head('Paid work', 'Small jobs, first credits and full roles to get a writing career moving.')}${tabs(TABS, section)}${body}`;

  const paths = () => {
    const done = new Set(store.get('paths')?.done || []);
    set(el, frame(html`<p>Choose one path. Tick steps as you finish them.</p>${pack().paths.map(p => {
      const n = p.steps.filter((_, i) => done.has(p.id + i)).length;
      return html`<details class="path" ${n > 0 && n < p.steps.length ? 'open' : ''} data-path="${p.id}"><summary><strong>${p.name}</strong><span class="muted">${p.who}, ${n} of ${p.steps.length}</span></summary>
        ${bar(n, p.steps.length, p.name)}<ul class="steps">${p.steps.map(([label, link], i) => html`<li><label><input type="checkbox" data-step="${p.id + i}" ${done.has(p.id + i) ? 'checked' : ''}><span>${label}</span></label>${link !== '#/work' && html`<a href="${link}">Go</a>`}</li>`)}</ul></details>`;
    })}`));
  };
  const jobList = () => {
    const box = el.querySelector('[data-jobs]');
    if (!box) return;
    const shown = jobs.filter(j => (j.title + ' ' + j.company + ' ' + j.geo + ' ' + j.type).toLowerCase().includes(q.toLowerCase()));
    set(box, shown.length ? html`<ul class="list jobs">${shown.map((j, i) => html`<li class="split"><span>${ext(j.url, j.title, 'job-title')}<br><span class="muted">${[j.company, j.geo, j.type, j.level].filter(Boolean).join(', ')}${j.date && `, posted ${niceDate(j.date)}`}</span></span>
      <button class="btn ghost small" data-job="${jobs.indexOf(j)}">Track</button></li>`)}</ul>` : empty('No matching jobs', 'Try fewer words, or check the job boards tab.'));
  };
  const live = force => {
    set(el, frame(html`<div class="filters"><input type="search" aria-label="Filter jobs" placeholder="Filter: junior, contract, USA…" value="${q}"><button class="btn ghost" data-reload>Refresh</button></div>
      <p class="fine">Listings from ${ext('https://jobicy.com', 'Jobicy')}. Remote roles posted by third parties: verify the employer, and never pay to apply.</p>
      <div data-jobs><p class="muted">Loading current openings…</p></div>`));
    fetchJobs(force).then(r => { if (!alive) return; jobs = r.jobs; jobList(); })
      .catch(() => { const box = el.querySelector('[data-jobs]'); if (alive && box) set(box, empty('Live jobs did not load', 'You may be offline, or the job service is unavailable. The job boards tab always works.', html`<a class="btn" href="#/work/boards">Open job boards</a>`)); });
  };
  const draw = () => {
    if (section === 'live') return live();
    if (section === 'boards') return set(el, frame(html`<div class="grid">${pack().directory.filter(x => x.cat === 'job').map(entryCard)}</div>`));
    if (section === 'markets') return set(el, frame(html`<p>Places that pay for finished work, and databases that find more.</p><div class="grid">${pack().directory.filter(x => x.cat === 'market' || x.cat === 'screen').map(entryCard)}</div>`));
    paths();
  };
  draw();
  on(el, 'change', '[data-step]', (e, t) => {
    const done = new Set(store.get('paths')?.done || []);
    t.checked ? done.add(t.dataset.step) : done.delete(t.dataset.step);
    store.put('paths', { done: [...done] }, 'paths');
    const d = t.closest('details'), boxes = [...d.querySelectorAll('[data-step]')], n = boxes.filter(b => b.checked).length;
    d.querySelector('summary .muted').textContent = `${pack().paths.find(p => p.id === d.dataset.path).who}, ${n} of ${boxes.length}`;
    d.querySelector('.bar i').style.width = (n / boxes.length * 100) + '%';
  });
  on(el, 'input', 'input[type=search]', (e, t) => { q = t.value; jobList(); });
  on(el, 'click', '[data-reload]', () => live(true));
  on(el, 'click', '[data-track]', (e, t) => trackEntry(t.dataset.track));
  on(el, 'click', '[data-job]', (e, t) => { const j = jobs[+t.dataset.job]; contactSheet(null, { type: 'job', name: j.title, org: j.company, url: j.url }); });
  return { destroy(){ alive = false; } };
}
