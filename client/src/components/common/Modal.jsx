import { useEffect, useId, useRef } from 'react';
import { createPortal } from 'react-dom';

const CloseIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M18 6 6 18M6 6l12 12" />
  </svg>
);

/**
 * <Modal open={isOpen} onClose={() => setOpen(false)} title="Người theo dõi" footer={<Button>Lưu</Button>}>
 *   ...nội dung
 * </Modal>
 * Đóng khi bấm Esc, bấm nút X hoặc bấm ra ngoài khung.
 */
const Modal = ({ open, onClose, title, children, footer, className = '' }) => {
  const titleId = useId();
  const panelRef = useRef(null);
  // Giữ onClose mới nhất mà không phải gắn lại listener mỗi lần cha render
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!open) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onCloseRef.current?.();
    };
    const previousFocus = document.activeElement;
    const previousOverflow = document.body.style.overflow;

    document.addEventListener('keydown', handleKeyDown);
    document.body.style.overflow = 'hidden'; // khóa cuộn trang phía sau
    panelRef.current?.focus();

    // Gỡ listener khi đóng modal hoặc khi component unmount
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
      previousFocus?.focus?.();
    };
  }, [open]);

  if (!open) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex animate-ig-fade items-center justify-center bg-overlay p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose?.();
      }}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? titleId : undefined}
        tabIndex={-1}
        className={`flex max-h-[85vh] w-full max-w-md animate-ig-zoom flex-col rounded-[20px] border border-line bg-elevated text-ink shadow-pop outline-none ${className}`}
      >
        <div className="flex items-center justify-between gap-4 px-5 pt-5 pb-3">
          <h2 id={titleId} className="text-base font-semibold">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng"
            className="inline-flex size-9 cursor-pointer items-center justify-center rounded-full text-muted transition hover:bg-subtle hover:text-ink active:opacity-50"
          >
            <CloseIcon />
          </button>
        </div>
        <div className="overflow-y-auto px-5 pb-5">{children}</div>
        {footer && <div className="flex justify-end gap-2 border-t border-line px-5 py-4">{footer}</div>}
      </div>
    </div>,
    document.body,
  );
};

export default Modal;
