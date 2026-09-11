import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../api/api';
import PostCard from '../components/PostCard';

export default function MyPosts() {
  const { user, token } = useAuth();
  const navigate = useNavigate();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        const data = await api.getMyPosts(token);
        setPosts(data.posts);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    })();
  }, [token]);

  function handlePostUpdate(updatedPost) {
    setPosts((prev) => prev.map((p) => (p._id === updatedPost._id ? updatedPost : p)));
  }

  return (
    <div className="my-posts-page">
      <button className="btn btn-ghost back-btn" onClick={() => navigate(-1)}>
        ← Back
      </button>

      <div className="card profile-card">
        <div className="avatar avatar-large">{user.username[0]?.toUpperCase()}</div>
        <div>
          <div className="profile-username">{user.username}</div>
          <div className="profile-userid">User ID: {user.id}</div>
          <div className="profile-email">{user.email}</div>
        </div>
      </div>

      <h2 className="my-posts-heading">Your posts ({posts.length})</h2>

      {error && <p className="error-text">{error}</p>}

      {loading ? (
        <p className="muted-text">Loading your posts...</p>
      ) : posts.length === 0 ? (
        <p className="muted-text">You haven't posted anything yet.</p>
      ) : (
        posts.map((post) => (
          <PostCard key={post._id} post={post} onPostUpdate={handlePostUpdate} />
        ))
      )}
    </div>
  );
}
