import { createContext, useContext, useEffect, useState } from 'react';

const ThemeContext = createContext(null);

export const ThemeProvider = ({ children }) => {
  const [theme, setTheme] = useState(() => {
    if (typeof window === 'undefined') return 'light';
    return localStorage.getItem('appzmakers_admin_theme')
      || localStorage.getItem('appzmakers_theme')
      || 'light';
  });

  const [siteTheme, setSiteThemeState] = useState(() => {
    if (typeof window === 'undefined') return 'light';
    return localStorage.getItem('appzmakers_site_theme') || 'light';
  });

  // Clear legacy global dark class so admin & public themes stay independently scoped.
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

  const toggleSiteTheme = () => {
    setSiteThemeState((t) => {
      const next = t === 'dark' ? 'light' : 'dark';
      localStorage.setItem('appzmakers_site_theme', next);
      return next;
    });
  };

  const setSiteTheme = (next) => {
    const value = next === 'dark' ? 'dark' : 'light';
    localStorage.setItem('appzmakers_site_theme', value);
    setSiteThemeState(value);
  };

  return (
    <ThemeContext.Provider
      value={{
        theme,
        toggleTheme,
        setTheme: setThemeSafe,
        siteTheme,
        toggleSiteTheme,
        setSiteTheme,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);
