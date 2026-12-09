import { html, set } from '../lib/dom.js';
import { head } from './ui.js';
import { PACKS } from '../disciplines/registry.js';
export default function more(el){
  set(el, html`${head('More', '')}<ul class="list">
    ${[['#/work','Paid work','Career paths, jobs and markets'], ['#/community','Community','Circles, groups and organisations'], ['#/progress','Progress','Streaks, habits and milestones'], ['#/portfolio','Portfolio','Your public page'], ['#/settings','Settings','Goals, account and backups']]
      .map(([h, t, d]) => html`<li><a href="${h}"><strong>${t}</strong><span>${d}</span></a></li>`)}</ul>
    <p class="fine">${PACKS.filter(p => !p.enabled).map(p => p.name).join(' and ')} are planned next.</p>`);
}
