import { html, set, on, words, dayKey, addDays, num, toast } from '../lib/dom.js';
import * as store from '../lib/store.js';
import * as ai from '../lib/ai.js';
import { pack, findLesson } from '../disciplines/registry.js';
import { head, bar, empty, go, shuffled } from './ui.js';
import { lessonDone, nextLesson } from './today.js';
import { createProject } from './studio.js';

const doneCount = c => c.lessons.filter(l => lessonDone(l.id)).length;

export default function learn(el){
  const draw = () => {
    const next = nextLesson();
    set(el, html`${head('Courses', 'Short lessons, real standards. A lesson counts only when you pass its questions and do the writing.')}
      ${next && html`<a class="resume" href="#/lesson/${next.lesson.id}"><span>Up next</span><strong>${next.lesson.title}</strong><span>${next.course.title}, about ${next.lesson.min} min</span></a>`}
      <div class="grid">${pack().courses.map(c => { const n = doneCount(c); return html`
        <a class="folio course" href="#/course/${c.id}"><p class="muted">${c.level}</p><h3>${c.title}</h3><p>${c.blurb}</p>
          ${bar(n, c.lessons.length, c.title + ' progress')}<p class="fine">${n === c.lessons.length ? 'Completed' : `${n} of ${c.lessons.length} lessons, about ${c.lessons.reduce((a, l) => a + l.min, 0)} min in all`}</p></a>`; })}</div>
      <h2>Skill drills</h2>
      <div class="grid">${pack().drills.map(d => html`<article class="folio"><h3>${d.name}</h3><p>${d.task}</p><button class="btn ghost small" data-drill="${d.id}">Start (${d.min} min)</button></article>`)}</div>`);
  };
  draw();
  on(el, 'click', '[data-drill]', (e, t) => {
    const d = pack().drills.find(x => x.id === t.dataset.drill);
    go('#/write/' + createProject({ title: 'Drill: ' + d.name, form: 'fiction', note: d.task }));
  });
  return { refresh: draw };
}

export function course(el, { args }){
  const c = pack().courses.find(x => x.id === args[0]);
  if (!c) return set(el, empty('Course not found', 'Pick another from the list.', html`<a class="btn" href="#/learn">All courses</a>`));
  const draw = () => {
    const n = doneCount(c);
    set(el, html`<a class="back" href="#/learn">All courses</a>${head(c.title, c.outcome)}
      ${bar(n, c.lessons.length, 'Course progress')}
      <ol class="lessons">${c.lessons.map(l => html`<li class="${lessonDone(l.id) ? 'done' : ''}"><a href="#/lesson/${l.id}"><strong>${l.title}</strong><span>${lessonDone(l.id) ? 'Completed' : `${l.min} min`}</span></a></li>`)}</ol>
      ${n === c.lessons.length && html`<div class="certificate"><p>Course completed</p><h2>${c.title}</h2><p>${store.settings().name}</p></div>`}`);
  };
  draw();
  return { refresh: draw };
}

