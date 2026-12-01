
require('dotenv').config();

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const User = require('./models/User');
const Post = require('./models/Post');

// ==========================================
// 1. DEMO USERS
// ==========================================

const DEMO_USERS = [
  { username: 'ananya', email: 'ananya@example.com' },
  { username: 'rahul_dev', email: 'rahul@example.com' },
  { username: 'meera_k', email: 'meera@example.com' },
  { username: 'vikram_s', email: 'vikram@example.com' },
  { username: 'priya_writes', email: 'priya@example.com' },
];

// ==========================================
// 2. 50 UNIQUE SAMPLE POSTS
// ==========================================

const SAMPLE_TEXTS = [
  // Lifestyle
  'Just finished my morning run 🏃 feeling great today!',
  'Anyone else obsessed with this new coffee shop downtown? ☕',
  'Working on a new side project this weekend, excited to share soon.',
  'Beautiful sunset from my balcony tonight 🌅',
  'Finally read that book everyone recommended - worth it.',
  'Team dinner tonight, cannot wait to catch up with everyone!',
  'Rainy days are perfect for staying in and coding.',
  'Tried a new recipe today, turned out better than expected.',
  'Big presentation tomorrow, wish me luck 🤞',
  'Weekend hike planned - any trail suggestions?',

  // Fitness and travel
  'Just hit a new personal best at the gym 💪',
  'Rewatching my favorite show for the third time, no regrets.',
  'Started learning guitar again after years off.',
  'Coffee first, questions later ☕',
  'Excited to announce I am starting a new role next month!',
  'Does anyone have good podcast recommendations for long drives?',
  'Spent the afternoon in the garden, therapeutic as always.',
  'Late night debugging session... send snacks.',
  'Family game night was a blast yesterday 🎲',
  'Planning a trip for next month, need destination ideas!',

  // Technology and learning
  'Finally completed my React project. Learned so much along the way!',
  'Exploring a new JavaScript framework today. What are you learning?',
  'Small progress every day leads to big results.',
  'Built my first API integration today. Feeling accomplished!',
  'Debugging is just detective work with extra coffee ☕',
  'Started learning about cloud computing. Any beginner tips?',
  'My latest UI design experiment turned out beautifully.',
  'Working on improving my problem-solving skills every day.',
  'Just discovered how powerful Git branches can be!',
  'Nothing beats the feeling when your code finally works.',

  // Everyday moments
  'Sunday mornings and homemade breakfast ❤️',
  'A little kindness can make someone’s entire day.',
  'Captured this beautiful moment during my evening walk.',
  'Taking a break from screens and enjoying nature.',
  'Today reminded me to appreciate the little things.',
  'New playlist, fresh mood, better productivity 🎧',
  'Finally organized my workspace. Feels so much better!',
  'Celebrating small wins because they matter.',
  'Some days you just need good music and a long walk.',
  'Grateful for the people who make life meaningful.',

  // Community and creativity
  'What is everyone building this week? Share your projects!',
  'Looking for recommendations for a good weekend movie.',
  'Sharing a little creative project I worked on recently.',
  'Trying to be more consistent with my daily goals.',
  'What is one skill you want to master this year?',
  'Had an amazing conversation with an inspiring person today.',
  'Learning something new is always worth the effort.',
  'A fresh start does not need to wait for Monday.',
  'Dream big, start small, and keep showing up.',
  'Ending the day with gratitude and a positive mindset ✨',
];

// ==========================================
// 3. SAMPLE COMMENTS
// ==========================================

const SAMPLE_COMMENTS = [
  'Love this!',
  'So true 😄',
  'Congratulations!',
  'Same here!',
  'Nice one 👏',
  'Haha relatable',
  'Following for updates!',
  'This made my day.',
  'Absolutely amazing!',
  'Keep going! 🔥',
  'Thanks for sharing!',
  'Could not agree more!',
  'That looks wonderful!',
  'Great work!',
];

// ==========================================
// 4. RANDOM HELPERS
// ==========================================

function randomFrom(array) {
  return array[Math.floor(Math.random() * array.length)];
}

function randomSubset(array, max) {
  const shuffled = [...array];

  // Fisher-Yates shuffle
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }

  const count = Math.floor(Math.random() * (max + 1));

  return shuffled.slice(0, count);
}

// ==========================================
// 5. MAIN SEED FUNCTION
// ==========================================

async function seed() {
  if (!process.env.MONGO_URI) {
    throw new Error(
      'MONGO_URI is missing. Configure it in server/.env'
    );
  }

  try {
    await mongoose.connect(process.env.MONGO_URI);

    console.log('Connected to MongoDB successfully.');

    // --------------------------------------
    // Create demo users if they don't exist
    // --------------------------------------

    const users = [];

    const passwordHash = await bcrypt.hash('password123', 10);

    for (const demoUser of DEMO_USERS) {
      let user = await User.findOne({
        email: demoUser.email,
      });

      if (!user) {
        user = await User.create({
          ...demoUser,
          password: passwordHash,
        });

        console.log(`Created user: ${demoUser.username}`);
      } else {
        console.log(`User already exists: ${demoUser.username}`);
      }

      users.push(user);
    }

    // --------------------------------------
    // Generate 50 demo posts
    // --------------------------------------

    const usernames = users.map(user => user.username);

    const postsToCreate = SAMPLE_TEXTS.map((text, index) => {
      const author = users[index % users.length];

      const otherUsers = usernames.filter(
        username => username !== author.username
      );

      const likes = randomSubset(otherUsers, otherUsers.length);

      const comments = randomSubset(otherUsers, 3).map(username => ({
        username,
        text: randomFrom(SAMPLE_COMMENTS),
      }));

      return {
        author: author._id,
        authorUsername: author.username,
        text,
        imageUrl: '',
        likes,
        comments,
        createdAt: new Date(
          Date.now() - index * 1000 * 60 * 37
        ),
      };
    });

    // --------------------------------------
    // Prevent duplicate demo posts
    // --------------------------------------

    const existingPosts = await Post.find({
      authorUsername: { $in: usernames },
      text: { $in: SAMPLE_TEXTS },
    })
      .select('authorUsername text')
      .lean();

    const existingKeys = new Set(
      existingPosts.map(post =>
        `${post.authorUsername}::${post.text}`
      )
    );

    const newPosts = postsToCreate.filter(post => {
      const key = `${post.authorUsername}::${post.text}`;

      return !existingKeys.has(key);
    });

    // --------------------------------------
    // Insert only missing posts
    // --------------------------------------

    if (newPosts.length > 0) {
      await Post.insertMany(newPosts);
    }

    console.log('--------------------------------');
    console.log('SOCIAL FEED SEED COMPLETED');
    console.log('--------------------------------');
    console.log(`Demo users: ${users.length}`);
    console.log(`Total demo posts configured: ${SAMPLE_TEXTS.length}`);
    console.log(`New posts inserted: ${newPosts.length}`);
    console.log(`Already existing posts: ${existingPosts.length}`);
    console.log('--------------------------------');
    console.log('Demo login credentials:');
    console.log('Password: password123');

    DEMO_USERS.forEach(user => {
      console.log(`${user.email}`);
    });

    console.log('--------------------------------');

  } finally {
    await mongoose.disconnect();
    console.log('MongoDB connection closed.');
  }
}

// ==========================================
// 6. RUN SEED
// ==========================================

seed().catch(error => {
  console.error('SEED ERROR:', error);
  process.exitCode = 1;
});
