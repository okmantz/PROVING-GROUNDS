// Optional AI coach. The writer's own API key stays in this browser and is
// sent only to Anthropic.
import { CONFIG } from '../config.js';
import * as store from './store.js';
import { html, sheet, set, copy, on } from './dom.js';

const k = () => 'pg:aikey:' + store.ownerId();
export const getKey = () => localStorage.getItem(k()) || '';
export const setKey = v => v ? localStorage.setItem(k(), v.trim()) : localStorage.removeItem(k());

export async function ask(system, prompt){
  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-api-key': getKey(), 'anthropic-version': '2023-06-01', 'anthropic-dangerous-direct-browser-access': 'true' },
    body: JSON.stringify({ model: CONFIG.aiModel, max_tokens: 4000, system, messages: [{ role: 'user', content: prompt }] })
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data?.error?.message || `The AI service returned ${res.status}.`);
  const text = (data.content || []).filter(b => b.type === 'text').map(b => b.text).join('\n').trim();
  if (!text) throw new Error('The AI returned no text. Try a shorter passage.');
  return text;
}

export function panel(title, system, prompt){
  if (!getKey()) {
    sheet('Turn on the AI coach', html`<p>The AI coach is optional. Add your own Anthropic API key in Settings to get written critiques and letter edits. Usage is billed to your key.</p><div class="row end"><a class="btn" href="#/settings" data-close>Open settings</a></div>`);
    return;
  }
  const s = sheet(title, html`<p class="muted">Reading your work…</p>`, { wide: true });
  const body = s.el.querySelector('.sheet-body');
  ask(system, prompt).then(text => {
    set(body, html`<div class="ai-out">${text}</div><div class="row end"><button class="btn ghost" data-copy>Copy</button></div>`);
    on(body, 'click', '[data-copy]', () => copy(text));
  }).catch(e => set(body, html`<p class="error">${e.message}</p>`));
}
