import { html, set, on, uid, ext, sheet, confirmBox, formData, toast, copy, download, dayKey, addDays, niceDate, safeUrl, num } from '../lib/dom.js';
import * as store from '../lib/store.js';
import * as ai from '../lib/ai.js';
import { pack } from '../disciplines/registry.js';
import { head, tabs, empty, go, ics } from './ui.js';

export const STAGES = ['Researching','Ready','Sent','Replied','Requested','Won','Closed'];
const TYPES = { agent: 'Agent', editor: 'Editor', magazine: 'Magazine', producer: 'Producer or manager', job: 'Job application', client: 'Client prospect' };
const VET = ['Charges me no reading or representation fee', 'Has verifiable work or sales in my area', 'I read the current guidelines', 'I searched Writer Beware'];
const TABS = [['#/publish/directory','Directory','directory'], ['#/publish/pipeline','Pipeline','pipeline'], ['#/publish/leads','Clients','leads'], ['#/publish/tools','Letters','tools'], ['#/publish/rate','Rates','rate']];
const frame = (active, body) => html`${head('Publishing desk', 'Find the right people, write to them well, and never lose track.')}${tabs(TABS, active)}${body}`;

export function addContact(data){
  return store.put('contact', { type: 'agent', stage: 'Researching', name: '', org: '', email: '', url: '', next: '', notes: '', vet: [], log: [], createdAt: Date.now(), ...data }, uid());
}

export function contactSheet(id, defaults = {}, after = () => {}){
  const c = id ? store.get(id) : { type: 'agent', stage: 'Researching', vet: [], log: [], ...defaults };
  const s = sheet(id ? c.name || 'Contact' : 'Add to pipeline', html`<form>
    <div class="two"><label>Name<input name="name" required value="${c.name || ''}"></label><label>Company or publication<input name="org" value="${c.org || ''}"></label></div>
    <div class="two"><label>Type<select name="type">${Object.entries(TYPES).map(([k, v]) => html`<option value="${k}" ${c.type === k ? 'selected' : ''}>${v}</option>`)}</select></label>
      <label>Stage<select name="stage">${STAGES.map(x => html`<option ${c.stage === x ? 'selected' : ''}>${x}</option>`)}</select></label></div>
    <div class="two"><label>Email<input name="email" type="email" value="${c.email || ''}"></label><label>Website<input name="url" inputmode="url" value="${c.url || ''}"></label></div>
    <div class="two"><label>Follow up on<input name="next" type="date" value="${c.next || ''}"></label><label>Project<input name="project" value="${c.project || ''}"></label></div>
    <label>Notes (why they fit, response window, personal detail)<textarea name="notes" rows="3">${c.notes || ''}</textarea></label>
    <fieldset class="checks"><legend>Vetting</legend>${VET.map((v, i) => html`<label><input type="checkbox" name="vet" value="${i}" ${(c.vet || []).includes(i) ? 'checked' : ''}><span>${v}</span></label>`)}</fieldset>
    <label>Add to history<input name="entry" placeholder="Sent query, left voicemail, got full request…"></label>
    ${(c.log || []).length > 0 && html`<ul class="log">${[...c.log].reverse().map(x => html`<li><span class="muted">${niceDate(x.at)}</span> ${x.text}</li>`)}</ul>`}
    <div class="row end">
      ${id && html`<button type="button" class="btn ghost danger" data-del>Delete</button><button type="button" class="btn ghost" data-ics>Add follow-up to calendar</button><button type="button" class="btn ghost" data-write>Write to them</button>`}
      ${safeUrl(c.url) && ext(c.url, 'Visit site', 'btn ghost')}
      <button class="btn">Save</button></div></form>`, { wide: true });
  const form = s.el.querySelector('form');
  const save = () => {
    if (!form.reportValidity()) return null;
    const fd = new FormData(form), d = formData(form);
    const log = [...(c.log || [])];
    if (d.entry.trim()) log.push({ at: dayKey(), text: d.entry.trim() });
    delete d.entry;
    // Moving to "Sent" is recorded so the numbers stay honest.
    if (d.stage !== c.stage && d.stage === 'Sent') { log.push({ at: dayKey(), text: 'Marked as sent' }); if (!d.next) d.next = dayKey(addDays(new Date(), c.type === 'client' ? 4 : 42)); }
    const data = { ...c, ...d, vet: fd.getAll('vet').map(Number), log, everSent: c.everSent || ['Sent','Replied','Requested','Won'].includes(d.stage) };
    return id ? store.put('contact', data, id) : addContact(data);
  };
  form.addEventListener('submit', e => { e.preventDefault(); if (save()) { s.close(); toast('Saved'); after(); } });
  on(s.el, 'click', '[data-del]', async () => { s.close(); if (await confirmBox('Delete this contact?', 'Their notes and history will be removed.')) { store.remove(id); after(); } });
  on(s.el, 'click', '[data-ics]', () => {
    const saved = save(); if (!saved) return;
    if (!saved.next) return toast('Set a follow-up date first.');
    download('follow-up.ics', ics('Follow up: ' + saved.name, saved.next, saved.notes), 'text/calendar'); after();
  });
  on(s.el, 'click', '[data-write]', () => {
    const saved = save(); if (!saved) return;
    const tool = { agent: 'query', editor: 'editor', magazine: 'cover', producer: 'screenquery', job: 'follow', client: 'cold' }[saved.type];
    s.close(); go(`#/publish/tools/${tool}?contact=${id}`);
  });
}

