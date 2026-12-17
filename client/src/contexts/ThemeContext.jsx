import { createContext, useCallback, useContext, useEffect, useMemo } from 'react';
import useLocalStorage from '../hooks/useLocalStorage';

// TV1 – giao diện sáng/tối. Lựa chọn được nhớ trong localStorage.
// Mặc định là giao diện sáng như Figma; chỉ chuyển tối khi người dùng tự chọn.

export const THEME_STORAGE_KEY = 'noma-theme';
const THEMES = ['light', 'dark'];

const ThemeContext = createContext(null);

export const ThemeProvider = ({ children }) => {
  const [storedTheme, setStoredTheme] = useLocalStorage(THEME_STORAGE_KEY, 'light');

  // Giá trị lưu bị sửa tay thành thứ lạ thì quay về sáng
  const theme = THEMES.includes(storedTheme) ? storedTheme : 'light';

  // Gắn class "dark" lên <html> để Tailwind dùng biến thể dark:
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', theme === 'dark');
    root.style.colorScheme = theme;
  }, [theme]);

  const setTheme = useCallback(
    (next) => {
      if (THEMES.includes(next)) setStoredTheme(next);
    },
    [setStoredTheme],
  );

  const toggleTheme = useCallback(
    () => setStoredTheme(theme === 'dark' ? 'light' : 'dark'),
    [theme, setStoredTheme],
  );

  const value = useMemo(
    () => ({
      theme, // 'light' | 'dark'
      isDark: theme === 'dark',
      setTheme,
      toggleTheme,
    }),
    [theme, setTheme, toggleTheme],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) throw new Error('useTheme phải được dùng bên trong ThemeProvider');
  return context;
};
