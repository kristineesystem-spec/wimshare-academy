const { initializeDatabase, getDb } = require('../lib/db/init');
const { createCourse } = require('../lib/db/queries');

const sampleCourses = [
  {
    title: 'Introduction to Web Development',
    description: 'Learn the fundamentals of HTML, CSS, and JavaScript to build modern websites.',
    thumbnail: null,
    category: 'Web Development',
    level: 'Beginner',
    duration: 40,
    instructor: 'Expert Instructor',
  },
  {
    title: 'React Fundamentals',
    description: 'Master React and build interactive user interfaces with modern JavaScript.',
    thumbnail: null,
    category: 'Web Development',
    level: 'Intermediate',
    duration: 50,
    instructor: 'Expert Instructor',
  },
  {
    title: 'Digital Marketing Essentials',
    description: 'Learn digital marketing strategies, SEO, and social media marketing.',
    thumbnail: null,
    category: 'Marketing',
    level: 'Beginner',
    duration: 30,
    instructor: 'Expert Instructor',
  },
  {
    title: 'Data Science with Python',
    description: 'Learn Python programming and data analysis techniques for data science.',
    thumbnail: null,
    category: 'Data Science',
    level: 'Intermediate',
    duration: 60,
    instructor: 'Expert Instructor',
  },
  {
    title: 'UI/UX Design Principles',
    description: 'Learn design principles and create beautiful user experiences.',
    thumbnail: null,
    category: 'Design',
    level: 'Beginner',
    duration: 35,
    instructor: 'Expert Instructor',
  },
];

async function seedCourses() {
  try {
    await initializeDatabase();
    console.log('Database initialized');

    for (const course of sampleCourses) {
      const courseId = await createCourse(course);
      console.log(`Created course: ${course.title} (ID: ${courseId})`);
    }

    console.log('Sample courses seeded successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding courses:', error);
    process.exit(1);
  }
}

seedCourses();
