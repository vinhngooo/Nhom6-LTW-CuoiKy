import { useMemo } from 'react';
import CommentItem from './CommentItem.jsx';

// Nhận danh sách bình luận PHẲNG từ server, gom thành cây 2 cấp: bình luận gốc → các câu trả lời.
// useMemo: chỉ gom lại khi `comments` đổi, không gom lại mỗi lần component render.
const ReplyList = ({ comments, postId }) => {
  const { roots, repliesByParent } = useMemo(() => {
    const rootList = [];
    const grouped = {};
    comments.forEach((comment) => {
      if (comment.parentComment) {
        (grouped[comment.parentComment] ??= []).push(comment);
      } else {
        rootList.push(comment);
      }
    });
    return { roots: rootList, repliesByParent: grouped };
  }, [comments]);

  if (roots.length === 0) return <p className="text-sm text-slate-500">Chưa có bình luận nào. Hãy là người đầu tiên!</p>;

  return (
    <ul className="flex flex-col gap-3">
      {roots.map((comment) => (
        <CommentItem key={comment._id} comment={comment} postId={postId} replies={repliesByParent[comment._id]} />
      ))}
    </ul>
  );
};

export default ReplyList;
