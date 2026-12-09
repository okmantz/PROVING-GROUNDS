import { html, set, on, sheet, formData, toast, confirmBox, niceDate, copy } from '../lib/dom.js';
import * as store from '../lib/store.js';
import * as cloud from '../lib/cloud.js';
import { pack } from '../disciplines/registry.js';
import { head, empty, go } from './ui.js';
import { entryCard } from './publish.js';

const me = () => cloud.currentUser()?.id;
const KINDS = { critique: 'Critique request', sprint: 'Sprint or check-in', talk: 'Discussion' };
const CHARTER = `OUR WRITING GROUP
Size: 3–6 writers. Meet: every two weeks, 90 minutes.
Submit: up to 3,000 words, 4 days ahead.

CRITIQUE ORDER
1. Reader reports: what happened, as you understood it.
2. What is working, with a quoted line.
3. Where you were confused, bored or doubtful.
4. The writer asks questions.
Suggestions only if the writer asks.

AGREEMENTS
Nothing leaves the group. Critique the page, not the person.
Miss two meetings without notice and your slot opens.`;

async function ensureProfile(){
  const name = (store.settings().name || cloud.currentUser()?.user_metadata?.name || 'Writer').slice(0, 60);
  await cloud.api('/rest/v1/profiles?on_conflict=id', { method: 'POST', headers: { Prefer: 'resolution=merge-duplicates,return=minimal' }, body: { id: me(), display_name: name } });
}
const setupHint = e => /does not exist|schema cache|PGRST/i.test(e.message + e.code) ? 'The database is not set up yet. Run supabase/schema.sql in your Supabase project.' : e.message;
const fail = (box, e) => set(box, empty('Could not load circles', navigator.onLine ? setupHint(e) : 'You are offline.'));

const groupKit = () => html`<h2>Start your own group</h2><div class="panel"><p>A short charter and a critique order that keeps feedback useful. Copy it and invite two writers.</p><button class="btn ghost" data-charter>Copy group charter</button></div>
  <h2>Places writers gather</h2><div class="grid">${pack().directory.filter(x => x.cat === 'community').map(entryCard)}</div>`;

export default function community(el){
  set(el, html`${head('Community', 'Find your people. Writers who have them finish more.', cloud.enabled && html`<button class="btn" data-new>Start a circle</button>`)}
    ${cloud.enabled ? html`<h2>Writing circles</h2><div data-circles><p class="muted">Loading…</p></div>`
      : html`<div class="note">In-app writing circles turn on when cloud accounts are set up (see the README). Everything below works now.</div>`}
    ${groupKit()}`);
  const load = async () => {
    const box = el.querySelector('[data-circles]'); if (!box) return;
    try {
      const rows = await cloud.api('/rest/v1/circles?select=id,name,description,form,circle_members(user_id)&order=created_at.desc&limit=100');
      set(box, rows.length ? html`<div class="grid">${rows.map(c => html`<a class="folio" href="#/circle/${c.id}"><h3>${c.name}</h3><p class="muted">${c.form}, ${c.circle_members.length} ${c.circle_members.length === 1 ? 'member' : 'members'}${c.circle_members.some(m => m.user_id === me()) ? ', you are in' : ''}</p><p>${c.description}</p></a>`)}</div>`
        : empty('No circles yet', 'Start the first one and share the app with two writers you trust.'));
    } catch (e) { fail(box, e); }
  };
  load();
  on(el, 'click', '[data-charter]', () => copy(CHARTER));
  on(el, 'click', '[data-new]', () => {
    const s = sheet('Start a circle', html`<form><label>Name<input name="name" required maxlength="60"></label>
      <label>Focus<select name="form">${['Any form', ...pack().forms.map(f => f.name)].map(f => html`<option>${f}</option>`)}</select></label>
      <label>What happens here<textarea name="description" rows="3" maxlength="400" required></textarea></label>
      <p class="fine">Circles are visible to signed-in members of this app. Only members can read and post.</p><div class="row end"><button class="btn">Create circle</button></div></form>`);
    on(s.el, 'submit', 'form', async (e, f) => {
      e.preventDefault();
      try {
        await ensureProfile();
        const d = formData(f);
        const [row] = await cloud.api('/rest/v1/circles', { method: 'POST', headers: { Prefer: 'return=representation' }, body: { ...d, owner_id: me() } });
        await cloud.api('/rest/v1/circle_members', { method: 'POST', body: { circle_id: row.id, user_id: me() } });
        s.close(); go('#/circle/' + row.id);
      } catch (x) { toast(setupHint(x)); }
    });
  });
}

