import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../api/api';

// Shows a post's comments and a small form to add a new one.
// Calls onCommentAdded with the updated post so the parent (PostCard)
// can update instantly without re-fetching the whole feed.
export default function CommentSection({ post, onCommentAdded }) {
  const { token } = useAuth();
  const [text, setText] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!text.trim()) return;

    try {
      setSubmitting(true);
      const updatedPost = await api.addComment(post._id, text.trim(), token);
      onCommentAdded(updatedPost);
      setText('');
    } catch (err) {
      // Keep it simple: surface via alert since this is a small inline form
      alert(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="comment-section">
      {post.comments.length > 0 && (
        <ul className="comment-list">
          {post.comments.map((c) => (
            <li key={c._id} className="comment-item">
              <span className="comment-username">{c.username}</span>
              <span className="comment-text">{c.text}</span>
            </li>
          ))}
        </ul>
      )}

      <form className="comment-form" onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Write a comment..."
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <button type="submit" className="btn btn-small" disabled={submitting || !text.trim()}>
          Send
        </button>
      </form>
    </div>
  );
}
