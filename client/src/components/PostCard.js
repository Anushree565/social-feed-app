import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../api/api';
import CommentSection from './CommentSection';

function timeAgo(dateString) {
  const seconds = Math.floor((Date.now() - new Date(dateString)) / 1000);
  const units = [
    ['year', 31536000],
    ['month', 2592000],
    ['day', 86400],
    ['hour', 3600],
    ['minute', 60],
  ];
  for (const [label, secs] of units) {
    const val = Math.floor(seconds / secs);
    if (val >= 1) return `${val} ${label}${val > 1 ? 's' : ''} ago`;
  }
  return 'just now';
}

// Renders a single post: header, text/image, and an icon-based stats row
// (like / comment) styled after the TaskPlanet social feed reference.
// Receives the post from the parent Feed and reports updates back up via
// onPostUpdate so likes/comments reflect instantly across the page.
export default function PostCard({ post, onPostUpdate }) {
  const { user, token } = useAuth();
  const [showComments, setShowComments] = useState(false);
  const [liking, setLiking] = useState(false);

  const isLiked = post.likes.includes(user?.username);

  async function handleLike() {
    if (liking) return;
    setLiking(true);
    try {
      const updatedPost = await api.toggleLike(post._id, token);
      onPostUpdate(updatedPost);
    } catch (err) {
      alert(err.message);
    } finally {
      setLiking(false);
    }
  }

  return (
    <article className="card post-card">
      <div className="post-header">
        <div className="avatar">{post.authorUsername[0]?.toUpperCase()}</div>
        <div className="post-header-text">
          <div className="post-username">{post.authorUsername}</div>
          <div className="post-handle-row">
            <span className="post-handle">@{post.authorUsername}</span>
            <span className="post-dot">•</span>
            <span className="post-time">{timeAgo(post.createdAt)}</span>
          </div>
        </div>
        <button className="post-menu-btn" aria-label="More options">⋯</button>
      </div>

      {post.text && <p className="post-text">{post.text}</p>}
      {post.imageUrl && (
        <div className="post-image-wrap">
          <img className="post-image" src={post.imageUrl} alt="post" />
        </div>
      )}

      <div className="post-stats-row">
        <button
          className={`stat-pill ${isLiked ? 'liked' : ''}`}
          onClick={handleLike}
          disabled={liking}
        >
          <span className="stat-icon">{isLiked ? '❤️' : '🤍'}</span>
          <span>{post.likes.length}</span>
        </button>
        <button className="stat-pill" onClick={() => setShowComments((s) => !s)}>
          <span className="stat-icon">💬</span>
          <span>{post.comments.length}</span>
        </button>
        <button className="stat-pill stat-pill-static" disabled>
          <span className="stat-icon">🔗</span>
          <span>Share</span>
        </button>
      </div>

      {showComments && <CommentSection post={post} onCommentAdded={onPostUpdate} />}
    </article>
  );
}
