import { L } from './_kit.js';
export default {
  id: 'poetry', form: 'poetry', title: 'Poetry', level: 'Core',
  blurb: 'Image, line, sound, form and the turn.',
  outcome: 'You finish with a small portfolio of revised poems ready to submit.',
  lessons: [
    L('poe1', 'The thing itself', 12, [
      'Abstractions such as love, grief and freedom are labels for experiences. A poem tries to deliver the experience, so it works mostly through things that can be sensed.',
      'Choose the unexpected true detail over the expected one. Grief is not rain at a graveside; it might be finding their handwriting on a freezer bag.',
      'One precise image usually outweighs three decorative ones. If an image could appear in anyone’s poem, keep looking.'
    ], ['Label, then thing', 'Label: I miss my grandfather so deeply.\nThing: His reading glasses\nstill folded in the seed catalogue\nat tomatoes.'],
    ['Write about an absence without using any of: love, loss, miss, sad, heart, soul, memory.', 50, ['None of the banned words appear', 'At least three concrete objects', 'One detail that surprised me', 'The feeling arrives anyway']],
    [['What does a concrete image do?', 'Delivers experience instead of naming it', 'Makes the poem rhyme', 'Shortens the lines', 'The reader feels what they can sense.'],
     ['Which is the stronger detail?', 'A voicemail she replays for the cough', 'Tears falling like rain', 'A broken heart', 'Specific and unexpected beats stock.']]),
    L('poe2', 'The line is your instrument', 12, [
      'A line break is a tiny pause and a tiny question: what comes next? Break where you want attention to fall, which is usually on the last word before the break and the first word after.',
      'Enjambment runs the sentence over the line and creates speed or surprise. End-stopping closes the thought and creates weight.',
      'Avoid ending many lines on “the”, “of” or “and” unless the stumble is the point. End on words that can bear a moment of silence.'
    ], ['The same words, two breaks', 'She said she was leaving\nthe light on.\n\nShe said\nshe was leaving.\nThe light on.'],
    ['Write a short poem, then re-lineate it two other ways. Keep every word.', 60, ['Three versions with identical words', 'At least one enjambment that changes meaning', 'Most line endings are strong words', 'I chose one and know why']],
    [['What is enjambment?', 'A sentence running past the line break', 'A rhyme at the end of a line', 'A stanza of two lines', 'It pulls the reader forward.'],
     ['Where does attention naturally fall?', 'On words at line ends and beginnings', 'In the middle of long lines', 'On punctuation only', 'Breaks frame those positions.']]),
    L('poe3', 'Sound without sing-song', 15, [
      'Poems are heard even when read silently. Assonance (repeated vowels), consonance (repeated consonants) and rhythm shape feeling beneath meaning.',
      'Hard stops (k, t, p) can clip and quicken; long vowels and liquids (o, l, m) can slow and soften. Let sound agree with sense, or disagree on purpose.',
      'If you rhyme, never bend grammar to reach the rhyme word. Slant rhyme (room/home) gives echo without announcing itself.'
    ], ['Sound doing work', 'Quick: The latch clicked, the cat quit the step.\nSlow: All morning the low river rolled home.'],
    ['Write two four-line passages about water: one that rushes, one that barely moves. Use sound, not adverbs.', 40, ['The two passages sound different read aloud', 'No “quickly” or “slowly”', 'At least one slant rhyme', 'No inverted grammar']],
    [['Assonance is the repetition of…', 'Vowel sounds', 'Whole lines', 'Opening words', 'Consonance is the consonant counterpart.'],
     ['A slant rhyme is…', 'A near rhyme such as room and home', 'A rhyme in the middle of a line', 'An identical word', 'It echoes quietly.']]),
    L('poe4', 'Form as pressure', 20, [
      'A fixed form is a constraint that forces discoveries you would not make by following your first thought. Try the haiku’s compression, the sonnet’s argument, the villanelle’s return.',
      'A sonnet is 14 lines with a turn, traditionally around line nine. A villanelle repeats two refrains across 19 lines. A pantoum recycles lines so each returns with a new meaning.',
      'Free verse is not formless. It sets its own rules, and good free verse keeps them or breaks them knowingly.'
    ], ['Self-made form', 'Rule: every line has exactly five words, and each stanza ends on a household object.'],
    ['Write a pantoum or sonnet, or invent a form with two strict rules and write it. State the rules at the top.', 90, ['The rules are written down', 'Every rule is kept', 'The constraint pushed me somewhere new', 'There is a turn']],
    [['Where does a sonnet’s turn traditionally fall?', 'Around line nine', 'In the first line', 'After the poem ends', 'The volta shifts the argument.'],
     ['Why use a constraint?', 'It forces past the first idea', 'It guarantees quality', 'It removes revision', 'Pressure produces invention.']]),
    L('poe5', 'The turn and the ending', 15, [
      'Most memorable poems move: from observation to realisation, from one tense to another, from the object to the speaker. That movement is the turn.',
      'Endings that explain the poem shut it. Try ending on an image, an action or a plain statement that reframes everything above it.',
      'A useful test: cut your last two lines. The poem often ends there already.'
    ], ['Image ending', 'We argued about the fence until dark,\nwhose post, whose rot, whose turn.\nThen your porch light came on for me\nso I could see to the gate.'],
    ['Write a poem that begins with a chore and ends somewhere the chore did not promise.', 80, ['There is an identifiable turn', 'The last line does not explain', 'I tried cutting the last two lines', 'The chore stays concrete']],
    [['A turn is…', 'A shift in direction or understanding', 'A line break', 'A repeated refrain', 'It gives the poem motion.'],
     ['A common weakness in endings is…', 'Explaining the poem', 'Ending on an object', 'Using plain words', 'Trust the reader.']]),
    L('poe6', 'Capstone: a submission packet', 35, [
      'Magazines usually ask for three to five poems. Choose poems that show range but could plausibly come from one mind. Lead with your strongest.',
      'Revise each: strike one abstraction, one unneeded adjective, and anything explaining what an image already did.',
      'Then use the Publishing desk to write a short cover note and track where you send them. Rejection is the normal weather; keep several packets out.'
    ], ['A clean cover note', 'Dear Editors, please consider these three poems. They are simultaneous submissions, and I will withdraw promptly if accepted elsewhere. Thank you for reading.'],
    ['Assemble three revised poems, each with a title.', 150, ['Three complete poems', 'Strongest poem first', 'Each lost at least one line or word in revision', 'Read aloud', 'I have a market in mind and read some of what they publish']],
    [['How many poems do magazines commonly request?', 'Three to five', 'Exactly one', 'Fifty', 'Always check the guidelines.'],
     ['Simultaneous submissions should be…', 'Disclosed and withdrawn promptly on acceptance', 'Hidden', 'Never made', 'Follow each market’s policy.']])
  ]
};