// ── CSV ─────────────────────────────────────────────────
const COLS = ['name','org','type','stage','email','url','next','project','notes'];
const toCsv = rows => [COLS.join(','), ...rows.map(r => COLS.map(k => {
  let v = String(r[k] ?? ''); if (/^[=+\-@]/.test(v)) v = "'" + v;
  return `"${v.replaceAll('"', '""')}"`;
}).join(','))].join('\r\n');
export function parseCsv(text){
  const rows = [[]]; let cell = '', quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) { if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; } else if (c === '"') quoted = false; else cell += c; }
    else if (c === '"') quoted = true;
    else if (c === ',') { rows.at(-1).push(cell); cell = ''; }
    else if (c === '\n') { rows.at(-1).push(cell); cell = ''; rows.push([]); }
    else if (c !== '\r') cell += c;
  }
  rows.at(-1).push(cell);
  return rows.filter(r => r.some(x => x.trim()));
}
function importCsv(file, type, after){
  file.text().then(text => {
    const [header, ...rows] = parseCsv(text.replace(/^﻿/, ''));
    const keys = (header || []).map(h => h.trim().toLowerCase());
    const alias = { name: ['name','agent','contact','full name'], org: ['org','agency','company','publication','organisation','organization'], email: ['email','e-mail'], url: ['url','website','link'], notes: ['notes','note'], stage: ['stage','status'], type: ['type'], next: ['next','follow up','follow-up'], project: ['project','title'] };
    const col = k => keys.findIndex(h => alias[k].includes(h));
    if (col('name') < 0 && col('org') < 0) return toast('The file needs a header row with a “name” or “company” column.');
    let n = 0;
    for (const r of rows.slice(0, 2000)) {
      const get = k => (col(k) >= 0 ? (r[col(k)] || '').trim() : '');
      const name = get('name') || get('org'); if (!name) continue;
      const stage = STAGES.find(x => x.toLowerCase() === get('stage').toLowerCase()) || 'Researching';
      addContact({ name, org: get('org'), email: get('email'), url: get('url'), notes: get('notes'), project: get('project'), stage,
        type: TYPES[get('type')] ? get('type') : type, next: /^\d{4}-\d{2}-\d{2}$/.test(get('next')) ? get('next') : '' });
      n++;
    }
    toast(`Imported ${n}`); after();
  }).catch(() => toast('Could not read that file.'));
}

// ── directory ───────────────────────────────────────────
export function entryCard(x){
  const kind = { agency: 'agent', editor: 'editor', market: 'magazine', screen: 'producer', job: 'job' }[x.cat];
  return html`<article class="folio"><h3>${x.name}</h3><p class="muted">${x.cost}</p><p>${x.desc}</p>${x.tip && html`<p class="fine">${x.tip}</p>`}
    <div class="row">${ext(x.url, 'Visit', 'btn small')}${kind && html`<button class="btn ghost small" data-track="${x.name}">Track</button>`}</div></article>`;
}
export function trackEntry(name){
  const x = pack().directory.find(d => d.name === name);
  const type = { agency: 'agent', editor: 'editor', market: 'magazine', screen: 'producer', job: 'job' }[x.cat] || 'agent';
  contactSheet(null, { name: x.name, org: x.name, url: x.url, type });
}
const search = q => 'https://duckduckgo.com/?q=' + encodeURIComponent(q);

