import { L } from './_kit.js';
export default {
  id: 'revision', form: 'any', title: 'Revision and self-editing', level: 'Essential',
  blurb: 'The skill that separates drafts from published work.',
  outcome: 'You finish with a repeatable revision system and a transformed draft.',
  lessons: [
    L('rev1', 'Big to small', 12, [
      'Edit in order of size: concept, structure, scene or section, paragraph, sentence, proofreading. Fixing commas in a chapter you will delete is wasted care.',
      'Let the draft rest if you can, even a day. Distance turns you from author into reader.',
      'Make a reverse outline: one line per scene or paragraph saying what it does. Gaps and repeats jump out.'
    ], ['Reverse outline', '1. Meets landlord (sets deadline)\n2. Calls sister (sets deadline again)  ← repeat\n3. ???  ← does nothing'],
    ['Reverse-outline a piece you wrote, then note three structural fixes.', 120, ['One line per unit', 'I marked repeats or dead units', 'Three structural changes listed', 'No line editing yet']],
    [['What should be edited first?', 'Structure and concept', 'Commas', 'The font', 'Large changes erase small ones.'],
     ['A reverse outline records…', 'What each unit actually does', 'What you hoped to write', 'Only chapter titles', 'It shows the real shape.']]),
    L('rev2', 'Cut the padding', 12, [
      'Common padding: began to, started to, in order to, the fact that, there was, very, really, just, suddenly.',
      'Choose a stronger verb over a weak verb plus adverb. “Walked heavily” may be “trudged”, or plain “walked” if the context already tells us.',
      'Cutting ten percent almost always improves a draft. It forces you to find what is doing nothing.'
    ], ['Tightening', 'Before (19 words): There was a man who was standing in the doorway and he was just looking at me very intently.\nAfter (6 words): A man in the doorway stared.'],
    ['Take 200+ words of your own writing and cut at least 15%. Paste the new version.', 150, ['At least 15% shorter than the original', 'No meaning I needed was lost', 'Removed hedges and “began to”', 'Replaced at least two verb-adverb pairs']],
    [['Which is padding?', '“in order to” where “to” works', 'A specific noun', 'A strong verb', 'Same meaning, fewer words.'],
     ['An adverb is a problem when…', 'It props up a weak or redundant verb', 'It is ever used', 'It ends in -ly', 'Judge function, not suffix.']]),
    L('rev3', 'Rhythm and variety', 12, [
      'Sentences of the same length and shape lull the reader. Vary them. Short ones land punches.',
      'Watch openings: five sentences starting “I” or “She” in a row sound like a list.',
      'The end of a sentence is its position of power. Put the important word there.'
    ], ['End weight', 'Weak: A letter was on the table when I got home.\nStrong: When I got home, on the table: a letter.'],
    ['Rewrite a paragraph so no two consecutive sentences open the same way and lengths clearly vary.', 120, ['At least one sentence under six words', 'At least one over twenty', 'Openings vary', 'Key words land at ends']],
    [['The strongest position in a sentence is usually…', 'The end', 'The middle', 'Inside brackets', 'Readers rest on it.'],
     ['Monotonous rhythm comes from…', 'Repeated length and shape', 'Using commas', 'Short words', 'Variety keeps attention.']]),
    L('rev4', 'Clarity', 12, [
      'Name the actor and the action. “A decision was made to delay” hides who decided.',
      'Passive voice is fine when the actor is unknown or unimportant. Use it on purpose.',
      'Check every “this”, “it” and “they”. If a reader could attach it to two things, name the thing.'
    ], ['Actor and action', 'Murky: Implementation of the changes was carried out.\nClear: The night crew made the changes.'],
    ['Find or write a foggy passage and make every sentence name who does what.', 120, ['Actors are named', 'Passive used only on purpose', 'No ambiguous pronouns', 'Nominalisations turned back into verbs']],
    [['“The report was submitted” hides…', 'Who submitted it', 'That a report exists', 'The tense', 'Passive can drop the actor.'],
     ['Passive voice is…', 'Useful when chosen deliberately', 'Always wrong', 'Required in fiction', 'It is a tool.']]),
    L('rev5', 'Using feedback', 12, [
      'Readers are usually right that something is wrong and often wrong about the fix. Treat reactions as symptoms.',
      'Look for patterns. One person’s taste is an opinion; three people stumbling on page four is a fact.',
      'Ask for the feedback you need: “Where did you skim?” gets more than “thoughts?”'
    ], ['Symptom to cause', 'Note: “I didn’t like her.” Possible cause: her want is not visible until page six.'],
    ['List three pieces of feedback you have had (or imagine them) and diagnose a likely cause for each.', 120, ['Each note is separated from its suggested fix', 'A plausible root cause for each', 'I chose what to act on', 'A better question for next time']],
    [['Feedback is most reliable about…', 'Where a reader struggled', 'Exactly how to fix it', 'Your talent', 'Symptoms are data.'],
     ['When should you act firmly on a note?', 'When it recurs across readers', 'Whenever anyone says anything', 'Never', 'Patterns matter.']]),
    L('rev6', 'Capstone: proof and package', 30, [
      'Proofread last, in a changed format: larger type, a printout or read aloud.',
      'Keep a style sheet for names, spellings and capitalisation.',
      'Standard manuscript format is boring on purpose: readable serif, double spacing, page numbers. The studio’s print option does this.'
    ], ['Style sheet', 'Mara (not Marah) · okay (not OK) · the Depot (capital D)'],
    ['Revise a complete piece through all passes and paste the final version.', 500, ['Structural pass done', 'Line pass done', 'Proofread aloud', 'Style sheet checked', 'Saved a version before and after']],
    [['Proofreading should happen…', 'Last', 'First', 'Instead of editing', 'Changes introduce new typos.'],
     ['Changing the format when proofing…', 'Helps you see errors afresh', 'Hides errors', 'Is only for poets', 'Novelty breaks autopilot.']])
  ]
};
