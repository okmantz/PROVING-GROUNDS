import fiction from './courses/fiction.js';
import screen from './courses/screen.js';
import poetry from './courses/poetry.js';
import nonfiction from './courses/nonfiction.js';
import copy from './courses/copy.js';
import stage from './courses/stage.js';
import revision from './courses/revision.js';
import business from './courses/business.js';
import { PROMPTS, DRILLS } from './practice.js';
import { DIRECTORY, CATEGORIES, PATHS } from './directory.js';
import { GENERATORS } from './generators.js';
import { analyze } from './analysis.js';

export default {
  id: 'writing', name: 'Writing', enabled: true,
  forms: [
    { id: 'fiction', name: 'Fiction' }, { id: 'screenplay', name: 'Screenplay' }, { id: 'poetry', name: 'Poetry' },
    { id: 'essay', name: 'Essay or memoir' }, { id: 'play', name: 'Stage play' }, { id: 'copy', name: 'Copy or freelance' }
  ],
  courses: [fiction, screen, poetry, nonfiction, copy, stage, revision, business],
  prompts: PROMPTS, drills: DRILLS,
  directory: DIRECTORY, categories: CATEGORIES, paths: PATHS,
  generators: GENERATORS, analyze
};