function directory(el){
  let cat = 'agentdb', q = '', mine = false;
  const s = store.settings();
  const results = () => {
    const term = q.trim().toLowerCase();
    return pack().directory.filter(x => (term ? (x.name + ' ' + x.desc + ' ' + x.tip).toLowerCase().includes(term) : x.cat === cat)
      && (!mine || !x.forms.length || x.forms.some(f => s.forms.includes(f))));
  };
  const list = () => { const r = results(); set(el.querySelector('[data-results]'), r.length ? r.map(entryCard) : empty('No matches', 'Try another word or turn off the “my forms” filter.')); };
  const draw = () => {
    set(el, frame('directory', html`
      <details class="matcher"><summary>Build a targeted search</summary>
        <form data-match><div class="two"><label>Your genre or niche<input name="genre" placeholder="upmarket thriller, roofing companies…" required></label><label>Your city (for groups)<input name="city" value="${s.city || ''}"></label></div>
        <button class="btn">Make my searches</button></form><div data-links></div></details>
      <div class="filters"><input type="search" placeholder="Search the directory" aria-label="Search the directory" value="${q}">
        <label class="chip"><input type="checkbox" data-mine ${mine ? 'checked' : ''}><span>Only my forms</span></label></div>
      <div class="chips scroll">${pack().categories.map(c => html`<button class="chip-btn" data-cat="${c.id}" aria-pressed="${c.id === cat && !q}">${c.name}</button>`)}</div>
      <p class="fine">Compiled December 2026. A listing is not an endorsement or a promise that anyone is open. Confirm on their site.</p>
      <div class="grid" data-results></div>`));
    list();
  };
  draw();
  on(el, 'click', '[data-cat]', (e, t) => { cat = t.dataset.cat; q = ''; draw(); });
  on(el, 'input', 'input[type=search]', (e, t) => { q = t.value; list(); });
  on(el, 'change', '[data-mine]', (e, t) => { mine = t.checked; list(); });
  on(el, 'click', '[data-track]', (e, t) => trackEntry(t.dataset.track));
  on(el, 'submit', '[data-match]', (e, f) => {
    e.preventDefault();
    const { genre, city } = formData(f); store.saveSettings({ city });
    const year = new Date().getFullYear();
    const links = [
      [`Agents seeking ${genre}`, `literary agent "open to queries" ${genre} ${year}`], [`Agent wish lists: ${genre}`, `manuscriptwishlist ${genre}`],
      [`Editors who specialise in ${genre}`, `freelance developmental editor ${genre}`], [`Magazines and small presses: ${genre}`, `${genre} open submissions ${year} paying`],
      [`Contests and fellowships`, `${genre} writing contest fellowship ${year} no entry fee`], [`Writing groups near you`, `writers critique group ${city || 'online'} ${genre}`]
    ];
    set(el.querySelector('[data-links]'), html`<ul class="list">${links.map(([l, query]) => html`<li>${ext(search(query), l)}</li>`)}</ul>`);
  });
}

