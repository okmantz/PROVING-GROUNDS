import { html, set, on, uid, words, num, sheet, confirmBox, toast, download, formData, niceDate, esc, dayKey } from '../lib/dom.js';
import * as store from '../lib/store.js';
import * as ai from '../lib/ai.js';
import { pack } from '../disciplines/registry.js';
import { FLAGS } from '../disciplines/writing/analysis.js';
import { head, empty, go, bar } from './ui.js';

const formName = id => pack().forms.find(f => f.id === id)?.name || 'Writing';

export function createProject({ title, form, target = 0, note = '', text = '' }){
  const projectId = uid(), docId = uid();
  store.put('project', { title, form, target, createdAt: Date.now() }, projectId);
  store.put('doc', { projectId, title, text, note, order: 0, editedAt: Date.now() }, docId);
  return docId;
}
const docsOf = pid => store.list('doc').filter(d => d.projectId === pid).sort((a, b) => a.order - b.order);

export default function library(el){
  const draw = () => {
    const projects = store.list('project').map(p => {
      const docs = docsOf(p.id);
      return { ...p, docs, count: docs.reduce((a, d) => a + words(d.text), 0), edited: Math.max(0, ...docs.map(d => d.editedAt || 0)) };
    }).filter(p => p.docs.length).sort((a, b) => b.edited - a.edited);
    set(el, html`${head('Studio', 'Your manuscripts, saved as you type.', html`<button class="btn" data-new>New project</button>`)}
      ${projects.length ? html`<div class="grid">${projects.map(p => html`
        <article class="folio"><a href="#/write/${[...p.docs].sort((a, b) => (b.editedAt || 0) - (a.editedAt || 0))[0].id}">
          <h3>${p.title || 'Untitled'}</h3><p class="muted">${formName(p.form)}, ${p.docs.length} ${p.docs.length === 1 ? 'section' : 'sections'}</p>
          <p><strong>${num(p.count)}</strong> words${p.target ? ` of ${num(p.target)}` : ''}</p>
          ${p.target > 0 && bar(p.count, p.target, 'Manuscript progress')}
          <p class="fine">Edited ${niceDate(new Date(p.edited).toISOString())}</p></a>
          <button class="link" data-edit="${p.id}">Project settings</button></article>`)}</div>`
      : empty('No manuscripts yet', 'Create a project for a book, script, poem collection or client piece.', html`<button class="btn" data-new>New project</button>`)}`);
  };
  const projectForm = p => html`<form>
      <label>Title<input name="title" required value="${p?.title || ''}"></label>
      <label>Form<select name="form">${pack().forms.map(f => html`<option value="${f.id}" ${p?.form === f.id ? 'selected' : ''}>${f.name}</option>`)}</select></label>
      <label>Target word count (optional)<input name="target" type="number" min="0" step="500" value="${p?.target || ''}"></label>
      <div class="row end">${p && html`<button type="button" class="btn danger ghost" data-delete>Delete project</button>`}<button class="btn">${p ? 'Save changes' : 'Create project'}</button></div></form>`;
  draw();
  on(el, 'click', '[data-new]', () => {
    const s = sheet('New project', projectForm());
    on(s.el, 'submit', 'form', (e, f) => { e.preventDefault(); const d = formData(f); const id = createProject({ title: d.title.trim() || 'Untitled', form: d.form, target: +d.target || 0 }); s.close(); go('#/write/' + id); });
  });
  on(el, 'click', '[data-edit]', (e, t) => {
    const p = store.get(t.dataset.edit);
    const s = sheet('Project settings', projectForm(p));
    on(s.el, 'submit', 'form', (ev, f) => { ev.preventDefault(); const d = formData(f); store.patch(p.id, { title: d.title.trim() || 'Untitled', form: d.form, target: +d.target || 0 }); s.close(); draw(); });
    on(s.el, 'click', '[data-delete]', async () => {
      s.close();
      if (!await confirmBox('Delete this project?', `“${p.title}” and all its sections will be removed from your account.`)) return;
      docsOf(p.id).forEach(d => { store.list('snapshot').filter(v => v.docId === d.id).forEach(v => store.remove(v.id)); store.remove(d.id); });
      store.remove(p.id); draw();
    });
  });
  return { refresh: draw };
}

