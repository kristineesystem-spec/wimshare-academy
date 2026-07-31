const { initializeDatabase } = require('../lib/db/init');
const { getCourses, createAssignment } = require('../lib/db/queries');

async function seedAssignments() {
  await initializeDatabase();
  const courses = await getCourses();
  const webDevCourse = courses.find((c) => c.title === 'Introduction to Web Development');

  if (webDevCourse) {
    await createAssignment({
      courseId: webDevCourse.id,
      title: 'Build a Simple Landing Page',
      description: 'Create a one-page HTML/CSS landing page for a fictional product. Submit your code or a link.',
      isMockClient: false,
      dueDate: null,
    });
  }

  await createAssignment({
    courseId: null,
    title: 'Create a Social Media Strategy for XYZ Brand',
    description: 'XYZ Brand is launching a new eco-friendly water bottle. Draft a 30-day social media content strategy including platform choice, posting cadence, and 5 sample post ideas.',
    isMockClient: true,
    dueDate: null,
  });

  await createAssignment({
    courseId: null,
    title: 'Audit a Small Business Instagram Page',
    description: 'Pick any small business Instagram page and write a short audit: what\'s working, what\'s not, and 3 concrete recommendations.',
    isMockClient: true,
    dueDate: null,
  });

  console.log('Seeded assignments (1 course assignment + 2 mock client scenarios)');
  process.exit(0);
}

seedAssignments().catch((err) => {
  console.error(err);
  process.exit(1);
});
