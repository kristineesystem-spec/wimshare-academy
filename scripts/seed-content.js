const { initializeDatabase } = require('../lib/db/init');
const { getCourses, createModule, createLesson } = require('../lib/db/queries');

async function seedContent() {
  await initializeDatabase();
  const courses = await getCourses();
  const webDevCourse = courses.find((c) => c.title === 'Introduction to Web Development');

  if (!webDevCourse) {
    console.log('Web Development course not found - run seed-courses.js first');
    process.exit(1);
  }

  const module1 = await createModule(webDevCourse.id, 'Getting Started', 'The basics of the web', 1);
  await createLesson(module1, {
    title: 'What is HTML?',
    content: 'HTML (HyperText Markup Language) is the standard markup language for documents displayed in a web browser. It describes the structure of a web page using elements like headings, paragraphs, and links.',
    orderIndex: 1,
  });
  await createLesson(module1, {
    title: 'Styling with CSS',
    content: 'CSS (Cascading Style Sheets) controls the visual presentation of HTML: colors, layout, spacing, and typography.',
    orderIndex: 2,
  });

  const module2 = await createModule(webDevCourse.id, 'JavaScript Basics', 'Adding interactivity', 2);
  await createLesson(module2, {
    title: 'Variables and Functions',
    content: 'JavaScript lets you store data in variables and group logic into reusable functions.',
    orderIndex: 1,
  });
  await createLesson(module2, {
    title: 'DOM Manipulation',
    content: 'The Document Object Model (DOM) lets JavaScript read and update the content of a web page in response to user actions.',
    orderIndex: 2,
  });

  console.log(`Seeded 2 modules and 4 lessons for "${webDevCourse.title}" (course ID ${webDevCourse.id})`);
  process.exit(0);
}

seedContent().catch((err) => {
  console.error(err);
  process.exit(1);
});