// ── pipeline ────────────────────────────────────────────
function board(el, leads){
  let stage = 'All';
  const type = leads ? 'client' : 'agent';
  const mine = () => store.list('contact').filter(c => leads ? c.type === 'client' : c.type !== 'client');
  const draw = () => {
    const all = mine();
    const shown = all.filter(c => stage === 'All' || c.stage === stage).sort((a, b) => (a.next || '9').localeCompare(b.next || '9') || b.createdAt - a.createdAt);
    const sent = all.filter(c => c.everSent).length;
    const replied = all.filter(c => ['Replied','Requested','Won'].includes(c.stage) || (c.everSent && c.stage === 'Closed' && c.log.some(l => /repl|reject|pass|declin/i.test(l.text)))).length;
    const todayTouches = all.reduce((a, c) => a + (c.log || []).filter(l => l.at === dayKey()).length, 0);
    set(el, frame(leads ? 'leads' : 'pipeline', html`
      ${leads && html`<section class="panel finder"><h2>Find prospects</h2>
        <p>Pick who you write for. Open the searches, look at each business yourself, and add the ones with a problem you can see and fix.</p>
        <form data-find><div class="two"><label>Type of business<input name="niche" required placeholder="dentists, freight brokers, bakeries"></label><label>Place (or leave blank)<input name="place" value="${store.settings().city || ''}"></label></div><button class="btn">Show searches</button></form>
        <div data-links></div>
        <p class="fine">Use contact details businesses publish for enquiries, say who you are, and stop when asked. Anti-spam and calling laws apply to you.</p></section>`}
      <div class="stats">
        <div><strong>${all.length}</strong><span>tracked</span></div><div><strong>${sent}</strong><span>sent</span></div>
        <div><strong>${sent ? Math.round(replied / sent * 100) : 0}%</strong><span>replied</span></div>
        ${leads ? html`<div><strong>${todayTouches} / 3</strong><span>touches today</span></div>` : html`<div><strong>${all.filter(c => c.stage === 'Requested').length}</strong><span>requests</span></div>`}
      </div>
      <div class="row"><button class="btn" data-add>Add ${leads ? 'prospect' : 'contact'}</button><label class="btn ghost">Import CSV<input type="file" accept=".csv,text/csv" data-import hidden></label>${all.length > 0 && html`<button class="btn ghost" data-export>Export CSV</button>`}</div>
      <div class="chips scroll">${['All', ...STAGES].map(x => html`<button class="chip-btn" data-stage="${x}" aria-pressed="${x === stage}">${x} ${x === 'All' ? all.length : all.filter(c => c.stage === x).length}</button>`)}</div>
      ${shown.length ? html`<ul class="list contacts">${shown.map(c => html`<li><button data-open="${c.id}"><strong>${c.name}</strong>
          <span>${[c.org !== c.name && c.org, TYPES[c.type], c.stage].filter(Boolean).join(', ')}</span>
          ${c.next && !['Won','Closed'].includes(c.stage) && html`<em class="${c.next <= dayKey() ? 'due' : ''}">Follow up ${niceDate(c.next)}</em>`}</button></li>`)}</ul>`
        : empty(stage === 'All' ? (leads ? 'No prospects yet' : 'Your pipeline is empty') : 'Nothing at this stage',
            leads ? 'Add the first business you could genuinely help.' : 'Add agents, editors, magazines or applications. “Track” in the directory fills most of it for you.', '')}`));
  };
  draw();
  on(el, 'click', '[data-stage]', (e, t) => { stage = t.dataset.stage; draw(); });
  on(el, 'click', '[data-add]', () => contactSheet(null, { type }, draw));
  on(el, 'click', '[data-open]', (e, t) => contactSheet(t.dataset.open, {}, draw));
  on(el, 'click', '[data-export]', () => download(leads ? 'prospects.csv' : 'pipeline.csv', toCsv(mine()), 'text/csv'));
  on(el, 'change', '[data-import]', (e, t) => { if (t.files[0]) importCsv(t.files[0], type, draw); });
  on(el, 'submit', '[data-find]', (e, f) => {
    e.preventDefault();
    const { niche, place } = formData(f), at = place ? ' ' + place : '';
    set(el.querySelector('[data-links]'), html`<ul class="list">
      <li>${ext('https://www.google.com/maps/search/' + encodeURIComponent(niche + at), 'Map of businesses')}</li>
      <li>${ext(search(`${niche}${at} contact`), 'Their websites and contact pages')}</li>
      <li>${ext('https://www.linkedin.com/search/results/people/?keywords=' + encodeURIComponent('marketing manager ' + niche), 'Marketing people on LinkedIn')}</li>
      <li>${ext(search(`${niche}${at} "blog" 2023`), 'Neglected blogs (a ready-made reason to write)')}</li>
      <li>${ext(search(`${niche} hiring freelance writer`), 'Who is already looking to hire')}</li></ul>`);
  });
  return { refresh: draw };
}

