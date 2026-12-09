export const PROMPTS = {
  fiction: [
    'A locksmith is called to open a door and recognises the voice on the other side.',
    'Someone returns a library book forty years late and insists on paying the fine in a particular way.',
    'Two coworkers realise they have been covering for the same mistake.',
    'A child is asked to keep a secret that is obviously a surprise party. It is not.',
    'The last bus of the night skips one stop on purpose. Tonight there is someone waiting there.',
    'A woman sells her wedding dress to someone who wants to know whether it is lucky.',
    'A night-shift dispatcher gets a call from a truck that was scrapped last year.',
    'Neighbours who have never spoken must decide what to do about a fallen tree.',
    'A man practises an apology on the wrong person.',
    'The house-sitter finds a list titled “If I do not come back”. The owners are due Tuesday.'
  ],
  screenplay: [
    'EXT. CAR WASH. Two people must finish a breakup before the cycle ends.',
    'A courier must deliver a cake that has the wrong name on it, to a room that already knows.',
    'No dialogue: someone decides not to send a letter, then the mail carrier arrives.',
    'A job interview where the applicant slowly realises the interviewer needs the job more.',
    'Two strangers share one phone charger in an airport with one outlet.'
  ],
  poetry: [
    'Write about a tool someone in your family used, and what their hands did with it.',
    'Describe a colour to someone using only weather and food.',
    'Begin with “What the receipt does not say”.',
    'A poem addressed to the room you slept in at ten.',
    'Twelve lines, each containing something you can hold.'
  ],
  essay: [
    'A rule your household had that you thought everyone had.',
    'The job that taught you something its description never mentioned.',
    'Something you were certain about five years ago.',
    'An object you cannot throw away and have no use for.',
    'The first time you saw an adult in your life not know what to do.'
  ],
  play: [
    'Two people are waiting for a third to come out of surgery. One of them should not be there.',
    'A retirement toast goes honest.',
    'Siblings divide a house using sticky notes.',
    'A stuck lift, a birthday cake, and an old grudge.'
  ],
  copy: [
    'Sell an umbrella to someone who says they like rain.',
    'Write the confirmation email a nervous first-time customer needs.',
    'Explain a boring service (gutter cleaning, payroll) so someone feels relief.',
    'Rewrite a “Terms updated” notice so a person would actually read it.'
  ]
};

// Short skill drills. Word count is a floor, minutes a suggestion.
export const DRILLS = [
  { id: 'd-verbs', name: 'Verb swap', min: 5, words: 60, task: 'Write a short action passage with no adverbs and no “was”. Let the verbs carry it.', skill: 'Line' },
  { id: 'd-senses', name: 'Fourth sense', min: 5, words: 70, task: 'Describe a place without anything visual.', skill: 'Image' },
  { id: 'd-short', name: 'One-syllable run', min: 5, words: 60, task: 'Write a passage using only one-syllable words. Notice what the limit does to the rhythm.', skill: 'Rhythm' },
  { id: 'd-sub', name: 'Say nothing', min: 8, words: 90, task: 'Two people discuss groceries. One of them has found the other’s resignation letter.', skill: 'Dialogue' },
  { id: 'd-long', name: 'The long sentence', min: 8, words: 80, task: 'Write one grammatical sentence of at least 80 words that stays clear.', skill: 'Syntax' },
  { id: 'd-six', name: 'Six openings', min: 10, words: 90, task: 'Write six first lines for six different stories. Make each one create a question.', skill: 'Hooks' },
  { id: 'd-cut', name: 'Half it', min: 10, words: 60, task: 'Write 120 words, then cut it to 60 without losing the event. Keep only the cut version.', skill: 'Revision' },
  { id: 'd-pov', name: 'Same fight, other side', min: 10, words: 140, task: 'Retell an argument you lost from the other person’s point of view, as fairly as you can.', skill: 'Empathy' },
  { id: 'd-imitate', name: 'Borrow a skeleton', min: 10, words: 80, task: 'Choose a paragraph you admire (from your own shelf). Keep its sentence structures and write entirely new content in your own words.', skill: 'Style' },
  { id: 'd-headline', name: 'Ten angles', min: 8, words: 60, task: 'Write ten titles or headlines for the last thing you wrote.', skill: 'Hooks' }
];
