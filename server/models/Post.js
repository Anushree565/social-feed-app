const mongoose = require('mongoose');

// Comments are stored as sub-documents inside the post itself,
// so we only ever need two top-level collections: users + posts.
const CommentSchema = new mongoose.Schema(
  {
    username: { type: String, required: true },
    text: { type: String, required: true, trim: true, maxlength: 500 },
  },
  { timestamps: true, _id: true }
);

// The second (and last) required collection: "posts"
const PostSchema = new mongoose.Schema(
  {
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    authorUsername: { type: String, required: true }, // denormalized for fast feed reads
    text: { type: String, trim: true, maxlength: 2000, default: '' },
    imageUrl: { type: String, default: '' },
    // Array of usernames who liked the post - doubles as the "did I like this" check
    likes: { type: [String], default: [] },
    comments: { type: [CommentSchema], default: [] },
  },
  { timestamps: true }
);

// Enforce at model level: a post needs text OR an image, not neither.
PostSchema.pre('validate', function (next) {
  if (!this.text?.trim() && !this.imageUrl?.trim()) {
    return next(new Error('A post needs text, an image, or both.'));
  }
  next();
});

module.exports = mongoose.model('Post', PostSchema);
