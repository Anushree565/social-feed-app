require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');

const authRoutes = require('./routes/auth');
const postRoutes = require('./routes/posts');

const app = express();

app.use(cors());
app.use(express.json({ limit: '5mb' })); // higher limit so base64 images fit

app.use('/api/auth', authRoutes);
app.use('/api/posts', postRoutes);

app.get('/api/health', (req, res) => res.json({ ok: true }));

const PORT = process.env.PORT || 5000;

// Decide which MongoDB to connect to:
// - If MONGO_URI is set in .env, use that (local Mongo or Atlas).
// - If it's missing, spin up a temporary in-memory MongoDB automatically.
//   Zero setup, but data resets every time the server restarts - handy for
//   quickly trying the app without installing or signing up for anything.
async function getMongoUri() {
  if (process.env.MONGO_URI) {
    return { uri: process.env.MONGO_URI, isMemory: false };
  }

  console.log('No MONGO_URI found - starting a temporary in-memory MongoDB instead...');
  const { MongoMemoryServer } = require('mongodb-memory-server');
  const mem = await MongoMemoryServer.create();
  return { uri: mem.getUri(), isMemory: true };
}

(async () => {
  try {
    const { uri, isMemory } = await getMongoUri();
    await mongoose.connect(uri);

    if (isMemory) {
      console.log('Connected to an in-memory MongoDB (data will NOT persist between restarts).');
      console.log('To use a real database instead, set MONGO_URI in server/.env.');
    } else {
      console.log('Connected to MongoDB');
    }

    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  } catch (err) {
    console.error('MongoDB connection error:', err.message);
    process.exit(1);
  }
})();
