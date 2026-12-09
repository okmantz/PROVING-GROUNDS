// L(id, title, minutes, teaching paragraphs, [example label, example], [drill, minimum words, self-checks], quiz)
// Quiz rows are [question, correct answer, wrong, wrong, explanation]; options are shuffled on screen.
export const L = (id, title, min, teach, example, drill, quiz) => ({
  id, title, min, teach,
  example: { label: example[0], text: example[1] },
  drill: { task: drill[0], words: drill[1], checks: drill[2] },
  quiz: quiz.map(([q, right, w1, w2, why]) => ({ q, right, wrong: [w1, w2], why }))
});
