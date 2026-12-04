import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import useLocalStorage from '../hooks/useLocalStorage';

// TV1 – giao diện sáng/tối. Lựa chọn được nhớ trong localStorage.
// Chưa chọn lần nào thì đi theo cài đặt của hệ điều hành.

export const THEME_STORAGE_KEY = 'noma-theme';
const DARK_QUERY = '(prefers-color-scheme: dark)';
const THEMES = ['light', 'dark'];

const getSystemTheme = () => (window.matchMedia(DARK_QUERY).matches ? 'dark' : 'light');

const ThemeContext = createContext(null);

export const ThemeProvider = ({ children }) => {
  // null = người dùng chưa tự chọn
  const [storedTheme, setStoredTheme, resetStoredTheme] = useLocalStorage(THEME_STORAGE_KEY, null);
  const [systemTheme, setSystemTheme] = useState(getSystemTheme);

  // Theo dõi khi người dùng đổi chế độ sáng/tối của máy
  useEffect(() => {
    const media = window.matchMedia(DARK_QUERY);
    const handleChange = (event) => setSystemTheme(event.matches ? 'dark' : 'light');
    media.addEventListener('change', handleChange);
    return () => media.removeEventListener('change', handleChange);
  }, []);

  // Giá trị lưu bị sửa tay thành thứ lạ thì coi như chưa chọn
  const preference = THEMES.includes(storedTheme) ? storedTheme : null;
  const theme = preference ?? systemTheme;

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
      theme, // 'light' | 'dark' – giao diện đang hiển thị
      isDark: theme === 'dark',
      isSystem: preference === null, // true khi đang đi theo hệ điều hành
      setTheme,
      toggleTheme,
      followSystemTheme: resetStoredTheme, // bỏ lựa chọn, quay về theo hệ điều hành
    }),
    [theme, preference, setTheme, toggleTheme, resetStoredTheme],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) throw new Error('useTheme phải được dùng bên trong ThemeProvider');
  return context;
};
