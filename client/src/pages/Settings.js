import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';

// Settings is intentionally lightweight for this demo: privacy and
// feedback are stored only in local component state (no backend
// endpoints for them), while theme is the one setting that actually
// persists, via ThemeContext.
export default function Settings() {
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [privatePosts, setPrivatePosts] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [feedbackSent, setFeedbackSent] = useState(false);

  function handleSendFeedback(e) {
    e.preventDefault();
    if (!feedback.trim()) return;
    setFeedbackSent(true);
    setFeedback('');
    setTimeout(() => setFeedbackSent(false), 3000);
  }

  return (
    <div className="settings-page">
      <button className="btn btn-ghost back-btn" onClick={() => navigate(-1)}>
        ← Back
      </button>

      <h1 className="settings-title">Settings</h1>

      <section className="card settings-section">
        <h2 className="settings-heading">Appearance</h2>
        <div className="settings-row">
          <div>
            <div className="settings-row-title">Theme</div>
            <div className="settings-row-sub">Switch between light and dark mode</div>
          </div>
          <button className="btn btn-ghost" onClick={toggleTheme}>
            {theme === 'light' ? '🌙 Switch to dark' : '☀️ Switch to light'}
          </button>
        </div>
      </section>

      <section className="card settings-section">
        <h2 className="settings-heading">Privacy</h2>
        <div className="settings-row">
          <div>
            <div className="settings-row-title">Private posts</div>
            <div className="settings-row-sub">
              When on, your future posts are marked private in your profile (demo setting only).
            </div>
          </div>
          <label className="switch">
            <input
              type="checkbox"
              checked={privatePosts}
              onChange={(e) => setPrivatePosts(e.target.checked)}
            />
            <span className="switch-track" />
          </label>
        </div>
      </section>

      <section className="card settings-section">
        <h2 className="settings-heading">Feedback</h2>
        <form onSubmit={handleSendFeedback} className="feedback-form">
          <textarea
            className="field-input"
            placeholder="Tell us what you think..."
            rows={3}
            value={feedback}
            onChange={(e) => setFeedback(e.target.value)}
          />
          <button type="submit" className="btn btn-primary" disabled={!feedback.trim()}>
            Send feedback
          </button>
          {feedbackSent && <p className="settings-success">Thanks — feedback received!</p>}
        </form>
      </section>
    </div>
  );
}
