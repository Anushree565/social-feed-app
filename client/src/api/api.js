// Small fetch wrapper so every component talks to the backend the same way.
const BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

async function request(path, { method = 'GET', body, token } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(data.message || 'Something went wrong.');
  }
  return data;
}

export const api = {
  signup: (payload) => request('/auth/signup', { method: 'POST', body: payload }),
  login: (payload) => request('/auth/login', { method: 'POST', body: payload }),
  getFeed: (page, token, sort = 'recent') =>
    request(`/posts?page=${page}&limit=10&sort=${sort}`, { token }),
  getMyPosts: (token) => request('/posts/mine', { token }),
  createPost: (payload, token) => request('/posts', { method: 'POST', body: payload, token }),
  toggleLike: (postId, token) => request(`/posts/${postId}/like`, { method: 'POST', token }),
  addComment: (postId, text, token) =>
    request(`/posts/${postId}/comment`, { method: 'POST', body: { text }, token }),
};
