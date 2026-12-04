import { useCallback, useEffect, useRef, useState } from 'react';

// Đọc giá trị đã lưu. Không đọc được (chế độ ẩn danh, JSON hỏng...) thì dùng giá trị mặc định.
const readStoredValue = (key, fallback) => {
  try {
    const raw = window.localStorage.getItem(key);
    return raw === null ? fallback : JSON.parse(raw);
  } catch {
    return fallback;
  }
};

/**
 * Giống useState nhưng giá trị được lưu vào localStorage (dạng JSON).
 *
 *   const [theme, setTheme, resetTheme] = useLocalStorage('noma-theme', null);
 *
 * - initialValue có thể là hàm (chỉ chạy lần đầu, giống useState).
 * - setValue nhận giá trị mới hoặc hàm (prev) => next.
 * - Đổi ở tab này thì các tab khác đang mở cũng cập nhật theo.
 */
const useLocalStorage = (key, initialValue) => {
  // Giữ giá trị mặc định trong ref để effect bên dưới không chạy lại mỗi lần render
  const initialRef = useRef(initialValue);
  const getFallback = useCallback(
    () => (initialRef.current instanceof Function ? initialRef.current() : initialRef.current),
    [],
  );

  const [value, setValue] = useState(() => readStoredValue(key, getFallback()));

  // Lưu lại mỗi khi giá trị đổi
  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Hết dung lượng hoặc trình duyệt chặn localStorage: vẫn dùng được trong phiên hiện tại
    }
  }, [key, value]);

  // Đồng bộ giữa các tab
  useEffect(() => {
    const handleStorage = (event) => {
      if (event.storageArea !== window.localStorage || event.key !== key) return;
      setValue(readStoredValue(key, getFallback()));
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, [key, getFallback]);

  // Đưa về giá trị mặc định (effect lưu ở trên sẽ ghi lại giá trị mặc định)
  const resetValue = useCallback(() => setValue(getFallback()), [getFallback]);

  return [value, setValue, resetValue];
};

export default useLocalStorage;
