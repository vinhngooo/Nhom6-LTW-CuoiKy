import { useCallback, useEffect, useRef } from 'react';

// Cuộn vô hạn: gắn `lastElementRef` vào phần tử CUỐI của danh sách.
// Khi phần tử đó lọt vào màn hình (IntersectionObserver) thì gọi `onLoadMore`.
//   const lastElementRef = useInfiniteScroll({ onLoadMore, hasMore, loading });
//   <div ref={isLast ? lastElementRef : undefined}>...</div>
const useInfiniteScroll = ({ onLoadMore, hasMore, loading }) => {
  const observerRef = useRef(null);

  // Callback ref: React gọi lại mỗi khi phần tử cuối đổi (có bài mới được thêm vào cuối danh sách)
  const lastElementRef = useCallback(
    (node) => {
      observerRef.current?.disconnect(); // bỏ observer cũ trước khi quan sát phần tử mới
      if (!node || loading || !hasMore) return;

      observerRef.current = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) onLoadMore();
        },
        { rootMargin: '300px' }, // tải trước khi người dùng chạm đáy
      );
      observerRef.current.observe(node);
    },
    [onLoadMore, hasMore, loading],
  );

  // Dọn dẹp khi component unmount: ngắt observer để không rò rỉ bộ nhớ
  useEffect(() => () => observerRef.current?.disconnect(), []);

  return lastElementRef;
};

export default useInfiniteScroll;
