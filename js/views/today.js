import { html, set, on, dayKey, addDays, num, niceDate } from '../lib/dom.js';
import * as store from '../lib/store.js';
import { pack, findLesson } from '../disciplines/registry.js';
import { empty, go, shuffled } from './ui.js';
import { createProject } from './studio.js';

export const lessonDone = id => !!store.get('lesson:' + id);

export function nextLesson(){
  const s = store.settings();
  const courses = pack().courses;
  const preferred = courses.filter(c => s.forms.includes(c.form));
  const order = [...preferred, ...courses.filter(c => !preferred.includes(c))];
  const started = order.find(c => c.lessons.some(l => lessonDone(l.id)) && c.lessons.some(l => !lessonDone(l.id)));
  for (const c of started ? [started, ...order] : order) { const l = c.lessons.find(x => !lessonDone(x.id)); if (l) return { course: c, lesson: l }; }
  return null;
}
const dayNumber = () => Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 86400000);

export function todaysPrompt(offset = 0){
  const forms = store.settings().forms;
  const pool = forms.flatMap(f => (pack().prompts[f] || []).map(text => ({ form: f, text })));
  return pool[(dayNumber() * 7 + offset) % pool.length];
}
const REVIEW_GAPS = [2, 5, 12, 30, 60];

export default function today(el){
  let offset = 0, answered = null;
  const draw = () => {
    const s = store.settings(), all = store.days();
    const t = all[dayKey()] || { words: 0, seconds: 0 };
    const mins = Math.floor(t.seconds / 60);
    const frac = Math.min(1, Math.max(t.seconds / (s.minutes * 60), s.wordGoal ? t.words / s.wordGoal : 0));
    const met = store.goalMet(t, s), streak = store.streak();
    const LINES = 12;
    const ink = [92,100,96,88,100,94,70,98,100,90,95,62];
    const warm = Math.max(2, Math.min(10, Math.round(s.minutes * .2)));
    const craft = s.minutes >= 15 ? Math.round(s.minutes * .3) : 0;
    const rest = Math.max(1, s.minutes - warm - craft);
    const next = nextLesson();
    const docs = store.list('doc').sort((a, b) => (b.editedAt || 0) - (a.editedAt || 0));
    const prompt = todaysPrompt(offset);
    const due = store.list('contact').filter(c => c.next && c.next <= dayKey() && !['Won','Closed'].includes(c.stage)).sort((a, b) => a.next.localeCompare(b.next));
    const review = store.list('lesson').filter(r => r.due && r.due <= dayKey()).sort((a, b) => a.due.localeCompare(b.due))[0];
    const rq = review && findLesson(review.lessonId);
    const q = rq && rq.lesson.quiz[(review.box || 0) % rq.lesson.quiz.length];
    const week = Array.from({ length: 7 }, (_, i) => addDays(new Date(), i - 6));
    const hour = new Date().getHours();
    const name = (s.name || '').split(' ')[0];

    set(el, html`
      <header class="page-head"><div><p class="eyebrow">${new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}</p><h1>${hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening'}${name && `, ${name}`}</h1>
        <p class="lede">${met ? 'Today’s page is filled. Anything more is a bonus.' : s.days.includes(new Date().getDay()) ? `${s.minutes} minutes today. Start anywhere below.` : 'A day off. Write only if you want to.'}</p></div></header>

      <div class="today-grid">
        <section class="manuscript ${met ? 'full' : ''}" aria-label="Today’s progress: ${mins} of ${s.minutes} minutes, ${t.words} words">
          <div class="ms-head"><strong>${mins}<small> / ${s.minutes} min</small></strong><strong>${num(t.words)}<small>${s.wordGoal ? ` / ${num(s.wordGoal)}` : ''} words</small></strong></div>
          <div class="ms-lines" aria-hidden="true">${ink.slice(0, LINES).map((w, i) => html`<span><i style="width:${Math.max(0, Math.min(1, frac * LINES - i)) * w}%"></i></span>`)}</div>
          <div class="ms-foot">
            <div class="week">${week.map(d => { const k = dayKey(d), done = store.goalMet(all[k], s); return html`<span class="${done ? 'on' : all[k] ? 'part' : ''}" title="${niceDate(k)}"><b></b>${'SMTWTFS'[d.getDay()]}</span>`; })}</div>
            <p><strong>${streak}</strong> day streak</p>
          </div>
        </section>

        <section class="plan"><h2>Your ${s.minutes}-minute plan</h2>
          <ol>
            <li><div><h3>Warm up <small>${warm} min</small></h3><p>${prompt.text}</p></div>
              <div class="row"><button class="btn" data-prompt>Write this</button><button class="btn ghost" data-another>Another prompt</button></div></li>
            ${craft > 0 && next && html`<li><div><h3>Learn <small>about ${craft} min</small></h3><p>${next.course.title}: ${next.lesson.title}</p></div><div class="row"><a class="btn" href="#/lesson/${next.lesson.id}">Open lesson</a></div></li>`}
            <li><div><h3>Your project <small>${rest} min</small></h3><p>${docs[0] ? docs[0].title || 'Untitled' : 'Start the thing you actually want to finish.'}</p></div>
              <div class="row"><a class="btn" href="${docs[0] ? '#/write/' + docs[0].id : '#/write'}">${docs[0] ? 'Continue writing' : 'Start a project'}</a></div></li>
          </ol>
        </section>
      </div>

      <div class="cols">
        <section class="panel"><h2>Follow-ups due</h2>
          ${due.length ? html`<ul class="list">${due.slice(0, 4).map(c => html`<li><a href="#/publish/${c.type === 'client' ? 'leads' : 'pipeline'}"><strong>${c.name}</strong><span>${niceDate(c.next)}</span></a></li>`)}</ul>`
            : empty('Nothing due', 'When you set a follow-up date on an agent, editor or client, it appears here.', html`<a class="btn ghost" href="#/publish/pipeline">Open pipeline</a>`)}
        </section>
        <section class="panel"><h2>Quick review</h2>
          ${q ? html`<p>${q.q}</p><div class="options">${shuffled([q.right, ...q.wrong], review.lessonId + q.q).map(o => html`<button class="option ${answered != null && o === q.right ? 'right' : answered === o ? 'wrong' : ''}" data-answer="${o}" ${answered != null ? 'disabled' : ''}>${o}</button>`)}</div>
              ${answered != null && html`<p class="note">${q.why}</p><button class="btn ghost" data-next>Done</button>`}`
            : empty('Nothing to review yet', 'Finished lessons come back as short questions after a few days, so they stick.')}
        </section>
        <section class="panel"><h2>Five-minute drills</h2>
          <ul class="list">${shuffled(pack().drills, dayKey()).slice(0, 3).map(d => html`<li><button data-drill="${d.id}"><strong>${d.name}</strong><span>${d.min} min, ${d.skill.toLowerCase()}</span></button></li>`)}</ul>
        </section>
      </div>`);
  };
  draw();
  on(el, 'click', '[data-another]', () => { offset++; draw(); });
  on(el, 'click', '[data-prompt]', () => {
    const p = todaysPrompt(offset);
    go('#/write/' + createProject({ title: 'Warm-up, ' + niceDate(dayKey()), form: p.form, note: p.text }));
  });
  on(el, 'click', '[data-drill]', (e, t) => {
    const d = pack().drills.find(x => x.id === t.dataset.drill);
    go('#/write/' + createProject({ title: 'Drill: ' + d.name, form: 'fiction', note: d.task }));
  });
  on(el, 'click', '[data-answer]', (e, t) => {
    const review = store.list('lesson').filter(r => r.due && r.due <= dayKey()).sort((a, b) => a.due.localeCompare(b.due))[0];
    const { lesson } = findLesson(review.lessonId);
    const q = lesson.quiz[(review.box || 0) % lesson.quiz.length];
    answered = t.dataset.answer;
    // Show feedback first; reschedule when dismissed.
    el.querySelectorAll('[data-answer]').forEach(b => { b.disabled = true; if (b.dataset.answer === q.right) b.classList.add('right'); else if (b === t) b.classList.add('wrong'); });
    const panel = t.closest('.panel');
    panel.insertAdjacentHTML('beforeend', String(html`<p class="note">${q.why}</p><button class="btn ghost" data-next="${review.id}" data-ok="${answered === q.right}">Done</button>`));
  });
  on(el, 'click', '[data-next]', (e, t) => {
    const r = store.get(t.dataset.next); answered = null;
    if (r) {
      const box = t.dataset.ok === 'true' ? Math.min((r.box || 0) + 1, REVIEW_GAPS.length - 1) : 0;
      store.patch(r.id, { box, due: dayKey(addDays(new Date(), REVIEW_GAPS[box])) });
    }
    draw();
  });
  return { refresh: draw };
}
