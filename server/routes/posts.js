const express = require('express');
const Post = require('../models/Post');
const requireAuth = require('../middleware/auth');

const router = express.Router();

// GET /api/posts?page=1&limit=10&sort=recent|likes|comments
// Public feed with page-based pagination. "recent" uses a plain indexed
// find() (fast, default). "likes"/"comments" sort by array size via a
// lean aggregation pipeline so sorting still happens in MongoDB, not in JS.
router.get('/', async (req, res) => {
  try {
    const page = Math.max(parseInt(req.query.page) || 1, 1);
    const limit = Math.min(parseInt(req.query.limit) || 10, 50);
    const skip = (page - 1) * limit;
    const sort = ['likes', 'comments'].includes(req.query.sort) ? req.query.sort : 'recent';

    const total = await Post.countDocuments();
    let posts;

    if (sort === 'recent') {
      posts = await Post.find().sort({ createdAt: -1 }).skip(skip).limit(limit).lean();
    } else {
      const sortField = sort === 'likes' ? 'likesCount' : 'commentsCount';
      posts = await Post.aggregate([
        { $addFields: { likesCount: { $size: '$likes' }, commentsCount: { $size: '$comments' } } },
        { $sort: { [sortField]: -1, createdAt: -1 } },
        { $skip: skip },
        { $limit: limit },
      ]);
    }

    res.json({
      posts,
      page,
      totalPages: Math.ceil(total / limit),
      hasMore: skip + posts.length < total,
    });
  } catch (err) {
    res.status(500).json({ message: 'Could not load feed.', error: err.message });
  }
});

// GET /api/posts/mine  (auth required)
// Returns all posts by the logged-in user, newest first - powers the
// "Our Posts" profile page.
router.get('/mine', requireAuth, async (req, res) => {
  try {
    const posts = await Post.find({ author: req.user.id }).sort({ createdAt: -1 }).lean();
    res.json({ posts });
  } catch (err) {
    res.status(500).json({ message: 'Could not load your posts.', error: err.message });
  }
});

// POST /api/posts  (auth required)
// Body: { text?, imageUrl? } - at least one of the two must be present.
router.post('/', requireAuth, async (req, res) => {
  try {
    const { text, imageUrl } = req.body;
    if (!text?.trim() && !imageUrl?.trim()) {
      return res.status(400).json({ message: 'Post needs text, an image, or both.' });
    }

    const post = await Post.create({
      author: req.user.id,
      authorUsername: req.user.username,
      text: text?.trim() || '',
      imageUrl: imageUrl?.trim() || '',
    });

    res.status(201).json(post);
  } catch (err) {
    res.status(500).json({ message: 'Could not create post.', error: err.message });
  }
});

// POST /api/posts/:id/like  (auth required)
// Toggles the current user's like on a post and returns the updated post.
router.post('/:id/like', requireAuth, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: 'Post not found.' });

    const username = req.user.username;
    const alreadyLiked = post.likes.includes(username);

    if (alreadyLiked) {
      post.likes = post.likes.filter((u) => u !== username);
    } else {
      post.likes.push(username);
    }

    await post.save();
    res.json(post);
  } catch (err) {
    res.status(500).json({ message: 'Could not update like.', error: err.message });
  }
});

// POST /api/posts/:id/comment  (auth required)
// Body: { text }
router.post('/:id/comment', requireAuth, async (req, res) => {
  try {
    const { text } = req.body;
    if (!text?.trim()) {
      return res.status(400).json({ message: 'Comment text is required.' });
    }

    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: 'Post not found.' });

    post.comments.push({ username: req.user.username, text: text.trim() });
    await post.save();

    res.status(201).json(post);
  } catch (err) {
    res.status(500).json({ message: 'Could not add comment.', error: err.message });
  }
});

module.exports = router;
