import { L } from './_kit.js';
export default {
  id: 'screen', form: 'screenplay', title: 'Screenwriting', level: 'Core',
  blurb: 'Format, visual storytelling, structure and a script people finish reading.',
  outcome: 'You finish with a logline, a beat sheet and a polished short script.',
  lessons: [
    L('scr1', 'Only what can be seen and heard', 15, [
      'A screenplay is a set of instructions for an experience. If the audience cannot see it or hear it, it does not belong in the action lines. “He remembers his father” is invisible. “He winds a dead man’s watch” is shootable.',
      'Write in present tense, in short blocks of no more than about four lines. Each block suggests roughly one shot or one beat. White space is pace.',
      'Standard elements: a scene heading (INT. or EXT., location, time), action, character name, parenthetical when truly needed, dialogue. The studio formats these for you.'
    ], ['Invisible, then shootable', 'INT. MOTEL ROOM - NIGHT\n\nJUNE (40s) lays six pawn tickets on the bedspread in date order.\n\nShe picks up the last one. Does not put it back.'],
    ['Write a one-page scene with no dialogue that shows someone has just lost their job.', 120, ['Starts with a proper scene heading', 'Nothing in the action is unfilmable', 'No action block longer than four lines', 'A stranger could tell what happened']],
    [['Which line belongs in an action block?', 'She deletes his number, then retrieves it.', 'She regrets everything about last summer.', 'She has always been insecure.', 'Only visible behaviour can be shot.'],
     ['Screenplay action is written in…', 'Present tense', 'Past tense', 'Future tense', 'The film is happening now.']]),
    L('scr2', 'The logline is your foundation', 10, [
      'A logline states a protagonist, an inciting problem, a goal and what is at stake, in one or two sentences. If you cannot write it, the script does not yet know what it is.',
      'Describe the character by the trait that makes the problem hard for them: not “a woman” but “a claustrophobic elevator inspector”. Irony between person and problem is what makes a producer keep reading.',
      'Avoid questions and vague stakes. “Will she find herself?” sells nothing. Say what happens if she fails.'
    ], ['Working logline', 'When a forgery ring frames her, a rule-bound notary must fake the one signature she swore was impossible to copy before her licence hearing on Monday.'],
    ['Write five loglines for five different films. Then rewrite your favourite three ways.', 120, ['Each names a protagonist with a relevant trait', 'Each has a concrete goal', 'Stakes or a deadline are clear', 'No rhetorical questions']],
    [['What must a logline include?', 'Protagonist, problem, goal, stakes', 'The ending and the twist', 'Every major character', 'It sells the engine of the story.'],
     ['Why use irony in a logline?', 'It shows why this person is the hardest fit for this problem', 'It makes the script a comedy', 'It hides the plot', 'The mismatch generates scenes.']]),
    L('scr3', 'Structure in turning points', 20, [
      'Most features turn on a handful of points: an inciting incident (around page 12), a commitment that ends the first act (around 25), a midpoint that changes what winning means (around 55), a low point (around 75–85), and a climax.',
      'These are not rules to obey page by page. They are places where audiences tend to need something new. If your script sags, check which turn is missing or weak.',
      'Each turn should be caused by the protagonist where possible. Things happening to them is weather; choices they make is story.'
    ], ['Five-point beat sheet', 'Inciting: The notary’s stamp appears on a forged deed.\nAct one ends: She hires the forger she once testified against.\nMidpoint: The victim of the fraud is her own mother.\nLow point: Her forged signature is perfect, and it is used against her.\nClimax: She signs, in public, with a flaw only her mother would spot.'],
    ['Build a five-point beat sheet for your favourite logline from the last lesson.', 150, ['All five turns are present', 'At least three turns result from the protagonist’s choices', 'The midpoint changes the meaning of the goal', 'The climax forces the trait from the logline']],
    [['What should a midpoint do?', 'Change what winning means', 'Resolve the main conflict', 'Introduce the opening image', 'It re-aims the second half.'],
     ['A sagging second act often means…', 'A turning point is missing or weak', 'The dialogue is too short', 'The title is wrong', 'Check the engine before the paint.']]),
    L('scr4', 'Enter late, leave early', 15, [
      'Start each scene at the last possible moment and cut out as soon as its job is done. Arrivals, greetings and goodbyes are usually the first things to lose.',
      'Every scene needs opposition inside it. Two people agreeing is a meeting. Give one of them a clock, a secret or a different goal.',
      'Cut between scenes for contrast. A promise followed by a hard cut to its being broken does more than a speech.'
    ], ['Late entry', 'INT. DENTIST’S CHAIR - DAY\n\nMouth full of instruments, DEV tries to resign.\n\nHis boss, the DENTIST, keeps drilling.\n\nDENTIST\nRinse, and think about it.'],
    ['Write a scene that begins mid-argument and ends before anyone concedes.', 180, ['No greetings or arrivals', 'Each character wants something different', 'There is a physical activity in the scene', 'It ends on an image or a line, not a resolution']],
    [['When should a scene begin?', 'As late as possible', 'When a character wakes up', 'With an introduction', 'Late entry creates momentum.'],
     ['Two characters agreeing for a page usually needs…', 'Opposition', 'More description', 'A parenthetical', 'Conflict powers the scene.']]),
    L('scr5', 'Dialogue for actors', 15, [
      'Lines should be speakable and short. Read them aloud with a timer; a page is roughly a minute of screen time.',
      'Parentheticals are for the cases where a line would be misread without them. Telling actors how to feel on every line reads as distrust.',
      'Give each character a way of arguing. One asks questions, one makes jokes, one states facts. Cover the names and you should still know who is speaking.'
    ], ['Distinct voices', 'ROSA\nWho told you that?\n\nMILO\nA very reliable man on a bus.\n\nROSA\nWhich bus? What time?\n\nMILO\nThe reliable one.'],
    ['Write a two-person exchange where the characters could be identified with their names removed.', 160, ['Each character has a distinct verbal habit', 'No more than one parenthetical', 'No line longer than three sentences', 'I read it aloud']],
    [['Roughly how much screen time is one script page?', 'About one minute', 'About ten seconds', 'About five minutes', 'It is a rule of thumb that holds on average.'],
     ['Parentheticals should be…', 'Rare and only when meaning would be lost', 'On every line', 'Used for camera moves', 'Let actors act.']]),
    L('scr6', 'Capstone: a short script', 45, [
      'A short film is one situation, one turn, minimal locations. Aim for four to eight pages. A producible short can get made, and made work opens doors.',
      'Do a visual pass: replace a line of dialogue with an action wherever you can. Then a cut pass: remove the first and last line of every scene and see what you miss.',
      'Export as Fountain or print to PDF from the studio. Get one read from someone who will tell you where they stopped paying attention.'
    ], ['Producible constraint', 'Two actors. One parked car. One envelope neither will open. Eight minutes before the meter runs out.'],
    ['Write a complete short script with no more than two locations and three speaking roles.', 700, ['A clear turn changes the situation', 'No unfilmable action lines', 'Two or fewer locations', 'I did a visual pass and a cut pass', 'Format is consistent']],
    [['Why keep a short producible?', 'Made work is stronger proof than unmade pages', 'Longer scripts are rejected by software', 'Dialogue is not allowed', 'A finished film opens doors.'],
     ['A visual pass means…', 'Replacing dialogue with action where possible', 'Adding camera angles', 'Changing the font', 'Show it instead of saying it.']])
  ]
};
