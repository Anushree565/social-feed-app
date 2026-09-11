import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useSearch } from '../context/SearchContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { search, setSearch } = useSearch();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);
  const navigate = useNavigate();

  // Close the profile dropdown when clicking outside it.
  useEffect(() => {
    function handleClickOutside(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  if (!user) return null;

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <span className="navbar-logo">🌐</span>

        <div className="search-bar navbar-search">
          <span className="search-icon">🔍</span>
          <input
            type="text"
            placeholder="Search people, posts, or messages..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="profile-menu" ref={menuRef}>
          <button className="avatar avatar-btn" onClick={() => setMenuOpen((o) => !o)}>
            {user.username[0]?.toUpperCase()}
          </button>

          {menuOpen && (
            <div className="dropdown">
              <div className="dropdown-header">
                <div className="dropdown-username">{user.username}</div>
                <div className="dropdown-email">{user.email}</div>
              </div>
              <button
                className="dropdown-item"
                onClick={() => {
                  setMenuOpen(false);
                  navigate('/my-posts');
                }}
              >
                📝 My posts
              </button>
              <button
                className="dropdown-item"
                onClick={() => {
                  setMenuOpen(false);
                  navigate('/settings');
                }}
              >
                ⚙️ Settings
              </button>
              <button
                className="dropdown-item dropdown-item-danger"
                onClick={() => {
                  setMenuOpen(false);
                  logout();
                }}
              >
                🚪 Log out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
