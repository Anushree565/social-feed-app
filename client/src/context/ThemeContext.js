import React, { createContext, useContext, useEffect, useState } from 'react';

const ThemeContext = createContext(null);

// Simple light/dark theme toggle. Applies a "dark" class to <body> which
// index.css uses to swap CSS variable values. Persists choice locally.
export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(() => localStorage.getItem('sf_theme') || 'light');

  useEffect(() => {
    document.body.classList.toggle('dark', theme === 'dark');
    localStorage.setItem('sf_theme', theme);
  }, [theme]);

  function toggleTheme() {
    setTheme((t) => (t === 'light' ? 'dark' : 'light'));
  }

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>{children}</ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
