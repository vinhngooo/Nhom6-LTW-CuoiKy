import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';

// TV1 – thông báo nhanh (toast) góc dưới màn hình.
//   const toast = useToast();
//   toast.success('Đã lưu nhật ký');
//   toast.error('Không tải được ảnh');

const DURATION = 3000;
const ToastContext = createContext(null);

// Chấm màu nhỏ phân biệt loại thông báo, nền vẫn là xanh thẳm như nhãn ảnh trong Figma
const DOT = {
  success: 'bg-desert-500',
  error: 'bg-red-500',
  info: 'bg-navy-100',
};

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);
  const timers = useRef(new Map());
  const nextId = useRef(0);

  const dismiss = useCallback((id) => {
    setToasts((list) => list.filter((toast) => toast.id !== id));
    clearTimeout(timers.current.get(id));
    timers.current.delete(id);
  }, []);

  const show = useCallback(
    (message, type = 'info') => {
      nextId.current += 1;
      const id = nextId.current;
      setToasts((list) => [...list, { id, message, type }]);
      timers.current.set(
        id,
        setTimeout(() => dismiss(id), DURATION),
      );
      return id;
    },
    [dismiss],
  );

  // Dọn hết hẹn giờ khi Provider unmount
  useEffect(() => {
    const pending = timers.current;
    return () => {
      pending.forEach((timer) => clearTimeout(timer));
      pending.clear();
    };
  }, []);

  const value = useMemo(
    () => ({
      show,
      success: (message) => show(message, 'success'),
      error: (message) => show(message, 'error'),
      info: (message) => show(message, 'info'),
      dismiss,
    }),
    [show, dismiss],
  );

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        aria-live="polite"
        className="pointer-events-none fixed inset-x-0 bottom-6 z-[60] flex flex-col items-center gap-2 px-4"
      >
        {toasts.map(({ id, message, type }) => (
          <div
            key={id}
            role={type === 'error' ? 'alert' : 'status'}
            className="pointer-events-auto flex max-w-md items-center gap-2.5 rounded-full bg-navy-900 py-2.5 pr-2 pl-4 text-sm font-medium text-white shadow-lg dark:bg-navy-700"
          >
            <span className={`size-2 shrink-0 rounded-full ${DOT[type] ?? DOT.info}`} aria-hidden="true" />
            <span>{message}</span>
            <button
              type="button"
              onClick={() => dismiss(id)}
              aria-label="Đóng thông báo"
              className="inline-flex size-6 cursor-pointer items-center justify-center rounded-full text-white/70 hover:bg-white/10 hover:text-white"
            >
              ×
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
};

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) throw new Error('useToast phải được dùng bên trong ToastProvider');
  return context;
};
