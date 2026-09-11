// Populates the database with a handful of demo users and ~20 sample
// posts (with randomized likes/comments) so the feed looks realistic
// right away. Run with: npm run seed
//
// Requires a real MONGO_URI in .env (local Mongo or Atlas) - seeding the
// zero-setup in-memory database is pointless since it resets on restart.
require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Post = require('./models/Post');

const DEMO_USERS = [
  { username: 'ananya', email: 'ananya@example.com' },
  { username: 'rahul_dev', email: 'rahul@example.com' },
  { username: 'meera_k', email: 'meera@example.com' },
  { username: 'vikram_s', email: 'vikram@example.com' },
  { username: 'priya_writes', email: 'priya@example.com' },
];

const SAMPLE_TEXTS = [
  'Just finished my morning run 🏃 feeling great today!',
  'Anyone else obsessed with this new coffee shop downtown? ☕',
  'Working on a new side project this weekend, excited to share soon.',
  'Beautiful sunset from my balcony tonight 🌅',
  'Finally read that book everyone recommended - worth it.',
  'Team dinner tonight, can\'t wait to catch up with everyone!',
  'Rainy days are perfect for staying in and coding.',
  'Tried a new recipe today, turned out better than expected.',
  'Big presentation tomorrow, wish me luck 🤞',
  'Weekend hike planned - any trail suggestions?',
  'Just hit a new personal best at the gym 💪',
  'Rewatching my favorite show for the third time, no regrets.',
  'Started learning guitar again after years off.',
  'Coffee first, questions later ☕',
  'Excited to announce I\'m starting a new role next month!',
  'Does anyone have good podcast recommendations for long drives?',
  'Spent the afternoon in the garden, therapeutic as always.',
  'Late night debugging session... send snacks.',
  'Family game night was a blast yesterday 🎲',
  'Planning a trip for next month, need destination ideas!',
];

const SAMPLE_COMMENTS = [
  'Love this!',
  'So true 😄',
  'Congrats!',
  'Same here!',
  'Nice one 👏',
  'Haha relatable',
  'Following for updates!',
  'This made my day.',
];

function randomFrom(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function randomSubset(arr, max) {
  const count = Math.floor(Math.random() * (max + 1));
  const shuffled = [...arr].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, count);
}

async function seed() {
  if (!process.env.MONGO_URI) {
    console.error('MONGO_URI is not set in server/.env - set it to a real MongoDB connection string before seeding.');
    process.exit(1);
  }

  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to MongoDB for seeding...');

  // Create demo users if they don't already exist (safe to re-run).
  const users = [];
  for (const u of DEMO_USERS) {
    let user = await User.findOne({ email: u.email });
    if (!user) {
      const passwordHash = await bcrypt.hash('password123', 10);
      user = await User.create({ ...u, password: passwordHash });
      console.log(`Created demo user: ${u.username}`);
    }
    users.push(user);
  }

  // Create 20 sample posts spread across the demo users, with random
  // likes (from other demo usernames) and a few comments each.
  const usernames = users.map((u) => u.username);
  const postsToCreate = SAMPLE_TEXTS.map((text, i) => {
    const author = users[i % users.length];
    const otherUsernames = usernames.filter((u) => u !== author.username);
    const likes = randomSubset(otherUsernames, otherUsernames.length);
    const comments = randomSubset(otherUsernames, 3).map((username) => ({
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
      // Stagger creation times so "recent" sort looks realistic.
      createdAt: new Date(Date.now() - i * 1000 * 60 * 37),
    };
  });

  await Post.insertMany(postsToCreate);
  console.log(`Seeded ${postsToCreate.length} demo posts.`);
  console.log('Demo login: any of the emails above with password "password123".');

  await mongoose.disconnect();
  process.exit(0);
}

seed().catch((err) => {
  console.error('Seeding failed:', err);
  process.exit(1);
});
