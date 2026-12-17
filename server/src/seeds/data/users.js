// TODO TV2 điền: tối thiểu 10 user (users[0] là admin@noma.vn), kèm quan hệ theo dõi - DONE
import User from '../../models/User.js';
import Follow from '../../models/Follow.js';
import { pickMany, randomInt } from '../random.js';

const PEOPLE = [
  ['Quản trị Noma', 'admin@noma.vn', 'admin', 'Người giữ cho Noma sạch đẹp.'],
  ['Nguyễn Thị Lan', 'lan@noma.vn', 'member', 'Mê núi rừng Tây Bắc, mùa nào cũng muốn đi.'],
  ['Trần Minh Quân', 'quan@noma.vn', 'member', 'Phượt xe máy, thích săn mây ở Đà Lạt.'],
  ['Lê Thu Hà', 'ha@noma.vn', 'member', 'Ghi lại mỗi chuyến đi bằng ảnh phim.'],
  ['Phạm Gia Huy', 'huy@noma.vn', 'member', 'Biển đảo là nhà, Côn Đảo là nơi quay lại nhiều nhất.'],
  ['Võ Ngọc Anh', 'anh@noma.vn', 'member', 'Ăn cho hết phố cổ Hội An.'],
  ['Đặng Hoàng Nam', 'nam@noma.vn', 'member', 'Đi bụi một mình, cắm trại cuối tuần.'],
  ['Bùi Thanh Mai', 'mai@noma.vn', 'member', 'Thích homestay nhỏ và những buổi sáng yên tĩnh.'],
  ['Hoàng Đức Long', 'long@noma.vn', 'member', 'Leo núi, trekking và chụp ảnh bình minh.'],
  ['Phan Khánh Linh', 'linh@noma.vn', 'member', 'Mỗi năm một chuyến nước ngoài, năm nay là Nhật Bản.'],
  ['Đỗ Bảo Châu', 'chau@noma.vn', 'member', 'Review quán cà phê view đẹp khắp Việt Nam.'],
  ['Ngô Tuấn Kiệt', 'kiet@noma.vn', 'member', 'Đi tiết kiệm nhưng chơi hết mình.'],
  ['Trần Văn Khoa', 'khoa@noma.vn', 'member', 'Tài khoản dùng để demo bị khoá.'],
];

export const seedUsers = async () => {
  // Băm mật khẩu một lần rồi dùng chung cho mọi tài khoản mẫu
  const passwordHash = await User.hashPassword('123456');

  return User.insertMany(
    PEOPLE.map(([name, email, role, bio], i) => ({
      name,
      email,
      role,
      bio,
      passwordHash,
      // Vài người không có ảnh để giao diện hiện chữ cái đầu
      avatar: i % 3 === 2 ? '' : `https://i.pravatar.cc/300?img=${i + 5}`,
      status: email === 'khoa@noma.vn' ? 'locked' : 'active',
    })),
  );
};

// Mỗi thành viên theo dõi 3 đến 6 người khác; lan@noma.vn theo dõi 6 người để bảng tin có bài
export const seedFollows = async (users) => {
  const members = users.filter((u) => u.role === 'member');
  const pairs = [];

  members.forEach((u) => {
    const count = u.email === 'lan@noma.vn' ? 6 : randomInt(3, 6);
    const others = members.filter((v) => !v._id.equals(u._id));
    pickMany(others, count).forEach((v) => {
      pairs.push({ follower: u._id, following: v._id });
    });
  });

  return Follow.insertMany(pairs);
};