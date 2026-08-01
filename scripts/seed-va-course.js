// Seeds the 3 VA courses, plus full module/lesson content for the Beginner course.
// Requires TURSO_DATABASE_URL and TURSO_AUTH_TOKEN env vars to target production,
// or falls back to the local file DB if unset.
const { initializeDatabase } = require('../lib/db/init');
const { createCourse, createModule, createLesson, getCourses } = require('../lib/db/queries');
const { COURSES, BEGINNER_MODULES } = require('./data/va-beginner-course');

async function seed() {
  await initializeDatabase();

  const existing = await getCourses();
  const existingTitles = new Set(existing.map((c) => c.title));

  const courseIds = {};
  for (const course of COURSES) {
    if (existingTitles.has(course.title)) {
      const found = existing.find((c) => c.title === course.title);
      courseIds[course.title] = found.id;
      console.log(`Skipped (already exists): ${course.title} (ID ${found.id})`);
      continue;
    }
    const id = await createCourse(course);
    courseIds[course.title] = id;
    console.log(`Created course: ${course.title} (ID ${id})`);
  }

  const beginnerCourseId = courseIds['How to Become a Virtual Assistant - Beginner'];

  let moduleCount = 0;
  let lessonCount = 0;

  for (const mod of BEGINNER_MODULES) {
    const moduleId = await createModule(beginnerCourseId, mod.title, mod.description, mod.orderIndex);
    moduleCount++;
    console.log(`  Created module: ${mod.title} (ID ${moduleId})`);

    for (const lesson of mod.lessons) {
      await createLesson(moduleId, {
        title: lesson.title,
        content: lesson.content,
        framework: lesson.framework,
        practicalExample: lesson.practicalExample,
        template: lesson.template,
        videoScript: lesson.videoScript,
        visualDescription: lesson.visualDescription,
        orderIndex: lesson.orderIndex,
      });
      lessonCount++;
      console.log(`    Created lesson: ${lesson.title}`);
    }
  }

  console.log(`\nDone. ${moduleCount} modules, ${lessonCount} lessons created for the Beginner course.`);
  process.exit(0);
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
