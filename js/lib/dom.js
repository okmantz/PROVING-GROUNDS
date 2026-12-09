// Tiny rendering helpers. Every interpolated value is HTML-escaped unless it is
// itself the result of html`` or raw().
class Safe { constructor(s){ this.s = s; } toString(){ return this.s; } }
const MAP = { '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' };
export const esc = v => String(v ?? '').replace(/[&<>"']/g, c => MAP[c]);
const fmt = v => v instanceof Safe ? v.s : Array.isArray(v) ? v.map(fmt).join('') : (v === false || v == null) ? '' : esc(v);
export const html = (strings, ...vals) => new Safe(strings.reduce((a, s, i) => a + s + (i < vals.length ? fmt(vals[i]) : ''), ''));
export const raw = s => new Safe(String(s));
export const set = (el, content) => { el.innerHTML = fmt(content); return el; };

export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

export function on(root, type, sel, fn){
  root.addEventListener(type, e => {
    const t = e.target.closest(sel);
    if (t && root.contains(t)) fn(e, t);
  });
}
export const safeUrl = u => {
  const s = String(u || '').trim();
  if (!s) return '';
  if (/^(https?:|mailto:)/i.test(s)) return s;
  if (/^[\w-]+(\.[\w-]+)+(\/\S*)?$/.test(s)) return 'https://' + s;
  return '';
};
export const ext = (url, label, cls = '') => html`<a class="${cls}" href="${safeUrl(url)}" target="_blank" rel="noopener noreferrer">${label}</a>`;

export function toast(msg){
  const t = document.createElement('div');
  t.className = 'toast'; t.textContent = msg;
  document.getElementById('toasts').append(t);
  setTimeout(() => t.remove(), 3600);
}

// Sheet/modal. Returns {el, close}. Traps focus via native <dialog>.
export function sheet(title, body, { wide = false, onClose } = {}){
  const d = document.createElement('dialog');
  d.className = 'sheet' + (wide ? ' wide' : '');
  set(d, html`<header class="sheet-head"><h2>${title}</h2><button class="btn ghost small" data-close>Close</button></header><div class="sheet-body">${body}</div>`);
  document.body.append(d);
  const close = () => { if (d.open) d.close(); };
  d.addEventListener('close', () => { d.remove(); onClose && onClose(); });
  d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-close]')) close(); });
  d.showModal();
  return { el: d, close };
}
export function confirmBox(title, message, yes = 'Delete'){
  return new Promise(res => {
    let ok = false;
    const s = sheet(title, html`<p>${message}</p><div class="row end"><button class="btn ghost" data-close>Cancel</button><button class="btn danger" data-yes>${yes}</button></div>`, { onClose: () => res(ok) });
    on(s.el, 'click', '[data-yes]', () => { ok = true; s.close(); });
  });
}
export const formData = form => Object.fromEntries(new FormData(form).entries());

export async function copy(text){
  try { await navigator.clipboard.writeText(text); toast('Copied'); }
  catch { toast('Copy failed. Select the text and copy it manually.'); }
}
export function download(name, content, type = 'text/plain'){
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([content], { type }));
  a.download = name.replace(/[^\p{L}\p{N} ._-]+/gu, '').trim() || 'export.txt';
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}

export const uid = () => (crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2));
export const dayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
export const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
export const niceDate = s => s ? new Date(s.length === 10 ? s + 'T12:00' : s).toLocaleDateString(undefined, { month:'short', day:'numeric', year:'numeric' }) : '';
export const words = s => (String(s || '').match(/[\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+)*/gu) || []).length;
export const num = n => Number(n || 0).toLocaleString();
