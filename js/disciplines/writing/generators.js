// Letters, builders and call scripts. Blanks stay visible as [brackets] so
// nothing is ever invented on the writer's behalf.
const f = (k, label, extra = {}) => ({ k, label, type: 'text', ...extra });
const area = (k, label, ph = '', help = '') => ({ k, label, type: 'area', ph, help });
const sel = (k, label, options) => ({ k, label, type: 'select', options });
const v = (x, label) => (x && String(x).trim()) || `[${label}]`;
const opt = (x, s) => x && String(x).trim() ? s : '';
const sentence = s => { s = String(s || '').trim(); return !s ? '' : /[.!?”"]$/.test(s) ? s : s + '.'; };
const wc = s => (s.match(/\S+/g) || []).length;
const join = (...p) => p.filter(Boolean).join('\n\n');
const me = f('me', 'Your name', { from: 'name' });
const to = f('to', 'Recipient’s name', { from: 'contact' });
const blanks = out => ({ ok: !/\[[^\]]+\]/.test(out.body + (out.subject || '')), text: 'Every [bracket] is filled in' });

const RANGES = { 'Literary fiction': [70000, 110000], 'Commercial fiction': [80000, 100000], 'Mystery or thriller': [70000, 100000], 'Romance': [60000, 100000], 'Fantasy': [90000, 120000], 'Science fiction': [90000, 120000], 'Horror': [70000, 100000], 'Historical fiction': [80000, 120000], 'Young adult': [60000, 100000], 'Middle grade': [30000, 65000] };

const NOUN = { 'Literary fiction': 'a literary novel', 'Commercial fiction': 'a commercial novel', 'Mystery or thriller': 'a mystery thriller', 'Romance': 'a romance novel', 'Fantasy': 'a fantasy novel', 'Science fiction': 'a science fiction novel', 'Horror': 'a horror novel', 'Historical fiction': 'a historical novel', 'Young adult': 'a young adult novel', 'Middle grade': 'a middle grade novel' };

function queryChecks(x, out){
  const n = wc(out.body);
  const range = RANGES[x.genre], count = +String(x.count || '').replace(/\D/g, '');
  return [
    blanks(out),
    { ok: n >= 220 && n <= 400, text: `Length is ${n} words (aim for about 250–350)` },
    { ok: !!count && (!range || (count >= range[0] && count <= range[1])), text: range ? `Word count sits in a typical ${x.genre} range (${range[0].toLocaleString()}–${range[1].toLocaleString()})` : 'Word count is stated' },
    { ok: !!x.comps?.trim(), text: 'Comparable titles included' },
    { ok: !/\?/.test(x.hook + ' ' + x.stakes), text: 'No rhetorical questions in the pitch' },
    { ok: !/\b(bestseller|best-seller|masterpiece|next harry potter|you will love|unputdownable|never been done)\b/i.test(out.body), text: 'No self-praise or hype' },
    { ok: !!x.why?.trim(), text: 'Personal reason for choosing this agent' }
  ];
}

export const GENERATORS = [
  { id: 'query', group: 'Agents and publishers', name: 'Novel query letter', blurb: 'Hook, facts and bio, scored as you type.', fields: [
      me, to, f('title', 'Book title'), sel('genre', 'Category', Object.keys(RANGES)), f('count', 'Word count', { ph: '84,000' }),
      area('hook', 'Hook: who they are and what disrupts their life', 'When Mara Voss, a notary who has never bent a rule, finds her stamp on a forged deed…'),
      area('stakes', 'Goal, obstacle, stakes and choice', 'She has until Monday to… But…'),
      f('comps', 'Comparable titles', { ph: 'Title by Author and Title by Author' }),
      area('why', 'Why this agent (specific and true)', 'Your wish list mentions…'),
      area('bio', 'Short bio and relevant credits', '', 'No credits is fine. Say what connects you to the book.') ],
    build: x => ({ subject: `Query: ${v(x.title, 'Title')} (${v(x.genre, 'category')}) — ${v(x.me, 'your name')}`,
      body: join(`Dear ${v(x.to, 'agent name')},`, opt(x.why, sentence(x.why)), v(x.hook, 'hook paragraph'), v(x.stakes, 'goal, obstacle and stakes'),
        `${v(x.title, 'TITLE').toUpperCase()} is ${NOUN[x.genre] || 'a [category] novel'}, complete at ${v(x.count, 'word count')} words.${opt(x.comps, ` It will appeal to readers of ${sentence(x.comps)}`)}`,
        opt(x.bio, sentence(x.bio)), 'Thank you for your time and consideration.', `Best regards,\n${v(x.me, 'your name')}`) }),
    check: queryChecks },
  { id: 'nonfiction', group: 'Agents and publishers', name: 'Nonfiction or memoir query', blurb: 'For proposals and memoir.', fields: [
      me, to, f('title', 'Title and subtitle'), sel('kind', 'Type', ['Memoir', 'Narrative nonfiction', 'Prescriptive nonfiction']),
      area('hook', 'The hook: story or problem'), area('promise', 'What the book delivers and for whom'), area('platform', 'Why you, and who already listens to you'),
      f('comps', 'Comparable titles'), f('status', 'What is ready', { ph: 'Full proposal and three sample chapters' }), area('why', 'Why this agent') ],
    build: x => ({ subject: `Query: ${v(x.title, 'Title')} — ${v(x.kind, 'type').toLowerCase()}`,
      body: join(`Dear ${v(x.to, 'agent name')},`, opt(x.why, sentence(x.why)), v(x.hook, 'hook'), `${v(x.title, 'TITLE')} is a work of ${v(x.kind, 'type').toLowerCase()}. ${sentence(v(x.promise, 'what it delivers and for whom'))}`,
        opt(x.comps, `It sits alongside ${sentence(x.comps)}`), v(x.platform, 'why you'), `${sentence(v(x.status, 'what is ready'))} I would be glad to send ${x.kind === 'Memoir' ? 'the manuscript' : 'the proposal'}.`, `Thank you,\n${v(x.me, 'your name')}`) }),
    check: (x, out) => [blanks(out), { ok: wc(out.body) <= 420, text: 'Under about 420 words' }, { ok: !!x.platform?.trim(), text: 'Explains why you' }] },
  { id: 'screenquery', group: 'Agents and publishers', name: 'Screenplay query', blurb: 'For managers and producers.', fields: [
      me, to, f('title', 'Title'), sel('kind', 'Format', ['feature', 'TV pilot', 'short']), f('genre', 'Genre'), area('logline', 'Logline'), area('why', 'Why them'), area('bio', 'Relevant background or placements') ],
    build: x => ({ subject: `${v(x.genre, 'Genre')} ${v(x.kind, 'feature')}: ${v(x.title, 'Title')}`,
      body: join(`Hi ${v(x.to, 'name')},`, opt(x.why, sentence(x.why)), `${v(x.title, 'TITLE').toUpperCase()} (${v(x.genre, 'genre')} ${v(x.kind, 'feature')}): ${sentence(v(x.logline, 'logline'))}`, opt(x.bio, sentence(x.bio)), 'May I send the script? I am happy to sign your release form.', `Thanks,\n${v(x.me, 'your name')}`) }),
    check: (x, out) => [blanks(out), { ok: wc(out.body) <= 200, text: 'Under 200 words' }, { ok: wc(x.logline || '') <= 60 && !!x.logline, text: 'Logline is 60 words or fewer' }] },
  { id: 'cover', group: 'Magazines and editors', name: 'Magazine cover letter', blurb: 'Stories, poems and essays.', fields: [
      me, f('mag', 'Magazine', { from: 'org' }), f('to', 'Editor’s name (if listed)'), f('title', 'Title(s)'), sel('kind', 'Sending', ['a short story', 'poems', 'an essay', 'flash fiction']), f('count', 'Word or poem count'), area('bio', 'Two-line bio'), sel('sim', 'Simultaneous submission?', ['Yes', 'No']) ],
    build: x => ({ subject: `Submission: ${v(x.title, 'Title')}`,
      body: join(`Dear ${x.to?.trim() || 'Editors'},`, `Please consider ${v(x.title, 'title')}, ${v(x.kind, 'a piece')} (${v(x.count, 'count')}), for ${v(x.mag, 'magazine')}.${x.sim === 'Yes' ? ' This is a simultaneous submission, and I will let you know at once if it is accepted elsewhere.' : ''}`, opt(x.bio, sentence(x.bio)), 'Thank you for reading.', `Sincerely,\n${v(x.me, 'your name')}`) }),
    check: (x, out) => [blanks(out), { ok: wc(out.body) <= 150, text: 'Short: under 150 words' }, { ok: true, text: 'Check the guidelines: some markets want anonymous files' }] },
  { id: 'pitch', group: 'Magazines and editors', name: 'Article pitch', blurb: 'Pitch before you report.', fields: [
      me, to, f('outlet', 'Outlet', { from: 'org' }), f('section', 'Section'), f('head', 'Working headline'), area('story', 'The story in 2–3 sentences'), area('now', 'Why now'), area('you', 'Why you'), f('length', 'Length', { ph: '1,200 words' }), f('when', 'Delivery', { ph: 'in two weeks' }) ],
    build: x => ({ subject: `Pitch: ${v(x.head, 'headline')}`,
      body: join(`Hi ${v(x.to, 'editor')},`, v(x.story, 'story'), `Why now: ${sentence(v(x.now, 'timeliness'))}`, `I see this as about ${v(x.length, 'length')} for ${v(x.section, 'section')} at ${v(x.outlet, 'outlet')}. ${sentence(v(x.you, 'why you'))} I can deliver ${v(x.when, 'timeline')}.`, `Thanks for considering it,\n${v(x.me, 'your name')}`) }),
    check: (x, out) => [blanks(out), { ok: wc(out.body) <= 250, text: 'Under 250 words' }] },
  { id: 'cold', group: 'Clients and gigs', name: 'Cold email to a client', blurb: 'Short, specific, about them.', fields: [
      me, to, f('biz', 'Business', { from: 'org' }), area('saw', 'Something specific you noticed'), f('service', 'What you do', { ph: 'write booking pages for local trades' }), f('offer', 'Small useful thing you offer', { ph: 'a marked-up screenshot' }), f('proof', 'Proof or sample link') ],
    build: x => ({ subject: `A note about ${v(x.biz, 'business')}`,
      body: join(`Hi ${v(x.to, 'name')},`, sentence(v(x.saw, 'specific observation')), `I ${v(x.service, 'what you do')}. If it helps, I can send ${v(x.offer, 'small offer')} — no obligation.${opt(x.proof, ` Sample: ${x.proof}`)}`, 'Want me to?', `${v(x.me, 'your name')}`, 'If you would rather not hear from me again, just say so.') }),
    check: (x, out) => [blanks(out), { ok: wc(out.body) <= 120, text: 'Under 120 words' }, { ok: wc(x.saw || '') >= 6, text: 'Observation is specific' }] },
  { id: 'proposal', group: 'Clients and gigs', name: 'Project proposal and quote', blurb: 'Scope that protects you.', fields: [
      me, to, f('project', 'Project'), area('deliverables', 'Deliverables'), f('timeline', 'Timeline'), f('price', 'Price'), f('revisions', 'Revision rounds', { ph: 'two' }), f('deposit', 'Deposit', { ph: '50%' }) ],
    build: x => ({ subject: `Proposal: ${v(x.project, 'project')}`,
      body: join(`Hi ${v(x.to, 'name')},`, `Here is the plan for ${v(x.project, 'project')}.`, `Deliverables:\n${v(x.deliverables, 'list them')}`, `Timeline: ${v(x.timeline, 'timeline')}\nFee: ${v(x.price, 'price')}\nRevisions: ${v(x.revisions, 'number')} rounds included; further rounds are quoted separately\nPayment: ${v(x.deposit, 'deposit')} to begin, balance on delivery\nRights: transfer to you on payment in full. I may show the work in my portfolio unless you ask me not to.`, 'If this looks right, reply “yes” and I will send the first invoice.', `${v(x.me, 'your name')}`) }),
    check: (x, out) => [blanks(out)] },
  { id: 'follow', group: 'Follow-ups', name: 'Polite follow-up', blurb: 'For agents, editors and clients.', fields: [
      me, to, sel('who', 'About', ['a query', 'a requested manuscript', 'a submission', 'a proposal', 'a job application']), f('title', 'Title or project'), f('date', 'Sent on', { type: 'date' }), area('news', 'Anything new to add (optional)') ],
    build: x => ({ subject: `Following up: ${v(x.title, 'title')}`,
      body: join(`Hi ${v(x.to, 'name')},`, `I am following up on ${v(x.who, 'my note').replace(/^a /, 'the ').replace(/^an /, 'the ')} for ${v(x.title, 'title')}, sent ${v(x.date, 'date')}.`, opt(x.news, sentence(x.news)), 'I understand you are busy, and thank you for your time.', `Best,\n${v(x.me, 'your name')}`) }),
    check: (x, out) => [blanks(out), { ok: true, text: 'Their stated response window has passed' }] },
  { id: 'offer', group: 'Follow-ups', name: 'Offer notice to other agents', blurb: 'When you receive an offer.', fields: [ me, to, f('title', 'Book title'), f('deadline', 'Your decision date', { type: 'date' }) ],
    build: x => ({ subject: `Offer of representation: ${v(x.title, 'title')}`,
      body: join(`Dear ${v(x.to, 'agent')},`, `I have received an offer of representation for ${v(x.title, 'title')}. You have my materials, and I would welcome your interest. I have asked for until ${v(x.deadline, 'date')} to decide.`, 'Thank you, and I completely understand if the timing does not work.', `Best regards,\n${v(x.me, 'your name')}`) }),
    check: (x, out) => [blanks(out)] },
  { id: 'withdraw', group: 'Follow-ups', name: 'Withdraw a submission', blurb: 'After an acceptance elsewhere.', fields: [ me, to, f('title', 'Title') ],
    build: x => ({ subject: `Withdrawal: ${v(x.title, 'title')}`, body: join(`Dear ${v(x.to, 'name')},`, `I am writing to withdraw ${v(x.title, 'title')} from consideration, as it has been accepted elsewhere.`, 'Thank you for your time.', `${v(x.me, 'your name')}`) }),
    check: (x, out) => [blanks(out)] },
  { id: 'editor', group: 'Magazines and editors', name: 'Inquiry to a freelance editor', blurb: 'Get comparable quotes.', fields: [
      me, to, sel('kind', 'Service', ['developmental edit', 'line edit', 'copyedit', 'proofread', 'manuscript assessment', 'query critique']), f('title', 'Project'), f('genre', 'Genre'), f('count', 'Word count'), f('stage', 'Where it is', { ph: 'third draft, two beta readers' }), f('when', 'Target start'), area('worry', 'What worries you most') ],
    build: x => ({ subject: `${v(x.kind, 'Edit')} inquiry: ${v(x.genre, 'genre')}, ${v(x.count, 'count')} words`,
      body: join(`Hi ${v(x.to, 'name')},`, `I am looking for a ${v(x.kind, 'edit')} of ${v(x.title, 'my project')}, a ${v(x.count, 'count')}-word ${v(x.genre, 'genre')} manuscript (${v(x.stage, 'stage')}). I would like to start around ${v(x.when, 'date')}.`, opt(x.worry, `What I most want help with: ${sentence(x.worry)}`), 'Could you tell me your rate, availability and what the edit includes? Do you offer a sample edit?', `Thank you,\n${v(x.me, 'your name')}`) }),
    check: (x, out) => [blanks(out)] },
  { id: 'info', group: 'Clients and gigs', name: 'Ask for an informational chat', blurb: 'Borrow 15 minutes.', fields: [ me, to, f('role', 'Their role'), f('why', 'Why them'), f('you', 'Who you are in one line') ],
    build: x => ({ subject: `15 minutes about ${v(x.role, 'your work')}?`, body: join(`Hi ${v(x.to, 'name')},`, `${sentence(v(x.you, 'who you are'))} ${sentence(v(x.why, 'why them'))}`, `Would you have 15 minutes in the next few weeks to tell me how you got into ${v(x.role, 'this work')}? I will bring specific questions, and a no is completely fine.`, `Thank you,\n${v(x.me, 'your name')}`) }),
    check: (x, out) => [blanks(out)] },

  { id: 'logline', group: 'Builders', name: 'Logline builder', blurb: 'Your story in one sentence.', fields: [
      f('incite', 'Inciting event', { ph: 'her stamp appears on a forged deed' }), f('hero', 'Protagonist with a telling trait', { ph: 'a rule-bound notary' }), f('goal', 'Goal (starts with a verb)', { ph: 'trace the forger' }), f('stakes', 'Stakes or deadline', { ph: 'she loses her licence on Monday' }) ],
    build: x => ({ body: `When ${v(x.incite, 'inciting event')}, ${v(x.hero, 'protagonist')} must ${v(x.goal, 'goal')} before ${v(x.stakes, 'stakes')}.` }),
    check: (x, out) => [blanks(out), { ok: wc(out.body) <= 45, text: `${wc(out.body)} words (45 or fewer reads best)` }] },
  { id: 'synopsis', group: 'Builders', name: 'Synopsis builder', blurb: 'Beats into a full synopsis, ending included.', fields: [
      f('title', 'Title'), area('setup', 'Setup: protagonist and ordinary world'), area('incite', 'Inciting event'), area('rise', 'Rising complications'), area('mid', 'Midpoint change'), area('crisis', 'Lowest point'), area('climax', 'Climax and decisive choice'), area('end', 'Resolution') ],
    build: x => ({ body: join(`${v(x.title, 'TITLE').toUpperCase()} — Synopsis`, ...['setup','incite','rise','mid','crisis','climax','end'].map(k => v(x[k], { setup:'setup', incite:'inciting event', rise:'complications', mid:'midpoint', crisis:'crisis', climax:'climax', end:'resolution' }[k]))) }),
    check: (x, out) => [blanks(out), { ok: wc(out.body) <= 900, text: `${wc(out.body)} words (usually 500–900)` }] },
  { id: 'bio', group: 'Builders', name: 'Author bio builder', blurb: 'Third person, honest.', fields: [ me, f('what', 'What you write'), f('credits', 'Publications or awards (optional)'), f('link', 'Relevant experience'), f('place', 'Where you live'), f('now', 'What you are working on') ],
    build: x => ({ body: [`${v(x.me, 'Name')} writes ${v(x.what, 'what you write')}.`, opt(x.credits, `Their credits include ${sentence(x.credits)}`), opt(x.link, sentence(x.link)), opt(x.place, `They live in ${sentence(x.place)}`), opt(x.now, `They are currently working on ${sentence(x.now)}`)].filter(Boolean).join(' ') }),
    check: (x, out) => [blanks(out), { ok: wc(out.body) <= 80, text: 'Under 80 words' }] },

  { id: 'call-agent', group: 'Call scripts', name: 'Offer-of-representation call', blurb: 'What to ask before you say yes.', fields: [ me, to, f('title', 'Book title') ],
    build: x => ({ body: join(`CALL WITH ${v(x.to, 'agent').toUpperCase()} — ${v(x.title, 'title')}`,
      `OPEN\n“Thank you so much. I’m excited to talk. I have some questions, and I’d love to hear what drew you to the book.”`,
      `THE BOOK\n• What revisions do you see, and how big?\n• Who would you submit to first, and when?\n• What happens if the first round does not sell?`,
      `THE RELATIONSHIP\n• Do you represent the book or my career?\n• How and how often do you communicate?\n• Are you the one who will handle my work?`,
      `THE BUSINESS\n• What is your commission (domestic, foreign, film)?\n• Is there a written agreement? May I read it before deciding?\n• How does either of us end it, and what happens to sold and unsold rights?\n• Are any costs ever charged to me?\n• May I speak with one or two clients?`,
      `CLOSE\n“This has been really helpful. Others have my materials, so I’d like two weeks to follow up. Does [date] work?”`, 'Do not sign or accept on this call.') }),
    check: () => [] },
  { id: 'call-editor', group: 'Call scripts', name: 'Editor discovery call', blurb: 'Choose the right editor.', fields: [ me, to, f('title', 'Project') ],
    build: x => ({ body: join(`CALL WITH ${v(x.to, 'editor').toUpperCase()}`, `OPEN (30 seconds)\n“I’m ${v(x.me, 'name')}. ${v(x.title, 'My project')} is [genre], [word count], and what I most want help with is [concern].”`, `ASK\n• What have you edited in this category?\n• What will I receive: letter, margin notes, calls?\n• How many passes are included?\n• Timeline and start date?\n• Fee, deposit and cancellation terms?\n• Can you do a sample edit?\n• How do you handle disagreement?`, `LISTEN FOR\n• They ask about your goals\n• They are specific about what the edit will not do\nBe wary of promises that you will get an agent or sell the book.`, `CLOSE\n“Could you send that in writing? I’ll decide by [date].”`) }),
    check: () => [] },
  { id: 'call-client', group: 'Call scripts', name: 'Client discovery call', blurb: 'Find the problem, then quote.', fields: [ me, to, f('biz', 'Business', { from: 'org' }) ],
    build: x => ({ body: join(`DISCOVERY — ${v(x.biz, 'business')}`, `OPEN\n“Thanks for the time, ${v(x.to, 'name')}. I’d like to understand what you need, and if I’m not the right fit I’ll tell you. Is 20 minutes still good?”`, `DISCOVER (they talk 70%)\n• What made you look for help now?\n• Who is the writing for, and what should they do after reading?\n• What have you tried?\n• What would make this a clear win in 90 days?\n• Who else approves it?\n• Is there a deadline and a budget range?`, `PLAY BACK\n“So the problem is ___, success is ___, and you need it by ___. Did I get that?”`, `OBJECTIONS\n“Too expensive” → “Which part matters most? I can scope that first.”\n“We use AI” → “What isn’t working about what it gives you?”\n“Need to think” → “Of course. What would you need to know to decide?”`, `CLOSE\n“I’ll send a one-page proposal by [day]. Can we pencil 10 minutes on [day] to go through it?”`) }),
    check: () => [] },
  { id: 'call-cold', group: 'Call scripts', name: 'Cold call to a local business', blurb: 'Twenty respectful seconds.', fields: [ me, f('biz', 'Business', { from: 'org' }), f('saw', 'What you noticed'), f('service', 'What you do') ],
    build: x => ({ body: join(`OPEN\n“Hi, this is ${v(x.me, 'name')}. This is a cold call — do you have 20 seconds, or should I let you go?”`, `REASON\n“I noticed ${v(x.saw, 'observation')}. I ${v(x.service, 'what you do')}, and I had one idea for ${v(x.biz, 'your business')}.”`, `ASK\n“Would it be useful if I emailed it over? What’s the best address?”`, `IF NO\n“No problem, thanks for picking up.” Mark them do-not-contact if asked.`, 'Check the calling rules where you are, including do-not-call lists and calling hours.') }),
    check: () => [] }
];
