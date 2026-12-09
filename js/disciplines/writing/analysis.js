// "Line check": transparent, rule-based editing flags. They are prompts to look,
// not verdicts.
const set = s => new Set(s.split(' '));
const NOT_ADVERB = set('only early family reply apply supply fly july italy belly bully jelly ally rally holy ugly lonely lovely friendly silly likely daily weekly monthly yearly assembly butterfly');
const FILTER = set('saw sees seeing felt feels feeling heard hears hearing noticed notices notice realized realizes realised realises watched watches wondered wonders seemed seems decided');
const HEDGE = set('very really just suddenly somewhat quite rather actually literally basically totally definitely slightly simply truly extremely');
const ABSTRACT = set('love soul heart beauty eternity forever pain sorrow joy hope dream dreams destiny freedom truth darkness light life death time infinite emotion emotions feeling feelings');
const FANCY = set('exclaimed opined retorted interjected queried proclaimed declared uttered ejaculated chortled articulated vocalized');
const STOP = set('the a an and or but of to in on at for with from by as is was were are be been being am i you he she it we they them him her his hers its their our my your me us this that these those there here then than so not no yes if when while what which who whom how why where all any some one two have has had do did does done will would could should can may might must just like into out up down over under again about after before back now more most other said asked get got go went know knew look looked');
const CLICHES = ['at the end of the day','in the nick of time','heart skipped a beat','dead of night','cold as ice','crystal clear','only time will tell','avoid like the plague','breath she didn’t know','breath he didn’t know','let out a breath','eyes widened','time stood still','white as a sheet','calm before the storm','tip of the iceberg','read between the lines','last but not least','better late than never','needle in a haystack','love at first sight','in today’s world','since the dawn of time','game changer','think outside the box'];

export const FLAGS = {
  adverb:  { name: 'Adverbs', tip: 'Would a stronger verb make this unnecessary?', lesson: 'rev2' },
  filter:  { name: 'Filter words', tip: 'Can the reader perceive this directly, without “she saw” or “he felt”?', lesson: 'fic3' },
  passive: { name: 'Possible passive', tip: 'Who is doing this? Name them unless hiding them is the point.', lesson: 'rev4' },
  hedge:   { name: 'Padding', tip: 'Read the sentence without it.', lesson: 'rev2' },
  cliche:  { name: 'Clichés', tip: 'Replace with something only you would write.', lesson: 'poe1' },
  long:    { name: 'Long sentences', tip: 'Over 35 words. Intentional?', lesson: 'rev3' },
  repeat:  { name: 'Close repetition', tip: 'The same word three or more times in a short span.', lesson: 'rev3' },
  tag:     { name: 'Showy dialogue tags', tip: '“Said” disappears. These do not.', lesson: 'fic4' },
  abstract:{ name: 'Abstractions', tip: 'What could the reader touch instead?', lesson: 'poe1' },
  block:   { name: 'Dense action blocks', tip: 'Keep screenplay action to about four lines.', lesson: 'scr1' },
  unfilm:  { name: 'Unfilmable', tip: 'The camera cannot show thoughts.', lesson: 'scr1' }
};

export function syllables(word){
  let w = word.toLowerCase().replace(/[^a-z]/g, '');
  if (!w) return 0;
  if (w.length <= 3) return 1;
  w = w.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, '').replace(/^y/, '');
  return Math.max(1, (w.match(/[aeiouy]{1,2}/g) || []).length);
}
const WORD = /[A-Za-zÀ-ÿ]+(?:['’][A-Za-z]+)*/g;

export function analyze(text, form = 'fiction'){
  const marks = []; // {start, end, type}
  const add = (start, end, type) => marks.push({ start, end, type });
  const tokens = [...text.matchAll(WORD)].map(m => ({ w: m[0].toLowerCase(), start: m.index, end: m.index + m[0].length }));

  tokens.forEach((t, i) => {
    if (t.w.length > 4 && t.w.endsWith('ly') && !NOT_ADVERB.has(t.w)) add(t.start, t.end, 'adverb');
    if (FILTER.has(t.w)) add(t.start, t.end, 'filter');
    if (HEDGE.has(t.w)) add(t.start, t.end, 'hedge');
    if (FANCY.has(t.w)) add(t.start, t.end, 'tag');
    if (form === 'poetry' && ABSTRACT.has(t.w)) add(t.start, t.end, 'abstract');
    const n = tokens[i + 1];
    if (n && /^(is|are|was|were|be|been|being)$/.test(t.w) && /^[a-z]{2,}(ed|en)$|^(made|done|taken|given|seen|held|told|sent|built|found|left|kept|paid|sold|shot|hit|put|set|cut)$/.test(n.w) && !/^(often|even|then|when|seven|open|green|sudden|ten)$/.test(n.w)) add(t.start, n.end, 'passive');
  });

  // repetition
  const seen = new Map();
  tokens.forEach((t, i) => {
    if (t.w.length < 4 || STOP.has(t.w)) return;
    const hits = (seen.get(t.w) || []).filter(h => i - h.i <= 40);
    hits.push({ i, t }); seen.set(t.w, hits);
    if (hits.length >= 3) hits.forEach(h => { if (!h.flag) { h.flag = true; add(h.t.start, h.t.end, 'repeat'); } });
  });

  const lower = text.toLowerCase().replace(/'/g, '’');
  for (const c of CLICHES) for (let i = lower.indexOf(c); i >= 0; i = lower.indexOf(c, i + c.length)) add(i, i + c.length, 'cliche');

  const sentences = [];
  for (const m of text.matchAll(/[^.!?\n]+(?:[.!?]+["”’']*|\n|$)/g)) {
    const n = (m[0].match(WORD) || []).length;
    if (!n) continue;
    sentences.push(n);
    if (n > 35 && form !== 'poetry') add(m.index + (m[0].length - m[0].trimStart().length), m.index + m[0].trimEnd().length, 'long');
  }

  if (form === 'screenplay') {
    for (const m of text.matchAll(/(?:^|\n)([^\n]{240,})/g)) add(m.index + m[0].length - m[1].length, m.index + m[0].length, 'block');
    for (const m of text.matchAll(/\b(we see|remembers|realizes|realises|thinks about|feels that|knows that)\b/gi)) add(m.index, m.index + m[0].length, 'unfilm');
  }

  const wc = tokens.length;
  const syl = tokens.reduce((a, t) => a + syllables(t.w), 0);
  const avg = sentences.length ? wc / sentences.length : 0;
  const sd = sentences.length ? Math.sqrt(sentences.reduce((a, n) => a + (n - avg) ** 2, 0) / sentences.length) : 0;
  const counts = {};
  marks.forEach(m => counts[m.type] = (counts[m.type] || 0) + 1);
  const dialogue = (text.match(/[“"][^”"\n]*[”"]/g) || []).join(' ').match(WORD)?.length || 0;

  return {
    words: wc, sentences: sentences.length, avg: Math.round(avg * 10) / 10,
    variety: avg ? Math.round((sd / avg) * 100) : 0,
    grade: sentences.length && wc ? Math.max(0, Math.round((0.39 * avg + 11.8 * (syl / wc) - 15.59) * 10) / 10) : 0,
    dialogue: wc ? Math.round(dialogue / wc * 100) : 0,
    per1000: wc ? Math.round(marks.length / wc * 1000) : 0,
    lineSyllables: form === 'poetry' ? text.split('\n').map(l => (l.match(WORD) || []).reduce((a, w) => a + syllables(w), 0)) : null,
    counts, marks: marks.sort((a, b) => a.start - b.start || b.end - a.end)
  };
}
