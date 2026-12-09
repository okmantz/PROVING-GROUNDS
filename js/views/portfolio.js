import { html, set, on, uid, sheet, formData, toast, download, ext, safeUrl, copy, words, num } from '../lib/dom.js';
import * as store from '../lib/store.js';
import * as cloud from '../lib/cloud.js';
import { head, empty } from './ui.js';

const blank = () => ({ name: store.settings().name, headline: '', bio: store.settings().bio, email: '', pieces: [], handle: '', published: false });
const data = () => ({ ...blank(), ...(store.get('portfolio') || {}) });

export function portfolioBody(p){
  return html`<header class="pf-head"><h1>${p.name || 'Writer'}</h1>${p.headline && html`<p class="lede">${p.headline}</p>`}${p.bio && html`<p>${p.bio}</p>`}
    ${p.email && html`<p><a href="mailto:${p.email}">${p.email}</a></p>`}</header>
    ${(p.pieces || []).map(x => html`<article class="pf-piece"><h2>${x.title}</h2>${x.note && html`<p class="muted">${x.note}</p>`}${x.text && html`<div class="pre">${x.text}</div>`}${safeUrl(x.url) && html`<p>${ext(x.url, 'Read the published piece')}</p>`}</article>`)}`;
}
const standalone = p => `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${String(html`${p.name}`)}</title>
<style>body{font:1.1rem/1.7 Georgia,serif;max-width:40rem;margin:0 auto;padding:3rem 1.25rem;color:#14213d}h1{font-size:2.6rem;line-height:1.1;margin:0}article{border-top:1px solid #ccd3e0;padding-top:1.5rem;margin-top:2.5rem}.pre{white-space:pre-wrap}.muted{color:#5b6478}a{color:#2946d8}</style></head><body>${portfolioBody(p)}</body></html>`;

