import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../api/api';

// Lets a user create a post with text, an image, a simple poll, or a mix.
// The poll is lightweight: question + 2-4 options get formatted into the
// post's text as a readable block (no separate voting model) - enough to
// let people draft a poll-style post without a full votes/results system.
export default function PostComposer({ onPostCreated, onDone }) {
  const { user, token } = useAuth();
  const [text, setText] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [preview, setPreview] = useState('');
  const [showPoll, setShowPoll] = useState(false);
  const [pollQuestion, setPollQuestion] = useState('');
  const [pollOptions, setPollOptions] = useState(['', '']);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  function handleFileChange(e) {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setImageUrl(reader.result);
      setPreview(reader.result);
    };
    reader.readAsDataURL(file);
  }

  function clearImage() {
    setImageUrl('');
    setPreview('');
  }

  function updatePollOption(index, value) {
    setPollOptions((opts) => opts.map((o, i) => (i === index ? value : o)));
  }

  function addPollOption() {
    if (pollOptions.length < 4) setPollOptions((opts) => [...opts, '']);
  }

  function buildFinalText() {
    if (!showPoll || !pollQuestion.trim()) return text;
    const validOptions = pollOptions.map((o) => o.trim()).filter(Boolean);
    if (validOptions.length < 2) return text;
    const pollBlock = `📊 Poll: ${pollQuestion.trim()}\n${validOptions
      .map((o, i) => `${i + 1}. ${o}`)
      .join('\n')}`;
    return text.trim() ? `${text.trim()}\n\n${pollBlock}` : pollBlock;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    const finalText = buildFinalText();
    if (!finalText.trim() && !imageUrl.trim()) {
      setError('Write something, add an image, or add a poll before posting.');
      return;
    }

    try {
      setSubmitting(true);
      const newPost = await api.createPost({ text: finalText, imageUrl }, token);
      onPostCreated(newPost);
      setText('');
      clearImage();
      setShowPoll(false);
      setPollQuestion('');
      setPollOptions(['', '']);
      onDone?.();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="composer" onSubmit={handleSubmit}>
      <div className="composer-top">
        <div className="avatar">{user?.username?.[0]?.toUpperCase()}</div>
        <textarea
          className="composer-input"
          placeholder={`What's on your mind, ${user?.username}?`}
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={3}
          autoFocus
        />
      </div>

      {preview && (
        <div className="composer-preview">
          <img src={preview} alt="preview" />
          <button type="button" className="btn btn-ghost remove-image" onClick={clearImage}>
            Remove image
          </button>
        </div>
      )}

      {showPoll && (
        <div className="poll-builder">
          <input
            className="field-input"
            placeholder="Ask a question..."
            value={pollQuestion}
            onChange={(e) => setPollQuestion(e.target.value)}
          />
          {pollOptions.map((opt, i) => (
            <input
              key={i}
              className="field-input"
              placeholder={`Option ${i + 1}`}
              value={opt}
              onChange={(e) => updatePollOption(i, e.target.value)}
            />
          ))}
          {pollOptions.length < 4 && (
            <button type="button" className="btn btn-ghost btn-small" onClick={addPollOption}>
              + Add option
            </button>
          )}
        </div>
      )}

      {error && <p className="error-text">{error}</p>}

      <div className="composer-actions">
        <div className="composer-icons">
          <label className="icon-btn" title="Add image">
            📷
            <input type="file" accept="image/*" onChange={handleFileChange} hidden />
          </label>
          <button
            type="button"
            className={`icon-btn ${showPoll ? 'icon-btn-active' : ''}`}
            title="Add poll"
            onClick={() => setShowPoll((s) => !s)}
          >
            📊
          </button>
          <button type="button" className="icon-btn" title="Camera" onClick={() => alert('Camera capture works the same as picking an image on this demo.')}>
            📸
          </button>
        </div>
        <button type="submit" className="btn btn-primary" disabled={submitting}>
          {submitting ? 'Posting...' : 'Post'}
        </button>
      </div>
    </form>
  );
}
