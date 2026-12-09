import { html, set, on, formData, toast, download, confirmBox, dayKey } from '../lib/dom.js';
import * as store from '../lib/store.js';
import * as auth from '../lib/auth.js';
import * as cloud from '../lib/cloud.js';
import * as ai from '../lib/ai.js';
import { head } from './ui.js';
import { goalFields, readGoals, wireGoals } from './auth.js';

export default function settings(el, { app }){
  const s = store.settings(), u = auth.user();
  set(el, html`${head('Settings', u.email)}
    <section class="panel"><h2>Daily goal</h2><form data-goals>${goalFields(s)}<button class="btn">Save goal</button></form></section>
    <section class="panel"><h2>You</h2><form data-you><label>Name<input name="name" value="${s.name}"></label><label>City (used for finding local groups)<input name="city" value="${s.city}"></label>
      <label>Appearance<select name="theme">${[['auto','Match device'],['light','Light'],['dark','Dark']].map(([v, l]) => html`<option value="${v}" ${s.theme === v ? 'selected' : ''}>${l}</option>`)}</select></label><button class="btn">Save</button></form></section>
    <section class="panel"><h2>AI coach (optional)</h2><p>Paste your own Anthropic API key to enable critiques and letter edits. The key stays in this browser, is never synced, and the text you ask about is sent to Anthropic. Usage is billed to you. Do not save a key on a shared computer.</p>
      <form data-ai><label>API key<input name="key" type="password" autocomplete="off" placeholder="${ai.getKey() ? 'A key is saved' : 'sk-ant-…'}"></label><div class="row"><button class="btn">Save key</button>${ai.getKey() && html`<button type="button" class="btn ghost" data-forget>Remove key</button>`}</div></form></section>
    <section class="panel"><h2>Your data</h2><p>${cloud.enabled ? 'Synced to your account. A backup file is still a good habit.' : 'Stored in this browser only. Clearing site data deletes it, so export backups.'}</p>
      <div class="row"><button class="btn ghost" data-export>Download backup</button><label class="btn ghost">Restore from backup<input type="file" accept="application/json,.json" data-import hidden></label></div></section>
    <section class="panel"><h2>Account</h2><form data-pass><label>New password<input name="password" type="password" minlength="8" autocomplete="new-password" required></label><button class="btn ghost">Change password</button></form>
      <div class="row"><button class="btn ghost" data-out>Log out</button><button class="btn ghost danger" data-delete>Delete account</button></div></section>
    <p class="fine">To install: use your browser’s “Add to Home Screen” or “Install app”.</p>`);
  wireGoals(el);
  on(el, 'submit', '[data-goals]', (e, f) => { e.preventDefault(); store.saveSettings(readGoals(f)); toast('Goal saved'); });
  on(el, 'submit', '[data-you]', (e, f) => { e.preventDefault(); store.saveSettings(formData(f)); app.theme(); toast('Saved'); });
  on(el, 'submit', '[data-ai]', (e, f) => { e.preventDefault(); const k = formData(f).key.trim(); if (!k) return toast('Paste a key first.'); ai.setKey(k); f.reset(); toast('Key saved in this browser'); });
  on(el, 'click', '[data-forget]', (e, t) => { ai.setKey(''); t.remove(); toast('Key removed'); });
  on(el, 'click', '[data-export]', () => download(`proving-grounds-backup-${dayKey()}.json`, JSON.stringify(store.exportAll()), 'application/json'));
  on(el, 'change', '[data-import]', async (e, t) => {
    try { const n = store.importAll(JSON.parse(await t.files[0].text())); toast(`Restored ${n} items`); app.theme(); } catch (x) { toast(x.message); }
  });
  on(el, 'submit', '[data-pass]', async (e, f) => { e.preventDefault(); try { await auth.changePassword(formData(f).password); f.reset(); toast('Password changed'); } catch (x) { toast(x.message); } });
  on(el, 'click', '[data-out]', async () => {
    if (cloud.enabled) {
      await cloud.sync();
      if (store.dirty().length && !await confirmBox('Some changes have not synced', 'They are kept on this device and will sync the next time you log in here.', 'Log out')) return;
    }
    await app.signOut();
  });
  on(el, 'click', '[data-delete]', async () => {
    if (!await confirmBox('Delete your account?', 'This permanently removes your manuscripts, progress and pipeline. Download a backup first if you want one.', 'Delete everything')) return;
    try { await auth.deleteAccount(); location.hash = ''; location.reload(); } catch (x) { toast(x.message); }
  });
}
