import { html, set, raw, dayKey, addDays, num, niceDate } from '../lib/dom.js';
import * as store from '../lib/store.js';
import { pack } from '../disciplines/registry.js';
import { FLAGS } from '../disciplines/writing/analysis.js';
import { head, bar, empty } from './ui.js';
import { lessonDone } from './today.js';

export default function progress(el){
  const draw = () => {
    const all = store.days(), s = store.settings(), list = Object.values(all);
    const total = list.reduce((a, d) => a + d.words, 0), secs = list.reduce((a, d) => a + d.seconds, 0);
    let best = 0, run = 0;
    if (list.length) for (let d = new Date(list.map(x => x.date).sort()[0] + 'T12:00'); dayKey(d) <= dayKey(); d.setDate(d.getDate() + 1)) {
      if (store.goalMet(all[dayKey(d)], s)) best = Math.max(best, ++run);
      else if (s.days.includes(d.getDay()) && dayKey(d) !== dayKey()) run = 0;
    }
    const last = Array.from({ length: 14 }, (_, i) => dayKey(addDays(new Date(), i - 13)));
    const max = Math.max(s.wordGoal || 0, 100, ...last.map(k => all[k]?.words || 0));
    const chart = `<svg viewBox="0 0 560 170" role="img" aria-label="Words written over the last 14 days">${last.map((k, i) => {
      const w = all[k]?.words || 0, h = Math.round(w / max * 130);
      return `<g><title>${niceDate(k)}: ${w} words</title><rect x="${i * 40 + 8}" y="${140 - h}" width="24" height="${Math.max(h, 2)}" rx="4" class="${store.goalMet(all[k], s) ? 'met' : ''}"/><text x="${i * 40 + 20}" y="158" text-anchor="middle">${+k.slice(8)}</text></g>`;
    }).join('')}${s.wordGoal ? `<line x1="0" x2="560" y1="${140 - s.wordGoal / max * 130}" y2="${140 - s.wordGoal / max * 130}" class="goal"/>` : ''}</svg>`;
    const start = addDays(new Date(), -(7 * 15 + new Date().getDay()));
    const cells = [];
    for (let d = new Date(start); dayKey(d) <= dayKey(); d.setDate(d.getDate() + 1)) {
      const x = all[dayKey(d)];
      const lvl = !x ? 0 : store.goalMet(x, s) ? 3 : x.seconds >= s.minutes * 30 || x.words >= (s.wordGoal || 200) / 2 ? 2 : 1;
      cells.push(html`<i class="l${lvl}" title="${niceDate(dayKey(d))}: ${x ? `${x.words} words, ${Math.round(x.seconds / 60)} min` : 'no writing'}"></i>`);
    }

    const checks = store.list('check').sort((a, b) => a.day.localeCompare(b.day));
    const recent = checks.slice(-5), early = checks.slice(0, 5);
    const rate = arr => arr.length ? Math.round(arr.reduce((a, c) => a + c.per1000, 0) / arr.length) : 0;
    const habits = {};
    recent.forEach(c => Object.entries(c.counts).forEach(([k, n]) => habits[k] = (habits[k] || 0) + n));
    const top = Object.entries(habits).sort((a, b) => b[1] - a[1]).slice(0, 3);

    const contacts = store.list('contact');
    const lessons = store.list('lesson').length;
    const milestones = [
      ['First 500 words', total >= 500], ['10,000 words', total >= 10000], ['50,000 words', total >= 50000],
      ['7-day streak', best >= 7], ['30-day streak', best >= 30], ['First lesson', lessons >= 1], ['Ten lessons', lessons >= 10],
      ['A full course', pack().courses.some(c => c.lessons.every(l => lessonDone(l.id)))],
      ['First submission', contacts.some(c => c.everSent)], ['Ten submissions', contacts.filter(c => c.everSent).length >= 10], ['First yes', contacts.some(c => c.stage === 'Won')]
    ];

    set(el, html`${head('Progress', 'What you have put in, and what is changing.')}
      <div class="stats"><div><strong>${store.streak()}</strong><span>current streak</span></div><div><strong>${best}</strong><span>best streak</span></div><div><strong>${num(total)}</strong><span>words written</span></div><div><strong>${num(Math.round(secs / 3600 * 10) / 10)}</strong><span>hours</span></div></div>
      <section class="panel"><h2>Last 14 days</h2><div class="chart">${raw(chart)}</div></section>
      <section class="panel"><h2>Sixteen weeks</h2><div class="heat">${cells}</div></section>
      <section class="panel"><h2>Your habits on the page</h2>
        ${checks.length ? html`<p>${checks.length < 2 ? `Your first check found ${rate(recent)} flags per 1,000 words. Check again after your next session to see the trend.` : `Flags per 1,000 words: ${rate(early)} when you started, ${rate(recent)} lately.`}</p>
          <ul class="list">${top.map(([k]) => html`<li><a href="#/lesson/${FLAGS[k].lesson}"><strong>${FLAGS[k].name}</strong><span>Practise this</span></a></li>`)}</ul>
          <p class="fine">Fewer flags is not automatically better writing. Use it to notice habits, then choose.</p>`
        : empty('No line checks yet', 'Open a manuscript and run “Line check” to see your habits here.')}</section>
      <section class="panel"><h2>Courses</h2>${pack().courses.map(c => { const n = c.lessons.filter(l => lessonDone(l.id)).length; return html`<a class="course-line" href="#/course/${c.id}"><span>${c.title}</span><span class="muted">${n}/${c.lessons.length}</span>${bar(n, c.lessons.length, c.title)}</a>`; })}</section>
      <section class="panel"><h2>Milestones</h2><ul class="milestones">${milestones.map(([name, got]) => html`<li class="${got ? 'got' : ''}">${name}<span class="sr">${got ? ' reached' : ' not yet'}</span></li>`)}</ul></section>`);
  };
  draw();
  return { refresh: draw };
}
