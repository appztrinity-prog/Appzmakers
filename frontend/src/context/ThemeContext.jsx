import { createContext, useContext, useEffect, useState } from 'react';

const ThemeContext = createContext(null);

/** Admin-only theme. Do not put `dark` on <html> — that would affect the public site. */
export const ThemeProvider = ({ children }) => {
  const [theme, setTheme] = useState(() => {
    if (typeof window === 'undefined') return 'light';
    return localStorage.getItem('appzmakers_admin_theme')
      || localStorage.getItem('appzmakers_theme')
      || 'light';
  });

  // Clear legacy global dark class so the public website stays light.
  useEffect(() => {
    document.documentElement.classList.remove('dark');
  }, []);

  const toggleTheme = () => {
    setTheme((t) => {
      const next = t === 'dark' ? 'light' : 'dark';
      localStorage.setItem('appzmakers_admin_theme', next);
      localStorage.setItem('appzmakers_theme', next);
      return next;
    });
  };

  const setThemeSafe = (next) => {
    const value = next === 'dark' ? 'dark' : 'light';
    localStorage.setItem('appzmakers_admin_theme', value);
    localStorage.setItem('appzmakers_theme', value);
    setTheme(value);
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, setTheme: setThemeSafe }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);