// ── letters & scripts ───────────────────────────────────
function toolList(el){
  const groups = {};
  pack().generators.forEach(g => (groups[g.group] ||= []).push(g));
  set(el, frame('tools', html`${Object.entries(groups).map(([name, items]) => html`<h2>${name}</h2><div class="grid">${items.map(g => html`<a class="folio" href="#/publish/tools/${g.id}"><h3>${g.name}</h3><p>${g.blurb}</p></a>`)}</div>`)}`));
}

function tool(el, g, query){
  const draftId = 'letter:' + g.id;
  const saved = store.get(draftId)?.fields || {};
  const contact = query.get('contact') ? store.get(query.get('contact')) : null;
  const values = { ...saved };
  for (const f of g.fields) {
    if (f.from === 'name' && !values[f.k]) values[f.k] = store.settings().name;
    // An agency or magazine tracked by its own name is not a person to greet.
    if (contact && f.from === 'contact') values[f.k] = contact.name !== contact.org ? contact.name : '';
    if (contact && f.from === 'org') values[f.k] = contact.org || contact.name;
    if (f.type === 'select' && !values[f.k]) values[f.k] = f.options[0];
  }
  let manual = false, timer = null;
  const script = g.group === 'Call scripts', builder = g.group === 'Builders';
  const field = f => html`<label>${f.label}${f.type === 'area' ? html`<textarea name="${f.k}" rows="3" placeholder="${f.ph || ''}">${values[f.k] || ''}</textarea>`
    : f.type === 'select' ? html`<select name="${f.k}">${f.options.map(o => html`<option ${values[f.k] === o ? 'selected' : ''}>${o}</option>`)}</select>`
    : html`<input name="${f.k}" type="${f.type}" placeholder="${f.ph || ''}" value="${values[f.k] || ''}">`}${f.help && html`<small>${f.help}</small>`}</label>`;
  const first = g.build(values);
  set(el, html`<a class="back" href="#/publish/tools">All letters and scripts</a>${head(g.name, g.blurb)}
    <div class="composer">
      <form>${g.fields.map(field)}</form>
      <div class="output">
        ${!script && !builder && html`<label>Subject<input data-subject value="${first.subject || ''}"></label>`}
        <label>${script ? 'Your script' : 'Draft (you can edit it)'}<textarea data-body rows="20">${first.body}</textarea></label>
        <button class="link" data-reset hidden>Rebuild from the fields</button>
        <ul class="scorecard" aria-live="polite"></ul>
        <div class="row"><button class="btn" data-copy>Copy</button>
          ${!script && !builder && html`<button class="btn ghost" data-mail>Open in email</button>`}
          <button class="btn ghost" data-dl>Download</button>
          ${contact && html`<button class="btn ghost" data-log>Mark as sent to ${contact.name}</button>`}
          <button class="btn ghost" data-ai>${script ? 'Rehearse with AI' : 'Improve with AI'}</button></div>
      </div>
    </div>`);
  const form = el.querySelector('form'), body = el.querySelector('[data-body]'), subj = el.querySelector('[data-subject]'), reset = el.querySelector('[data-reset]');
  const score = () => {
    const checks = g.check(values, { subject: subj?.value || '', body: body.value });
    set(el.querySelector('.scorecard'), checks.map(c => html`<li class="${c.ok ? 'ok' : 'no'}"><span aria-hidden="true">${c.ok ? '✓' : '○'}</span> ${c.text}<span class="sr">${c.ok ? ' (done)' : ' (to do)'}</span></li>`));
  };
  const rebuild = () => { const o = g.build(values); body.value = o.body; if (subj) subj.value = o.subject || ''; };
  const persist = () => { clearTimeout(timer); timer = null; store.put('letter', { fields: values }, draftId); };
  form.addEventListener('input', () => {
    Object.assign(values, formData(form));
    if (!manual) rebuild();
    score(); clearTimeout(timer); timer = setTimeout(persist, 700);
  });
  form.addEventListener('submit', e => e.preventDefault());
  body.addEventListener('input', () => { manual = true; reset.hidden = false; score(); });
  on(el, 'click', '[data-reset]', () => { manual = false; reset.hidden = true; rebuild(); score(); });
  on(el, 'click', '[data-copy]', () => copy(body.value));
  on(el, 'click', '[data-dl]', () => download(g.name + '.txt', (subj ? `Subject: ${subj.value}\n\n` : '') + body.value));
  on(el, 'click', '[data-mail]', () => {
    const url = `mailto:${encodeURIComponent(contact?.email || '').replace('%40', '@')}?subject=${encodeURIComponent(subj.value)}&body=${encodeURIComponent(body.value.replace(/\n/g, '\r\n'))}`;
    if (url.length > 1900) { copy(body.value); toast('Too long for a mail link, so it was copied. Paste it into your email.'); }
    else location.href = url;
  });
  on(el, 'click', '[data-log]', (e, t) => {
    const c = store.get(contact.id); if (!c) return;
    store.patch(c.id, { stage: ['Researching','Ready'].includes(c.stage) ? 'Sent' : c.stage, everSent: true, next: dayKey(addDays(new Date(), c.type === 'client' ? 4 : 42)), log: [...(c.log || []), { at: dayKey(), text: 'Sent: ' + g.name }] });
    t.disabled = true; toast('Logged, with a follow-up date set');
  });
  on(el, 'click', '[data-ai]', () => ai.panel(script ? 'Call rehearsal' : 'AI edit',
    script ? 'You coach writers on professional phone calls. Give the five toughest things the other person is likely to say, a strong honest answer to each, and two things to avoid. Plain text.'
      : 'You are a seasoned publishing professional. Improve the draft for clarity and voice. Never invent credits, comparable titles, facts or plot events; keep any [brackets]. Return the revised draft, then three short notes on what changed. Plain text.',
    `${g.name}\n\n${subj ? 'Subject: ' + subj.value + '\n\n' : ''}${body.value}`));
  score();
  return { destroy(){ if (timer) persist(); } };
}

