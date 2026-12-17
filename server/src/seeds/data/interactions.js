import Like from '../../models/Like.js';
import Comment from '../../models/Comment.js';
import Post from '../../models/Post.js';
import { pick, pickMany, random, randomInt } from '../random.js';

const SAMPLE_COMMENTS = [
  'Ảnh đẹp quá bạn ơi, nhìn mê luôn!',
  'Mình cũng đang lên kế hoạch đi chỗ này tháng tới.',
  'Cho mình xin địa chỉ quán ăn ngon gần đây với ạ.',
  'Góc chụp xịn thật sự, màu ảnh rất chill.',
  'Cảm ơn bạn đã chia sẻ kinh nghiệm chi tiết nha!',
  'Đường đi lên đây có khó không bạn?',
  'Chỗ này mùa nào đẹp nhất vậy bạn ơi?',
  'Lưu lại ngay để dành cuối năm đi cùng hội bạn.',
  'Chi phí như này là quá hợp lý cho một chuyến đi!',
  'Nhìn bình yên quá, chỉ muốn xách balo lên và đi ngay.',
  'Hôm mình đi trời hơi mưa, tiếc quá chưa săn được mây.',
  'Ở đây buổi tối có chỗ nào chơi vui không bạn?',
  'Review có tâm quá, tặng bạn 1 tim nè!',
  'Mình mới đi tuần trước xong, công nhận đồ ăn ngon thật.',
  'Bức thứ 2 nhìn như tranh vẽ luôn ấy.',
  'Bạn đi tự túc hay theo tour thế?',
  'Khách sạn bạn ở view có đẹp như ảnh không?',
  'Nhất định phải quay lại nơi này thêm một lần nữa.',
  'Xem bài xong lại thấy nhớ chuyến đi hồi hè.',
  'Cảnh đẹp thế này đi một mình cũng thấy đáng.',
];

const SAMPLE_REPLIES = [
  'Cảm ơn bạn nhiều nha!',
  'Mùa thu đi là đẹp nhất đó bạn ơi.',
  'Đường khá dễ đi, xe máy chạy thoải mái nhé.',
  'Mình đi tự túc hoàn toàn nha, chủ động thời gian hơn.',
  'Để mình nhắn tin gửi bạn list quán ăn mình đã thử nhé!',
  'Chúc bạn có chuyến đi thật vui vẻ!',
  'Công nhận luôn bạn ạ, không khí trên đó thích lắm.',
];

export const seedLikesAndComments = async (users, posts) => {
  const likesToInsert = [];
  const commentsToInsert = [];
  const repliesToInsert = [];

  for (const post of posts) {
    const eligibleUsers = users.filter((u) => String(u._id) !== String(post.author));
    const likers = pickMany(eligibleUsers, randomInt(0, Math.min(10, eligibleUsers.length)));
    for (const user of likers) {
      likesToInsert.push({ user: user._id, post: post._id });
    }

    const commentCount = randomInt(0, 5);
    const postTime = new Date(post.createdAt).getTime();

    for (let i = 0; i < commentCount; i++) {
      const commenter = pick(users);
      const commentTime = new Date(postTime + randomInt(5, 3000) * 60 * 1000);
      commentsToInsert.push({
        post: post._id,
        author: commenter._id,
        content: pick(SAMPLE_COMMENTS),
        parentComment: null,
        createdAt: commentTime,
      });
    }
  }

  const likes = await Like.insertMany(likesToInsert);
  const rootComments = await Comment.insertMany(commentsToInsert);

  for (const root of rootComments) {
    if (random() < 0.35) {
      const replyNum = randomInt(1, 2);
      const rootTime = new Date(root.createdAt).getTime();
      for (let i = 0; i < replyNum; i++) {
        const replier = pick(users);
        repliesToInsert.push({
          post: root.post,
          author: replier._id,
          content: pick(SAMPLE_REPLIES),
          parentComment: root._id,
          createdAt: new Date(rootTime + randomInt(5, 600) * 60 * 1000),
        });
      }
    }
  }

  const replies = repliesToInsert.length > 0 ? await Comment.insertMany(repliesToInsert) : [];
  const allComments = [...rootComments, ...replies];

  if (allComments.length > 0) {
    await Comment.collection.bulkWrite(
      allComments.map((c) => ({
        updateOne: {
          filter: { _id: c._id },
          update: { $set: { createdAt: c.createdAt } },
        },
      })),
    );
  }

  const likeMap = new Map();
  const commentMap = new Map();
  for (const l of likes) {
    const k = String(l.post);
    likeMap.set(k, (likeMap.get(k) || 0) + 1);
  }
  for (const c of allComments) {
    const k = String(c.post);
    commentMap.set(k, (commentMap.get(k) || 0) + 1);
  }

  await Post.bulkWrite(
    posts.map((p) => {
      const k = String(p._id);
      return {
        updateOne: {
          filter: { _id: p._id },
          update: {
            $set: {
              likeCount: likeMap.get(k) || 0,
              commentCount: commentMap.get(k) || 0,
            },
          },
        },
      };
    }),
  );

  return { likes, comments: allComments };
};
