import Notification from '../models/Notification.js';

/**
 * Tạo thông báo mới khi có tương tác (like, comment, reply, follow).
 * Tự động bỏ qua nếu người thực hiện cũng chính là người nhận.
 *
 * @param {Object} params
 * @param {string|ObjectId} params.recipient - ID người nhận thông báo
 * @param {string|ObjectId} params.actor - ID người thực hiện hành động
 * @param {'like'|'comment'|'reply'|'follow'} params.type - Loại thông báo
 * @param {string|ObjectId|null} [params.post=null] - ID bài viết (nếu có)
 * @returns {Promise<Object|null>}
 */
export const createNotification = async ({ recipient, actor, type, post = null }) => {
  if (!recipient || !actor || !type) {
    return null;
  }

  // Không tự gửi thông báo cho chính mình
  if (recipient.toString() === actor.toString()) {
    return null;
  }

  const normalizedPost = type === 'follow' ? null : post;

  // Thích, bỏ thích rồi thích lại (hoặc theo dõi lại) không tạo thông báo lặp
  if (type === 'like' || type === 'follow') {
    await Notification.deleteMany({
      recipient,
      actor,
      type,
      post: normalizedPost,
    });
  }

  const notification = await Notification.create({
    recipient,
    actor,
    type,
    post: normalizedPost,
  });


  return notification;
};

/**
 * Xoá toàn bộ thông báo liên quan đến một bài viết (dùng khi xoá bài).
 *
 * @param {string|ObjectId} postId
 * @returns {Promise<void>}
 */
export const removePostNotifications = async (postId) => {
  await Notification.deleteMany({ post: postId });
};