function rate(el){
  const saved = store.get('rate') || { income: 24000, costs: 3000, tax: 25, weeks: 46, hours: 12, speed: 400 };
  set(el, frame('rate', html`<section class="panel">
    <h2>Your floor rate</h2><p>The least you can charge and still hit your target. Quote above it.</p>
    <form>
      <div class="two"><label>Take-home you want per year<input name="income" type="number" min="0" value="${saved.income}"></label><label>Business costs per year<input name="costs" type="number" min="0" value="${saved.costs}"></label></div>
      <div class="two"><label>Tax to set aside (%)<input name="tax" type="number" min="0" max="70" value="${saved.tax}"></label><label>Working weeks per year<input name="weeks" type="number" min="1" max="52" value="${saved.weeks}"></label></div>
      <div class="two"><label>Billable hours per week<input name="hours" type="number" min="1" max="80" value="${saved.hours}"></label><label>Finished words per hour, including research<input name="speed" type="number" min="50" value="${saved.speed}"></label></div>
    </form><div class="stats" aria-live="polite" data-out></div>
    <p class="fine">An estimate for planning, not tax advice.</p></section>`));
  const form = el.querySelector('form');
  const calc = save => {
    const v = Object.fromEntries(Object.entries(formData(form)).map(([k, x]) => [k, Math.max(0, +x || 0)]));
    const gross = v.income / (1 - Math.min(v.tax, 70) / 100) + v.costs;
    const hourly = gross / Math.max(1, v.weeks * v.hours);
    set(el.querySelector('[data-out]'), html`<div><strong>$${num(Math.ceil(hourly))}</strong><span>per billable hour</span></div>
      <div><strong>$${(hourly / Math.max(50, v.speed)).toFixed(2)}</strong><span>per word</span></div>
      <div><strong>$${num(Math.ceil(hourly * 1000 / Math.max(50, v.speed)))}</strong><span>per 1,000-word piece</span></div>`);
    if (save) store.put('rate', v, 'rate');
  };
  form.addEventListener('input', () => calc(false));
  form.addEventListener('change', () => calc(true));
  calc(false);
}

export default function publish(el, { args, query }){
  const [section = 'directory', sub] = args;
  if (section === 'pipeline') return board(el, false);
  if (section === 'leads') return board(el, true);
  if (section === 'rate') return rate(el);
  if (section === 'tools') {
    const g = sub && pack().generators.find(x => x.id === sub);
    return g ? tool(el, g, query) : toolList(el);
  }
  return directory(el);
}
