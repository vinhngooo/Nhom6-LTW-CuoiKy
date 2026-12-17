import Notification from '../models/Notification.js';

/**
 * Tạo thông báo mới khi có tương tác (like, comment, follow).
 * Tự động bỏ qua nếu người thực hiện cũng chính là người nhận.
 *
 * @param {Object} params
 * @param {string|ObjectId} params.recipient - ID người nhận thông báo
 * @param {string|ObjectId} params.actor - ID người thực hiện hành động
 * @param {'like'|'comment'|'follow'} params.type - Loại thông báo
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

  const notification = await Notification.create({
    recipient,
    actor,
    type,
    post: type === 'follow' ? null : post,
  });

  // TODO (Giai đoạn 4 - Socket.IO): Emit sự kiện 'notification:new' tới room của recipient tại đây

  return notification;
};