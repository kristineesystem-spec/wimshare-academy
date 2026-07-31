import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import axios from 'axios';

export const THEMES = [
  { key: 'soft-pink', name: 'Soft Pink', swatch: '#E88BA3' },
  { key: 'ocean-blue', name: 'Ocean Blue', swatch: '#2563EB' },
  { key: 'forest-green', name: 'Forest Green', swatch: '#2D7D4E' },
  { key: 'minimalist', name: 'Minimalist', swatch: '#374151' },
  { key: 'warm-sunset', name: 'Warm Sunset', swatch: '#EA580C' },
];

const ThemeContext = createContext(null);

function applyTheme(themeName, darkMode) {
  const root = document.documentElement;
  root.setAttribute('data-theme', themeName);
  root.classList.toggle('dark', !!darkMode);
}

export function ThemeProvider({ children }) {
  const [themeName, setThemeName] = useState('soft-pink');
  const [darkMode, setDarkMode] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const storedTheme = localStorage.getItem('theme') || 'soft-pink';
    const storedDarkMode = localStorage.getItem('darkMode') === 'true';
    setThemeName(storedTheme);
    setDarkMode(storedDarkMode);
    applyTheme(storedTheme, storedDarkMode);
    setLoaded(true);
  }, []);

  const persistToServer = useCallback((updates) => {
    const token = localStorage.getItem('token');
    if (!token) return;
    axios
      .put('/api/users/profile', updates, { headers: { Authorization: `Bearer ${token}` } })
      .catch(() => {});
  }, []);

  const setTheme = useCallback((newTheme) => {
    setThemeName(newTheme);
    localStorage.setItem('theme', newTheme);
    applyTheme(newTheme, darkMode);
    persistToServer({ theme: newTheme });
  }, [darkMode, persistToServer]);

  const toggleDarkMode = useCallback(() => {
    setDarkMode((prev) => {
      const next = !prev;
      localStorage.setItem('darkMode', String(next));
      applyTheme(themeName, next);
      persistToServer({ darkMode: next });
      return next;
    });
  }, [themeName, persistToServer]);

  const hydrateFromUser = useCallback((user) => {
    if (!user) return;
    const nextTheme = user.theme || 'soft-pink';
    const nextDarkMode = !!user.darkMode;
    setThemeName(nextTheme);
    setDarkMode(nextDarkMode);
    localStorage.setItem('theme', nextTheme);
    localStorage.setItem('darkMode', String(nextDarkMode));
    applyTheme(nextTheme, nextDarkMode);
  }, []);

  return (
    <ThemeContext.Provider value={{ themeName, darkMode, setTheme, toggleDarkMode, hydrateFromUser, loaded }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}