// ── screenplay (Fountain) ───────────────────────────────
export function fountain(text){
  const lines = text.split('\n'), out = [];
  let inDialogue = false;
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i].trim();
    if (!l) { inDialogue = false; out.push({ t: 'blank', text: '' }); continue; }
    if (/^(INT|EXT|EST|INT\.?\/EXT|I\/E)[. ]/i.test(l)) out.push({ t: 'scene', text: l.toUpperCase() });
    else if (/TO:$/.test(l) && l === l.toUpperCase()) out.push({ t: 'transition', text: l });
    else if (!inDialogue && l === l.toUpperCase() && /[A-Z]/.test(l) && l.length < 40 && !/[.!?]$/.test(l.replace(/\)$/, '')) && lines[i + 1]?.trim()) { out.push({ t: 'character', text: l }); inDialogue = true; }
    else if (inDialogue && /^\(.*\)$/.test(l)) out.push({ t: 'paren', text: l });
    else out.push({ t: inDialogue ? 'dialogue' : 'action', text: l });
  }
  return out;
}

export function editor(el, { args }){
  const id = args[0];
  let doc = store.get(id);
  if (!doc) { set(el, empty('That page is gone', 'It may have been deleted on another device.', html`<a class="btn" href="#/write">Back to studio</a>`)); return; }
  const project = store.get(doc.projectId) || { title: doc.title, form: 'fiction' };
  const screen = project.form === 'screenplay';
  let high = words(doc.text), lastText = doc.text, saveTimer = null, lastKey = 0, pendingSec = 0, pendingWords = 0, sprint = null, savedAt = store.record(id).updatedAt;

  set(el, html`
    <div class="editor ${screen ? 'is-screen' : ''}">
      <div class="ed-top">
        <a class="btn ghost small" href="#/write" aria-label="Back to studio">Back</a>
        <input class="ed-title" value="${doc.title}" aria-label="Section title">
        <select class="ed-switch" aria-label="Section">${docsOf(doc.projectId).map((d, i) => html`<option value="${d.id}" ${d.id === id ? 'selected' : ''}>${i + 1}. ${d.title || 'Untitled'}</option>`)}<option value="+">New section…</option></select>
      </div>
      <div class="ed-tools" role="toolbar" aria-label="Writing tools">
        <button data-tool="sprint">Sprint</button><button data-tool="check">Line check</button><button data-tool="coach">AI coach</button>
        <button data-tool="versions">Versions</button><button data-tool="export">Export</button><button data-tool="focus" aria-pressed="false">Focus</button><button data-tool="delete">Delete</button>
      </div>
      ${doc.note && html`<p class="ed-note">${doc.note}</p>`}
      ${screen && html`<div class="ed-tools elements" role="toolbar" aria-label="Script elements">${['Scene','Action','Character','Parenthetical','Dialogue','Transition'].map(x => html`<button data-el="${x}">${x}</button>`)}</div>`}
      <textarea class="ed-body" spellcheck="true" aria-label="Manuscript" placeholder="${screen ? 'INT. KITCHEN - NIGHT' : 'Start anywhere. You can fix it later.'}">${doc.text}</textarea>
      <div class="ed-status"><span data-count></span><span data-today></span><span data-sprint></span><span data-saved>Saved</span></div>
    </div>`);

  const ta = el.querySelector('.ed-body'), title = el.querySelector('.ed-title');
  const q = s => el.querySelector(s);
  const status = () => {
    q('[data-count]').textContent = `${num(words(ta.value))} words`;
    const t = store.days()[dayKey()];
    q('[data-today]').textContent = `${num((t?.words || 0) + pendingWords)} today`;
  };
  const flushActivity = () => { if (pendingSec || pendingWords) { store.logActivity({ words: pendingWords, seconds: pendingSec }); pendingSec = pendingWords = 0; } };

  function autoSnapshot(){
    const mine = store.list('snapshot').filter(v => v.docId === id);
    if (!doc.text.trim() || mine.some(v => v.auto && v.day === dayKey())) return;
    store.put('snapshot', { docId: id, text: doc.text, at: Date.now(), day: dayKey(), auto: true }, uid());
    mine.filter(v => v.auto).sort((a, b) => b.at - a.at).slice(6).forEach(v => store.remove(v.id));
  }
  function save(){
    clearTimeout(saveTimer); saveTimer = null;
    flushActivity(); // counted words are stored together with the text
    const cur = store.get(id);
    if (!cur || (cur.text === ta.value && cur.title === title.value)) { q('[data-saved]').textContent = 'Saved'; return; }
    doc = cur; if (cur.text !== ta.value) autoSnapshot();
    doc = store.put('doc', { ...cur, text: ta.value, title: title.value, editedAt: Date.now() }, id);
    savedAt = store.record(id).updatedAt;
    q('[data-saved]').textContent = store.isMemoryOnly() ? 'Not saved: storage is blocked' : 'Saved';
    status();
  }
  const changed = () => {
    q('[data-saved]').textContent = 'Saving…';
    clearTimeout(saveTimer); saveTimer = setTimeout(save, 600);
  };
  ta.addEventListener('input', e => {
    lastKey = Date.now();
    const n = words(ta.value);
    // Pasted or dropped text is not counted as writing.
    if (/insertFromPaste|insertFromDrop|history/.test(e.inputType || '')) high = Math.max(high, n);
    else if (n > high) { pendingWords += n - high; high = n; }
    lastText = ta.value; status(); changed();
  });
  title.addEventListener('input', changed);

  const tick = setInterval(() => {
    if (Date.now() - lastKey < 45000 && !document.hidden) pendingSec += 1;
    if (pendingSec >= 20) { flushActivity(); status(); }
    if (sprint) {
      const left = Math.max(0, Math.round((sprint.end - Date.now()) / 1000));
      q('[data-sprint]').textContent = `Sprint ${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}, +${Math.max(0, words(ta.value) - sprint.start)}`;
      if (!left) {
        const gained = Math.max(0, words(ta.value) - sprint.start);
        sprint = null; q('[data-sprint]').textContent = '';
        store.logActivity({ sprints: 1 }); flushActivity();
        sheet('Sprint finished', html`<p><strong>${num(gained)}</strong> new words. Stand up, then decide whether to run another.</p><div class="row end"><button class="btn" data-close>Back to the page</button></div>`);
      }
    }
  }, 1000);

  // Screenplay element formatting works on the current line.
  function applyElement(kind){
    const v = ta.value, pos = ta.selectionStart;
    const a = v.lastIndexOf('\n', pos - 1) + 1; let b = v.indexOf('\n', pos); if (b < 0) b = v.length;
    let line = v.slice(a, b).trim();
    const bare = line.replace(/^\((.*)\)$/, '$1');
    if (kind === 'Scene') line = /^(INT|EXT)/i.test(line) ? line.toUpperCase() : 'INT. ' + line.toUpperCase();
    else if (kind === 'Character') line = bare.toUpperCase();
    else if (kind === 'Transition') line = (line.toUpperCase().replace(/ ?TO:$/, '') || 'CUT') + ' TO:';
    else if (kind === 'Parenthetical') line = `(${bare})`;
    else line = bare;
    let prefix = '';
    if (['Scene','Character','Action','Transition'].includes(kind) && a > 0 && v.slice(0, a).slice(-2) !== '\n\n') prefix = '\n';
    ta.setRangeText(prefix + line, a, b, 'end');
    if (kind === 'Parenthetical' && !bare) ta.setSelectionRange(a + 1, a + 1);
    ta.focus(); ta.dispatchEvent(new Event('input'));
  }
  on(el, 'click', '[data-el]', (e, t) => applyElement(t.dataset.el));

  on(el, 'change', '.ed-switch', (e, t) => {
    save();
    if (t.value === '+') {
      const nid = uid(), n = docsOf(doc.projectId).length;
      store.put('doc', { projectId: doc.projectId, title: `Section ${n + 1}`, text: '', order: Math.max(0, ...docsOf(doc.projectId).map(d => d.order)) + 1, editedAt: Date.now() }, nid);
      go('#/write/' + nid);
    } else go('#/write/' + t.value);
  });

  function lineCheck(){
    const text = ta.value, r = pack().analyze(text, project.form);
    if (r.words < 20) return toast('Write at least 20 words first.');
    store.put('check', { docId: id, day: dayKey(), words: r.words, per1000: r.per1000, counts: r.counts, grade: r.grade, variety: r.variety }, `check:${id}:${dayKey()}`);
    let active = null;
    const marked = () => {
      let out = '', at = 0;
      for (const m of r.marks) {
        if (m.start < at || (active && m.type !== active)) continue;
        out += esc(text.slice(at, m.start)) + `<mark class="m-${m.type}" title="${esc(FLAGS[m.type].name)}">${esc(text.slice(m.start, m.end))}</mark>`;
        at = m.end;
      }
      return out + esc(text.slice(at));
    };
    const s = sheet('Line check', html`
      <div class="stats">
        <div><strong>${r.avg}</strong><span>words per sentence</span></div>
        <div><strong>${r.variety}%</strong><span>length variety</span></div>
        <div><strong>${r.grade}</strong><span>reading grade</span></div>
        <div><strong>${r.dialogue}%</strong><span>in dialogue</span></div>
      </div>
      <p class="muted">These are rule-based prompts to look again, not errors. Keep whatever is doing a job.</p>
      <div class="chips">${Object.entries(r.counts).sort((a, b) => b[1] - a[1]).map(([k, n]) => html`<button class="chip-btn m-${k}" data-flag="${k}" aria-pressed="false">${FLAGS[k].name} ${n}</button>`)}</div>
      <div class="flag-tip"></div>
      ${r.lineSyllables && html`<p class="fine">Syllables per line: ${r.lineSyllables.filter(Boolean).join(', ')}</p>`}
      <div class="proof"></div>`, { wide: true });
    const proof = s.el.querySelector('.proof');
    proof.innerHTML = marked();
    on(s.el, 'click', '[data-flag]', (e, t) => {
      active = active === t.dataset.flag ? null : t.dataset.flag;
      s.el.querySelectorAll('[data-flag]').forEach(b => b.setAttribute('aria-pressed', b.dataset.flag === active));
      set(s.el.querySelector('.flag-tip'), active ? html`<p class="note">${FLAGS[active].tip} <a href="#/lesson/${FLAGS[active].lesson}" data-close>Practise this</a></p>` : '');
      proof.innerHTML = marked();
    });
  }

  function printDoc(){
    document.getElementById('print')?.remove();
    const p = document.createElement('div'); p.id = 'print';
    const author = store.settings().name;
    p.className = screen ? 'print-script' : 'print-ms';
    set(p, html`<div class="print-title"><h1>${title.value || project.title}</h1><p>${author && 'by ' + author}</p><p>${!screen && `${num(words(ta.value))} words`}</p></div>
      ${screen ? fountain(ta.value).map(l => html`<p class="f-${l.t}">${l.text || '\u00a0'}</p>`)
        : project.form === 'poetry' ? html`<pre>${ta.value}</pre>`
        : ta.value.split(/\n+/).filter(x => x.trim()).map(x => /^\s*(\*\s*){1,3}$|^#$/.test(x) ? html`<p class="break">#</p>` : html`<p>${x.trim()}</p>`)}`);
    document.body.append(p);
    window.print();
  }

  on(el, 'click', '[data-tool]', async (e, t) => {
    const tool = t.dataset.tool;
    if (tool === 'focus') { const now = document.body.classList.toggle('focus'); t.setAttribute('aria-pressed', now); t.textContent = now ? 'Exit focus' : 'Focus'; ta.focus(); return; }
    save();
    if (tool === 'check') lineCheck();
    if (tool === 'coach') {
      if (words(ta.value) < 20) return toast('Write at least 20 words first.');
      ai.panel('AI coach', 'You are a rigorous, kind writing teacher. Do not rewrite the piece. Name two specific strengths with quoted evidence, then the three most important problems in priority order, each with a concrete exercise to fix it. Finish with the single next action. Plain text, no markdown headings.',
        `Form: ${formName(project.form)}\nTitle: ${title.value}\n\n${ta.value.slice(0, 24000)}`);
    }
    if (tool === 'sprint') {
      const s = sheet('Writing sprint', html`<p>Write without stopping or editing until the timer ends.</p><div class="row">${[5, 10, 15, 25, 45].map(m => html`<button class="btn ghost" data-m="${m}">${m} min</button>`)}</div>`);
      on(s.el, 'click', '[data-m]', (ev, b) => { sprint = { end: Date.now() + b.dataset.m * 60000, start: words(ta.value) }; s.close(); ta.focus(); });
    }
    if (tool === 'versions') {
      const list = () => store.list('snapshot').filter(v => v.docId === id).sort((a, b) => b.at - a.at);
      const body = () => html`<button class="btn" data-snap>Save a version now</button>
        ${list().length ? html`<ul class="list">${list().map(v => html`<li class="split"><span><strong>${new Date(v.at).toLocaleString()}</strong><br><span class="muted">${num(words(v.text))} words${v.auto ? ', before that day’s edits' : ''}</span></span><span class="row"><button class="btn ghost small" data-view="${v.id}">View</button><button class="btn ghost small" data-restore="${v.id}">Restore</button></span></li>`)}</ul>` : html`<p class="muted">No versions yet.</p>`}<div class="proof" hidden></div>`;
      const s = sheet('Versions', body());
      const root = s.el.querySelector('.sheet-body');
      const snap = () => store.put('snapshot', { docId: id, text: ta.value, at: Date.now(), day: dayKey(), auto: false }, uid());
      on(root, 'click', '[data-snap]', () => { snap(); set(root, body()); toast('Version saved'); });
      on(root, 'click', '[data-view]', (ev, b) => { const p = root.querySelector('.proof'); p.hidden = false; p.textContent = store.get(b.dataset.view).text; });
      on(root, 'click', '[data-restore]', (ev, b) => { const v = store.get(b.dataset.restore); snap(); ta.value = v.text; high = words(v.text); save(); status(); s.close(); toast('Restored. The text you had was saved as a version.'); });
    }
    if (tool === 'export') {
      const name = title.value || 'manuscript';
      const s = sheet('Export', html`<div class="stack">
        <button class="btn ghost" data-x="print">Print or save as PDF (${screen ? 'script' : 'manuscript'} format)</button>
        <button class="btn ghost" data-x="doc">Word document (.doc)</button>
        <button class="btn ghost" data-x="txt">Plain text (.txt)</button>
        ${screen && html`<button class="btn ghost" data-x="fountain">Fountain (.fountain)</button>`}
        <button class="btn ghost" data-x="all">Whole project as text</button></div>`);
      on(s.el, 'click', '[data-x]', (ev, b) => {
        const x = b.dataset.x; s.close();
        if (x === 'print') printDoc();
        if (x === 'txt') download(name + '.txt', ta.value);
        if (x === 'fountain') download(name + '.fountain', ta.value);
        if (x === 'all') download((project.title || 'project') + '.txt', docsOf(doc.projectId).map(d => `${d.title}\n\n${d.text}`).join('\n\n\n'));
        if (x === 'doc') download(name + '.doc', `<html><head><meta charset="utf-8"><style>body{font:12pt "Times New Roman";line-height:2}p{margin:0;text-indent:.5in}h1{text-align:center;font-size:12pt}</style></head><body><h1>${esc(title.value)}</h1>${ta.value.split('\n').map(l => `<p>${esc(l) || '&nbsp;'}</p>`).join('')}</body></html>`, 'application/msword');
      });
    }
    if (tool === 'delete') {
      if (!await confirmBox('Delete this section?', `“${title.value || 'Untitled'}” will be removed from your account.`)) return;
      const pid = doc.projectId;
      clearTimeout(saveTimer);
      store.list('snapshot').filter(v => v.docId === id).forEach(v => store.remove(v.id));
      store.remove(id);
      if (!docsOf(pid).length) store.remove(pid);
      go('#/write');
    }
  });

  const flush = () => { if (saveTimer) save(); flushActivity(); };
  const hide = () => { if (document.hidden) flush(); };
  document.addEventListener('visibilitychange', hide);
  window.addEventListener('pagehide', flush);
  status();
  if (!doc.text && window.matchMedia('(min-width: 900px)').matches) ta.focus();

  return {
    // A newer copy arrived from another device while this page is open.
    refresh(){
      const rec = store.record(id);
      if (!rec || rec.deleted || rec.updatedAt === savedAt || saveTimer) return;
      doc = rec.data; savedAt = rec.updatedAt; ta.value = doc.text; title.value = doc.title; high = words(doc.text); status();
      toast('Updated from another device');
    },
    destroy(){
      flush(); clearInterval(tick);
      document.removeEventListener('visibilitychange', hide);
      window.removeEventListener('pagehide', flush);
      document.body.classList.remove('focus');
      document.getElementById('print')?.remove();
    }
  };
}
