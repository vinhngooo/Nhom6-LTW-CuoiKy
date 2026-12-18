import Comment from '../../models/Comment.js';
import Follow from '../../models/Follow.js';
import Like from '../../models/Like.js';
import Notification from '../../models/Notification.js';
import Post from '../../models/Post.js';
import Report from '../../models/Report.js';
import { pick, pickMany } from '../random.js';

// Khớp với QUICK_REASONS trong client/src/features/reports/ReportModal.jsx
const QUICK_REASONS = [
  'Spam hoặc quảng cáo',
  'Nội dung không phù hợp / phản cảm',
  'Thông tin sai lệch về địa điểm',
  'Quấy rối hoặc ngôn từ thù ghét',
];

export const seedNotificationsAndReports = async (users, posts) => {
  const [follows, likes, comments] = await Promise.all([
    Follow.find().lean(),
    Like.find().lean(),
    Comment.find().lean(),
  ]);

  const postAuthorMap = new Map(posts.map((p) => [String(p._id), p.author]));
  const commentAuthorMap = new Map(comments.map((c) => [String(c._id), c.author]));
  const lanUser = users.find((u) => u.email === 'lan@noma.vn');
  const lanId = lanUser ? String(lanUser._id) : null;

  // 1. Gom toàn bộ thông báo từ dữ liệu Follow, Like, Comment (và Reply)
  const rawNotifications = [];

  const pushNotif = ({ recipient, actor, type, post = null, createdAt }) => {
    if (!recipient || !actor) return;
    if (String(recipient) === String(actor)) return;
    rawNotifications.push({
      recipient,
      actor,
      type,
      post,
      createdAt: createdAt ?? new Date(),
    });
  };

  follows.forEach((f) => {
    pushNotif({
      recipient: f.following,
      actor: f.follower,
      type: 'follow',
      post: null,
      createdAt: f.createdAt,
    });
  });

  likes.forEach((l) => {
    const author = postAuthorMap.get(String(l.post));
    pushNotif({
      recipient: author,
      actor: l.user,
      type: 'like',
      post: l.post,
      createdAt: l.createdAt,
    });
  });

  comments.forEach((c) => {
    const postAuthor = postAuthorMap.get(String(c.post));
    pushNotif({
      recipient: postAuthor,
      actor: c.author,
      type: 'comment',
      post: c.post,
      createdAt: c.createdAt,
    });

    if (c.parentComment) {
      const parentAuthor = commentAuthorMap.get(String(c.parentComment));
      if (parentAuthor && String(parentAuthor) !== String(postAuthor)) {
        pushNotif({
          recipient: parentAuthor,
          actor: c.author,
          type: 'reply',
          post: c.post,
          createdAt: c.createdAt,
        });
      }
    }
  });

  // 2. Đánh dấu ~70% đã đọc (các cái mới nhất chưa đọc); riêng lan@noma.vn >= 5 chưa đọc
  const byRecipient = new Map();
  rawNotifications.forEach((item) => {
    const key = String(item.recipient);
    if (!byRecipient.has(key)) byRecipient.set(key, []);
    byRecipient.get(key).push(item);
  });

  const notifDocs = [];
  const notifTimestamps = [];

  byRecipient.forEach((list, recipientId) => {
    // Mới nhất lên đầu
    list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    const baseUnread = Math.max(1, Math.round(list.length * 0.3));
    const unreadQuota = recipientId === lanId ? Math.max(5, baseUnread) : baseUnread;

    list.forEach((item, index) => {
      notifDocs.push({
        recipient: item.recipient,
        actor: item.actor,
        type: item.type,
        post: item.post,
        isRead: index >= unreadQuota,
      });
      notifTimestamps.push(item.createdAt);
    });
  });

  const notifications = notifDocs.length > 0 ? await Notification.insertMany(notifDocs) : [];

  // Cập nhật lại createdAt khớp thời điểm hành động gốc
  if (notifications.length > 0) {
    await Notification.collection.bulkWrite(
      notifications.map((doc, index) => ({
        updateOne: {
          filter: { _id: doc._id },
          update: {
            $set: {
              createdAt: notifTimestamps[index],
              updatedAt: notifTimestamps[index],
            },
          },
        },
      })),
    );
  }

  // 3. Tạo 7 báo cáo mẫu: 4 pending, 2 resolved (ẩn bài), 1 rejected
  const reportStatuses = [
    'pending',
    'pending',
    'pending',
    'pending',
    'resolved',
    'resolved',
    'rejected',
  ];

  const activeMembers = users.filter((u) => u.role === 'member' && u.status === 'active');
  const candidatePosts = posts.filter((p) => !lanId || String(p.author) !== lanId);
  const targetPosts = pickMany(
    candidatePosts.length >= reportStatuses.length ? candidatePosts : posts,
    Math.min(reportStatuses.length, posts.length),
  );

  const reportDocs = [];
  const resolvedPostIds = [];

  targetPosts.forEach((post, index) => {
    const validReporters = activeMembers.filter((u) => String(u._id) !== String(post.author));
    if (validReporters.length === 0) return;

    const reporter = pick(validReporters);
    const status = reportStatuses[index];

    reportDocs.push({
      reporter: reporter._id,
      post: post._id,
      reason: QUICK_REASONS[index % QUICK_REASONS.length],
      status,
    });

    if (status === 'resolved') {
      resolvedPostIds.push(post._id);
    }
  });

  const reports = reportDocs.length > 0 ? await Report.insertMany(reportDocs) : [];

  if (resolvedPostIds.length > 0) {
    await Post.updateMany({ _id: { $in: resolvedPostIds } }, { $set: { hidden: true } });
  }

  return { notifications, reports };
};