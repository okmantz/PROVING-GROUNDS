import { html, set, on, formData, toast } from '../lib/dom.js';
import * as auth from '../lib/auth.js';
import * as store from '../lib/store.js';
import { pack } from '../disciplines/registry.js';

export function authScreen(el, done, notice = ''){
  let tab = 'signup';
  const draw = () => set(el, html`
  <div class="auth">
    <section class="auth-pitch">
      <p class="brand"><img src="icons/icon.svg" alt="" width="32" height="32"> Proving Grounds</p>
      <h1>Write today. Be better by spring. Get it in front of the right people.</h1>
      <ul class="ruled">
        <li>A daily plan sized to the time you actually have</li>
        <li>48 short, demanding lessons across eight forms and crafts</li>
        <li>A line editor that shows your habits and tracks them</li>
        <li>Agents, editors, magazines and paid work, with letters and follow-ups</li>
      </ul>
    </section>
    <section class="auth-card">
      <div class="seg" role="tablist">
        <button role="tab" aria-selected="${tab === 'signup'}" data-tab="signup">Create account</button>
        <button role="tab" aria-selected="${tab === 'login'}" data-tab="login">Log in</button>
      </div>
      ${notice && html`<p class="note">${notice}</p>`}
      <form novalidate>
        ${tab === 'signup' && html`<label>Name<input name="name" autocomplete="name" required></label>`}
        <label>Email<input name="email" type="email" autocomplete="email" required></label>
        <label>Password<input name="password" type="password" autocomplete="${tab === 'signup' ? 'new-password' : 'current-password'}" minlength="8" required></label>
        <p class="error" role="alert" hidden></p>
        <button class="btn big" type="submit">${tab === 'signup' ? 'Create account' : 'Log in'}</button>
      </form>
      ${tab === 'login' && auth.mode === 'cloud' && html`<button class="link" data-forgot>Forgot your password?</button>`}
      <p class="fine">${auth.mode === 'cloud' ? 'Your work syncs to your account on every device.' : 'Cloud sync is not set up yet, so this account and your work are stored only in this browser. Export backups from Settings.'}</p>
    </section>
  </div>`);
  draw();
  on(el, 'click', '[data-tab]', (e, t) => { tab = t.dataset.tab; notice = ''; draw(); });
  on(el, 'click', '[data-forgot]', async () => {
    const email = el.querySelector('[name=email]').value;
    if (!email) return toast('Enter your email first.');
    try { await auth.recover(email); toast('If that account exists, a reset link is on its way.'); } catch (e) { toast(e.message); }
  });
  on(el, 'submit', 'form', async (e, form) => {
    e.preventDefault();
    const err = form.querySelector('.error'), btn = form.querySelector('[type=submit]');
    const { name, email, password } = formData(form);
    const fail = m => { err.textContent = m; err.hidden = false; btn.disabled = false; };
    err.hidden = true;
    if (tab === 'signup' && !name.trim()) return fail('Enter your name.');
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) return fail('Enter a valid email address.');
    if (!password) return fail('Enter your password.');
    btn.disabled = true;
    try {
      if (tab === 'signup') {
        const r = await auth.signUp(email, password, name.trim());
        if (!r.signedIn) { tab = 'login'; notice = 'Check your email and click the confirmation link, then log in.'; return draw(); }
      } else await auth.signIn(email, password);
      done();
    } catch (x) { fail(x.message === 'Failed to fetch' ? 'Could not reach the server. Check your connection.' : x.message); }
  });
}

export const MINUTES = [5, 10, 15, 20, 30, 45, 60, 90];
export const DAYNAMES = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];

export function goalFields(s){
  return html`
    <fieldset><legend>What do you write?</legend><div class="chips">${pack().forms.map(f => html`<label class="chip"><input type="checkbox" name="forms" value="${f.id}" ${s.forms.includes(f.id) ? 'checked' : ''}><span>${f.name}</span></label>`)}</div></fieldset>
    <fieldset><legend>Time per writing day</legend><div class="chips">${MINUTES.map(m => html`<label class="chip"><input type="radio" name="minutes" value="${m}" ${s.minutes === m ? 'checked' : ''}><span>${m} min</span></label>`)}
      <label class="chip-input">or <input type="number" name="custom" min="1" max="600" inputmode="numeric" value="${MINUTES.includes(s.minutes) ? '' : s.minutes}" aria-label="Custom minutes"> min</label></div></fieldset>
    <label>Word goal (optional, either goal counts the day)<input type="number" name="wordGoal" min="0" max="20000" step="50" value="${s.wordGoal}"></label>
    <fieldset><legend>Writing days (days off never break your streak)</legend><div class="chips">${DAYNAMES.map((d, i) => html`<label class="chip"><input type="checkbox" name="days" value="${i}" ${s.days.includes(i) ? 'checked' : ''}><span>${d}</span></label>`)}</div></fieldset>`;
}
export function readGoals(form){
  const fd = new FormData(form);
  const minutes = Math.min(600, Math.max(1, Math.round(+fd.get('custom') || +fd.get('minutes') || 20)));
  const days = fd.getAll('days').map(Number), forms = fd.getAll('forms');
  return { minutes, wordGoal: Math.max(0, Math.round(+fd.get('wordGoal') || 0)), days: days.length ? days : [0,1,2,3,4,5,6], forms: forms.length ? forms : ['fiction'] };
}
// Picking a preset clears the custom box so the choice sticks.
export const wireGoals = root => {
  on(root, 'change', 'input[name=minutes]', () => { const c = root.querySelector('[name=custom]'); if (c) c.value = ''; });
  on(root, 'input', 'input[name=custom]', (e, t) => { if (t.value) root.querySelectorAll('[name=minutes]').forEach(r => r.checked = false); });
};

export function onboarding(el, done){
  const s = store.settings();
  set(el, html`<div class="onboard"><h1>Set your pace</h1><p class="lede">Small and daily beats big and rare. You can change this any time.</p>
    <form>${goalFields(s)}<button class="btn big">Start writing</button></form></div>`);
  wireGoals(el);
  on(el, 'submit', 'form', (e, form) => {
    e.preventDefault();
    store.saveSettings({ ...readGoals(form), onboarded: true, name: s.name || auth.user()?.name || '' });
    done();
  });
}