export function lessonView(el, { args }){
  const found = findLesson(args[0]);
  if (!found) return set(el, empty('Lesson not found', 'Pick another from the list.', html`<a class="btn" href="#/learn">All courses</a>`));
  const { course: c, lesson: l, index } = found;
  const draftId = 'draft:' + l.id;
  const saved = store.get(draftId) || { text: '', checks: [], answers: {} };
  const state = { text: saved.text, checks: new Set(saved.checks), answers: { ...saved.answers } };
  let high = words(state.text), timer = null, lastKey = 0, secs = 0;
  const next = c.lessons[index + 1];

  set(el, html`<a class="back" href="#/course/${c.id}">${c.title}</a>
    <article class="lesson">
      <h1>${l.title}</h1><p class="muted">Lesson ${index + 1} of ${c.lessons.length}, about ${l.min} minutes</p>
      <div class="prose">${l.teach.map(p => html`<p>${p}</p>`)}</div>
      <figure class="example"><figcaption>${l.example.label}</figcaption><blockquote>${l.example.text}</blockquote></figure>

      <section><h2>Your turn</h2><p>${l.drill.task}</p>
        <textarea class="drill" rows="10" aria-label="Your writing" placeholder="Write here. It saves as you go.">${state.text}</textarea>
        <p class="fine"><span data-wc></span></p>
        <div class="row"><button class="btn ghost small" data-coach>Get AI feedback</button><button class="btn ghost small" data-keep>Copy into studio</button></div>
        <fieldset class="checks"><legend>Hold your own work to these</legend>${l.drill.checks.map((x, i) => html`<label><input type="checkbox" data-check="${i}" ${state.checks.has(i) ? 'checked' : ''}><span>${x}</span></label>`)}</fieldset>
      </section>

      <section><h2>Check your understanding</h2>${l.quiz.map((q, i) => html`<div class="quiz" data-q="${i}"><p><strong>${q.q}</strong></p>
        <div class="options">${shuffled([q.right, ...q.wrong], l.id + q.q).map(o => html`<button class="option" data-a="${o}">${o}</button>`)}</div><p class="note" hidden>${q.why}</p></div>`)}</section>

      <div class="finish"><p data-need aria-live="polite"></p>
        <div class="row"><button class="btn big" data-complete></button>${next && html`<a class="btn ghost" href="#/lesson/${next.id}">Skip to next</a>`}</div></div>
    </article>`);

  const ta = el.querySelector('.drill');
  const persist = () => { clearTimeout(timer); timer = null; if (state.text || state.checks.size || Object.keys(state.answers).length) store.put('draft', { text: state.text, checks: [...state.checks], answers: state.answers }, draftId); };
  const later = () => { clearTimeout(timer); timer = setTimeout(persist, 700); };
  const update = () => {
    const n = words(state.text);
    el.querySelector('[data-wc]').textContent = `${num(n)} of at least ${num(l.drill.words)} words`;
    l.quiz.forEach((q, i) => {
      const box = el.querySelector(`[data-q="${i}"]`), a = state.answers[i];
      box.querySelectorAll('[data-a]').forEach(b => { b.classList.toggle('right', a === q.right && b.dataset.a === a); b.classList.toggle('wrong', a != null && a !== q.right && b.dataset.a === a); b.setAttribute('aria-pressed', b.dataset.a === a); });
      const note = box.querySelector('.note');
      note.hidden = a == null; note.textContent = a === q.right ? q.why : 'Not quite. Reread the lesson and try again.';
    });
    const need = [];
    if (n < l.drill.words) need.push(`${l.drill.words - n} more words`);
    if (state.checks.size < l.drill.checks.length) need.push(`${l.drill.checks.length - state.checks.size} self-checks`);
    const wrong = l.quiz.filter((q, i) => state.answers[i] !== q.right).length;
    if (wrong) need.push(`${wrong} ${wrong === 1 ? 'question' : 'questions'}`);
    const done = lessonDone(l.id), btn = el.querySelector('[data-complete]');
    el.querySelector('[data-need]').textContent = done ? 'Completed. It will come back as a quick review.' : need.length ? `To finish: ${need.join(', ')}.` : 'Ready to finish.';
    btn.textContent = done ? (next ? 'Next lesson' : 'Back to course') : 'Complete lesson';
    btn.disabled = !done && need.length > 0;
  };
  ta.addEventListener('input', e => {
    state.text = ta.value; lastKey = Date.now();
    const n = words(ta.value);
    if (/insertFromPaste|insertFromDrop|history/.test(e.inputType || '')) high = Math.max(high, n);
    else if (n > high) { store.logActivity({ words: n - high }); high = n; }
    later(); update();
  });
  const tick = setInterval(() => { if (Date.now() - lastKey < 45000 && !document.hidden) secs++; if (secs >= 20) { store.logActivity({ seconds: secs }); secs = 0; } }, 1000);
  on(el, 'change', '[data-check]', (e, t) => { t.checked ? state.checks.add(+t.dataset.check) : state.checks.delete(+t.dataset.check); later(); update(); });
  on(el, 'click', '[data-a]', (e, t) => { state.answers[t.closest('[data-q]').dataset.q] = t.dataset.a; later(); update(); });
  on(el, 'click', '[data-coach]', () => {
    if (words(state.text) < 20) return toast('Write at least 20 words first.');
    ai.panel('AI feedback on your drill', 'You are a rigorous, kind writing teacher marking a drill. For each criterion say Met or Not yet with one sentence of evidence. Then give one thing to try on a second attempt. Do not rewrite the work. Plain text.',
      `Lesson: ${l.title}\nTask: ${l.drill.task}\nCriteria:\n- ${l.drill.checks.join('\n- ')}\n\nStudent writing:\n${state.text.slice(0, 24000)}`);
  });
  on(el, 'click', '[data-keep]', () => {
    if (!state.text.trim()) return toast('Nothing to copy yet.');
    persist(); go('#/write/' + createProject({ title: l.title + ' (drill)', form: c.form === 'any' ? 'fiction' : c.form, note: l.drill.task, text: state.text }));
  });
  on(el, 'click', '[data-complete]', () => {
    if (lessonDone(l.id)) return go(next ? '#/lesson/' + next.id : '#/course/' + c.id);
    persist();
    store.put('lesson', { lessonId: l.id, courseId: c.id, doneAt: Date.now(), box: 0, due: dayKey(addDays(new Date(), 2)) }, 'lesson:' + l.id);
    store.logActivity({ drills: 1 });
    toast(next ? 'Lesson complete' : 'Course complete');
    update();
  });
  update();
  return { destroy(){ if (timer) persist(); if (secs) store.logActivity({ seconds: secs }); clearInterval(tick); } };
}
