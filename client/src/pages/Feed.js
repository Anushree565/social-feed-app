import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { useAuth } from '../context/AuthContext';
import { useSearch } from '../context/SearchContext';
import { api } from '../api/api';
import FabComposer from '../components/FabComposer';
import PostCard from '../components/PostCard';

// Tabs map to the backend's ?sort= values - sorting happens in MongoDB,
// not in the browser, so it stays efficient as the feed grows.
const TABS = [
  { key: 'recent', label: 'All Posts' },
  { key: 'likes', label: 'Most Liked' },
  { key: 'comments', label: 'Most Commented' },
];

export default function Feed() {
  const { token } = useAuth();
  const { search } = useSearch();
  const [posts, setPosts] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('recent');

  const loadPage = useCallback(
    (pageNum, sort) => api.getFeed(pageNum, token, sort),
    [token]
  );

  // Re-fetch from page 1 whenever the active tab changes.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        setLoading(true);
        setError('');
        const data = await loadPage(1, activeTab);
        if (cancelled) return;
        setPosts(data.posts);
        setHasMore(data.hasMore);
        setPage(1);
      } catch (err) {
        if (!cancelled) setError(err.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [activeTab, loadPage]);

  async function handleLoadMore() {
    try {
      setLoadingMore(true);
      const nextPage = page + 1;
      const data = await loadPage(nextPage, activeTab);
      setPosts((prev) => [...prev, ...data.posts]);
      setHasMore(data.hasMore);
      setPage(nextPage);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoadingMore(false);
    }
  }

  function handlePostCreated(newPost) {
    setPosts((prev) => [newPost, ...prev]);
  }

  function handlePostUpdate(updatedPost) {
    setPosts((prev) => prev.map((p) => (p._id === updatedPost._id ? updatedPost : p)));
  }

  // Search filters the posts already loaded in the browser by post text or
  // author username - the search box itself lives in the Navbar.
  const visiblePosts = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return posts;
    return posts.filter(
      (p) =>
        p.text?.toLowerCase().includes(q) || p.authorUsername?.toLowerCase().includes(q)
    );
  }, [posts, search]);

  return (
    <div className="feed-page">
      <div className="filter-tabs">
        {TABS.map((tab) => (
          <button
            key={tab.key}
            className={`filter-tab ${activeTab === tab.key ? 'active' : ''}`}
            onClick={() => setActiveTab(tab.key)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {error && <p className="error-text">{error}</p>}

      {loading ? (
        <p className="muted-text">Loading feed...</p>
      ) : visiblePosts.length === 0 ? (
        <p className="muted-text">
          {search ? 'No posts match your search.' : 'No posts yet. Be the first to share something!'}
        </p>
      ) : (
        <>
          {visiblePosts.map((post) => (
            <PostCard key={post._id} post={post} onPostUpdate={handlePostUpdate} />
          ))}

          {!search && hasMore && (
            <button className="btn btn-ghost btn-full" onClick={handleLoadMore} disabled={loadingMore}>
              {loadingMore ? 'Loading...' : 'Load more'}
            </button>
          )}
        </>
      )}

      <FabComposer onPostCreated={handlePostCreated} />
    </div>
  );
}
