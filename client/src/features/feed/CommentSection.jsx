import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import CommentForm from './CommentForm.jsx';
import ReplyList from './ReplyList.jsx';
import { fetchComments, selectCommentsOf } from './feedSlice.js';

// Khu bình luận của một bài. Dùng được ở bất cứ đâu chỉ cần có postId (bảng tin, trang chi tiết bài viết):
//   <CommentSection postId={post._id} />
const CommentSection = ({ postId }) => {
  const dispatch = useDispatch();
  const { items, status, error } = useSelector(selectCommentsOf(postId));

  useEffect(() => {
    if (status === 'idle') dispatch(fetchComments(postId));
  }, [dispatch, postId, status]);

  return (
    <section aria-label="Bình luận" className="flex flex-col gap-3 border-t border-slate-200 pt-3 dark:border-slate-700">
      <CommentForm postId={postId} />

      {status === 'loading' && items.length === 0 && <p className="text-sm text-slate-500">Đang tải bình luận...</p>}

      {status === 'failed' && (
        <p role="alert" className="text-sm text-rose-600">
          {error}{' '}
          <button type="button" onClick={() => dispatch(fetchComments(postId))} className="font-medium underline">
            Thử lại
          </button>
        </p>
      )}

      {(status === 'succeeded' || items.length > 0) && <ReplyList comments={items} postId={postId} />}
    </section>
  );
};

export default CommentSection;
