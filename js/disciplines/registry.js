// Each art form is a "pack". The app shell, storage, habit tracking, pipeline and
// portfolio are shared; everything craft-specific comes from the pack.
// To add music or visual art: create disciplines/<name>/pack.js with the same
// shape as writing/pack.js and list it here with enabled: true.
import writing from './writing/pack.js';

export const PACKS = [
  writing,
  { id: 'music', name: 'Music', enabled: false },
  { id: 'art', name: 'Visual art', enabled: false }
];
export const pack = () => PACKS.find(p => p.enabled);
export const allCourses = () => pack().courses;
export const findLesson = id => {
  for (const course of allCourses()) {
    const i = course.lessons.findIndex(l => l.id === id);
    if (i >= 0) return { course, lesson: course.lessons[i], index: i };
  }
  return null;
};
