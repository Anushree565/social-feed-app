import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { SearchProvider } from './context/SearchContext';
import Navbar from './components/Navbar';
import Signup from './pages/Signup';
import Login from './pages/Login';
import Feed from './pages/Feed';
import Settings from './pages/Settings';
import MyPosts from './pages/MyPosts';

// Wraps any page that requires the user to be logged in.
// Redirects to /login if there's no authenticated user.
function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <p className="muted-text center-text">Loading...</p>;
  if (!user) return <Navigate to="/login" replace />;
  return children;
}

// Keeps a logged-in user off the auth pages.
function PublicOnlyRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <p className="muted-text center-text">Loading...</p>;
  if (user) return <Navigate to="/" replace />;
  return children;
}

function AppShell() {
  return (
    <BrowserRouter>
      <Navbar />
      <main className="app-main">
        <Routes>
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <Feed />
              </ProtectedRoute>
            }
          />
          <Route
            path="/my-posts"
            element={
              <ProtectedRoute>
                <MyPosts />
              </ProtectedRoute>
            }
          />
          <Route
            path="/settings"
            element={
              <ProtectedRoute>
                <Settings />
              </ProtectedRoute>
            }
          />
          <Route
            path="/signup"
            element={
              <PublicOnlyRoute>
                <Signup />
              </PublicOnlyRoute>
            }
          />
          <Route
            path="/login"
            element={
              <PublicOnlyRoute>
                <Login />
              </PublicOnlyRoute>
            }
          />
        </Routes>
      </main>
    </BrowserRouter>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <ThemeProvider>
        <SearchProvider>
          <AppShell />
        </SearchProvider>
      </ThemeProvider>
    </AuthProvider>
  );
}