export default function portfolio(el){
  const base = location.origin + location.pathname;
  const draw = () => {
    const p = data();
    set(el, html`${head('Portfolio', 'One clean page to send editors and clients.', html`<button class="btn" data-add>Add a piece</button>`)}
      <section class="panel"><form data-profile>
        <div class="two"><label>Name<input name="name" value="${p.name}"></label><label>Headline<input name="headline" maxlength="120" value="${p.headline}" placeholder="Essays and B2B copy about freight"></label></div>
        <label>Bio<textarea name="bio" rows="3">${p.bio}</textarea></label>
        <label>Public contact email (optional)<input name="email" type="email" value="${p.email}"></label>
        <button class="btn ghost">Save details</button></form></section>
      <h2>Pieces</h2>
      ${p.pieces.length ? html`<ul class="list">${p.pieces.map((x, i) => html`<li class="split"><span><strong>${x.title}</strong><br><span class="muted">${x.note || (x.url ? 'Link' : num(words(x.text)) + ' words')}</span></span><span class="row"><button class="btn ghost small" data-up="${i}" ${i === 0 ? 'disabled' : ''}>Move up</button><button class="btn ghost small" data-edit="${i}">Edit</button></span></li>`)}</ul>`
        : empty('No pieces yet', 'Add two or three of your best. Quality over count.')}
      <h2>Share it</h2><section class="panel">
        ${cloud.enabled ? html`<form data-publish><label>Page address<input name="handle" pattern="[a-z0-9\\-]{3,30}" required value="${p.handle}" placeholder="owen-writes"><small>3–30 lowercase letters, numbers or hyphens</small></label>
          <div class="row"><button class="btn">${p.published ? 'Update public page' : 'Publish page'}</button>${p.published && html`<button type="button" class="btn ghost" data-unpublish>Unpublish</button><button type="button" class="btn ghost" data-link>Copy link</button><a class="btn ghost" href="#/p/${p.handle}">View</a>`}</div>
          <p class="fine">Publishing makes this page visible to anyone with the link. Some magazines treat posted work as already published, so check before sharing unpublished creative pieces.</p></form>`
        : html`<p>Public pages turn on with cloud accounts. You can download a finished web page now and host it anywhere.</p>`}
        <div class="row"><button class="btn ghost" data-download>Download as a web page</button></div></section>`);
  };
  const save = changes => store.put('portfolio', { ...data(), ...changes }, 'portfolio');
  const pieceSheet = i => {
    const p = data(), x = i == null ? { title: '', note: '', text: '', url: '' } : p.pieces[i];
    const docs = store.list('doc').filter(d => d.text.trim());
    const s = sheet(i == null ? 'Add a piece' : 'Edit piece', html`<form>
      ${i == null && docs.length > 0 && html`<label>Start from a manuscript<select data-from><option value="">Choose…</option>${docs.map(d => html`<option value="${d.id}">${d.title || 'Untitled'}</option>`)}</select></label>`}
      <label>Title<input name="title" required value="${x.title}"></label><label>Note (genre, where it appeared, “spec sample”)<input name="note" value="${x.note}"></label>
      <label>Link (optional)<input name="url" inputmode="url" value="${x.url}"></label><label>Text (optional)<textarea name="text" rows="8">${x.text}</textarea></label>
      <div class="row end">${i != null && html`<button type="button" class="btn ghost danger" data-remove>Remove</button>`}<button class="btn">Save piece</button></div></form>`, { wide: true });
    on(s.el, 'change', '[data-from]', (e, t) => { const d = store.get(t.value); if (d) { s.el.querySelector('[name=title]').value = d.title; s.el.querySelector('[name=text]').value = d.text; } });
    on(s.el, 'submit', 'form', (e, f) => {
      e.preventDefault();
      const piece = formData(f), pieces = [...data().pieces];
      if (i == null) pieces.push({ ...piece, id: uid() }); else pieces[i] = { ...pieces[i], ...piece };
      save({ pieces }); s.close(); draw();
      if (data().published) toast('Saved. Press “Update public page” to publish the change.');
    });
    on(s.el, 'click', '[data-remove]', () => { save({ pieces: data().pieces.filter((_, k) => k !== i) }); s.close(); draw(); });
  };
  const push = async published => {
    const p = data(), id = cloud.currentUser().id;
    await cloud.api('/rest/v1/portfolios?on_conflict=user_id', { method: 'POST', headers: { Prefer: 'resolution=merge-duplicates,return=minimal' },
      body: { user_id: id, handle: p.handle, published, data: { name: p.name, headline: p.headline, bio: p.bio, email: p.email, pieces: p.pieces } } });
    save({ published }); draw();
  };
  draw();
  on(el, 'submit', '[data-profile]', (e, f) => { e.preventDefault(); save(formData(f)); toast('Saved'); });
  on(el, 'click', '[data-add]', () => pieceSheet(null));
  on(el, 'click', '[data-edit]', (e, t) => pieceSheet(+t.dataset.edit));
  on(el, 'click', '[data-up]', (e, t) => { const i = +t.dataset.up, a = [...data().pieces]; [a[i - 1], a[i]] = [a[i], a[i - 1]]; save({ pieces: a }); draw(); });
  on(el, 'click', '[data-download]', () => download('portfolio.html', standalone(data()), 'text/html'));
  on(el, 'submit', '[data-publish]', async (e, f) => {
    e.preventDefault(); save({ handle: formData(f).handle });
    try { await push(true); toast('Published'); } catch (x) { toast(x.status === 409 ? 'That page address is taken.' : x.message); }
  });
  on(el, 'click', '[data-unpublish]', async () => { try { await push(false); toast('Unpublished'); } catch (x) { toast(x.message); } });
  on(el, 'click', '[data-link]', () => copy(base + '#/p/' + data().handle));
}

export async function publicPage(el, handle){
  set(el, html`<main class="public" id="main"><p class="muted">Loading…</p></main>`);
  let row = null;
  try { if (cloud.enabled) [row] = await cloud.anonApi(`/rest/v1/portfolios?handle=eq.${encodeURIComponent(handle)}&published=is.true&select=data`); } catch {}
  set(el.querySelector('main'), html`${row ? portfolioBody(row.data) : empty('Page not found', 'This portfolio is not published.')}<p class="fine"><a href="#/today">Made with Proving Grounds</a></p>`);
}