export function circle(el, { args }){
  const id = encodeURIComponent(args[0] || '');
  if (!cloud.enabled) return set(el, empty('Circles need cloud accounts', 'See the README to turn them on.', html`<a class="btn" href="#/community">Back</a>`));
  let posts = [], info = null, member = false;
  set(el, html`<a class="back" href="#/community">Community</a><div data-c><p class="muted">Loading…</p></div>`);
  const box = () => el.querySelector('[data-c]');
  const load = async () => {
    try {
      const [c] = await cloud.api(`/rest/v1/circles?id=eq.${id}&select=*,circle_members(user_id)`);
      if (!c) return set(box(), empty('Circle not found', 'It may have been closed.'));
      info = c; member = c.circle_members.some(m => m.user_id === me());
      posts = member ? await cloud.api(`/rest/v1/posts?circle_id=eq.${id}&select=*,author:profiles(display_name),replies(id,body,user_id,created_at,author:profiles(display_name))&order=created_at.desc&limit=50`) : [];
      draw();
    } catch (e) { fail(box(), e); }
  };
  const own = uid => uid === me() || info.owner_id === me();
  const draw = () => set(box(), html`${head(info.name, info.description, member
      ? html`<button class="btn" data-post>New post</button>${info.owner_id === me() ? html`<button class="btn ghost danger" data-close-circle>Close circle</button>` : html`<button class="btn ghost" data-leave>Leave</button>`}`
      : html`<button class="btn" data-join>Join circle</button>`)}
    <p class="muted">${info.form}, ${info.circle_members.length} members</p>
    ${!member ? empty('Members only', 'Join to read and post.') : posts.length ? posts.map(p => html`<article class="post">
        <p class="muted">${p.author?.display_name || 'Writer'}, ${KINDS[p.kind]}, ${niceDate(p.created_at)}</p><h3>${p.title}</h3><div class="pre">${p.body}</div>
        ${[...p.replies].sort((a, b) => a.created_at.localeCompare(b.created_at)).map(r => html`<div class="reply"><p class="muted">${r.author?.display_name || 'Writer'}, ${niceDate(r.created_at)}</p><div class="pre">${r.body}</div>
          <div class="row">${own(r.user_id) && html`<button class="link" data-del-reply="${r.id}">Delete</button>`}${r.user_id !== me() && html`<button class="link" data-report="reply:${r.id}">Report</button>`}</div></div>`)}
        <form data-reply="${p.id}"><textarea name="body" rows="2" required maxlength="8000" aria-label="Reply" placeholder="Reply. Start with what works."></textarea><div class="row"><button class="btn small">Reply</button>
          ${own(p.user_id) && html`<button type="button" class="link" data-del-post="${p.id}">Delete post</button>`}${p.user_id !== me() && html`<button type="button" class="link" data-report="post:${p.id}">Report</button>`}</div></form>
      </article>`) : empty('Quiet so far', 'Post a check-in or ask for a critique.')}`);
  const act = fn => async (...a) => { try { await fn(...a); } catch (e) { toast(setupHint(e)); } };
  load();
  on(el, 'click', '[data-join]', act(async () => { await ensureProfile(); await cloud.api('/rest/v1/circle_members', { method: 'POST', body: { circle_id: info.id, user_id: me() } }); load(); }));
  on(el, 'click', '[data-leave]', act(async () => { await cloud.api(`/rest/v1/circle_members?circle_id=eq.${id}&user_id=eq.${me()}`, { method: 'DELETE' }); load(); }));
  on(el, 'click', '[data-close-circle]', act(async () => { if (await confirmBox('Close this circle?', 'All posts and replies will be deleted for everyone.', 'Close circle')) { await cloud.api(`/rest/v1/circles?id=eq.${id}`, { method: 'DELETE' }); go('#/community'); } }));
  on(el, 'click', '[data-del-post]', act(async (e, t) => { if (await confirmBox('Delete this post?', 'Replies go with it.')) { await cloud.api('/rest/v1/posts?id=eq.' + t.dataset.delPost, { method: 'DELETE' }); load(); } }));
  on(el, 'click', '[data-del-reply]', act(async (e, t) => { await cloud.api('/rest/v1/replies?id=eq.' + t.dataset.delReply, { method: 'DELETE' }); load(); }));
  on(el, 'click', '[data-report]', act(async (e, t) => { await cloud.api('/rest/v1/reports', { method: 'POST', body: { reporter_id: me(), target: t.dataset.report } }); t.textContent = 'Reported'; t.disabled = true; }));
  on(el, 'click', '[data-post]', () => {
    const s = sheet('New post', html`<form><label>Type<select name="kind">${Object.entries(KINDS).map(([k, v]) => html`<option value="${k}">${v}</option>`)}</select></label>
      <label>Title<input name="title" required maxlength="120"></label><label>Post or excerpt<textarea name="body" rows="8" required maxlength="20000"></textarea></label>
      <div class="row end"><button class="btn">Post</button></div></form>`, { wide: true });
    on(s.el, 'submit', 'form', act(async (e, f) => { e.preventDefault(); await cloud.api('/rest/v1/posts', { method: 'POST', body: { ...formData(f), circle_id: info.id, user_id: me() } }); s.close(); load(); }));
  });
  on(el, 'submit', '[data-reply]', (e, f) => {
    e.preventDefault();
    act(async () => { await cloud.api('/rest/v1/replies', { method: 'POST', body: { post_id: f.dataset.reply, user_id: me(), body: formData(f).body } }); load(); })();
  });
}
