# Noma – Nhật ký du lịch (mạng xã hội mini)

**Noma** cắt từ *nomad* (người du mục, người sống xê dịch): một cộng đồng nhỏ cho những ai thích đi,
ghi lại từng chuyến đi bằng ảnh, địa điểm, chi phí, và theo dõi hành trình của nhau.

Bài tập lớn cuối kỳ môn Lập trình Web – Đề 5.
React (Vite) + React Router + Redux Toolkit + Tailwind · Node.js + Express · MongoDB.

## Cấu trúc

```
client/                 React (Vite)
  src/
    components/common/  component dùng chung (TV1)
    contexts/           AuthContext (TV2), ThemeContext (TV1)
    features/           code theo nghiệp vụ, VD features/feed, features/notifications
    hooks/              custom hook
    layouts/            MainLayout, AuthLayout, AdminLayout
    pages/              mỗi trang một file, đã ghi sẵn người phụ trách
    services/api.js     axios instance dùng chung
    store/              Redux store (TV4)
server/                 Express
  src/
    config/db.js        kết nối MongoDB
    controllers/  models/  services/  validators/
    middlewares/        errorHandler (lỗi tập trung), auth (TV2)
    routes/             mỗi tài nguyên một file, đã gắn sẵn trong routes/index.js
    seeds/seed.js       dữ liệu mẫu (TV3)
  uploads/              ảnh upload
```

## Cài đặt và chạy

Yêu cầu: Node.js 20 trở lên, MongoDB (cài local hoặc dùng MongoDB Atlas).

```bash
# Server
cd server
cp .env.example .env      # điền MONGODB_URI, JWT_SECRET
npm install
npm run dev               # http://localhost:5000/api/health

# Client (mở terminal khác)
cd client
cp .env.example .env
npm install
npm run dev               # http://localhost:5173
```

Nạp dữ liệu mẫu: `cd server && npm run seed`

## Tài khoản demo

| Vai trò | Email | Mật khẩu |
| --- | --- | --- |
| Admin | (điền sau khi làm seed) | |
| Thành viên | | |

## Quy tắc làm việc

- Route API chưa làm trả về **501** kèm tên người phụ trách. Làm route nào thì xóa dòng `notImplemented(...)` trong file route của mình.
- Trang React chưa làm hiện khung "Phụ trách: TVx". Làm trang nào thì sửa file trang đó, không cần đụng vào `App.jsx`.
- Mỗi chức năng một nhánh `feature/<ten-chuc-nang>`, mở Pull Request vào `develop`, có ít nhất 1 người review rồi mới merge. Cuối tuần merge `develop` vào `main`.
- Commit nhỏ, message dạng `feat(posts): upload nhiều ảnh`, `fix(feed): cleanup observer`.
- Tự commit bằng tài khoản Git của mình. Không commit `.env`, `node_modules`.
- Chạy `npm run lint` trong `client` trước khi mở PR (ESLint đã chặn `var`, bắt `const`, arrow function).
- Server dùng Express 5: lỗi trong hàm `async` tự chuyển xuống `errorHandler`, chỉ cần `throw new AppError('...', 403)`.

## Giao diện (TV1)

Thiết kế trên Figma: [Noma — UI Design](https://www.figma.com/design/UKDhWyTNBQuLSZPeP1wyDO) (logo, bảng màu, trang chủ, chi tiết nhật ký, trang cá nhân).

Màu và font khai báo trong `client/src/index.css`, đúng theo biến trong Figma:

| Class | Figma | Dùng cho |
| --- | --- | --- |
| `bg-page` | sand/50 `#FAF7F2` | nền trang |
| `bg-surface` | white | nền thẻ |
| `text-ink` | navy/900 `#0B1F3A` | chữ chính |
| `text-muted` | neutral/muted `#6E6A64` | chữ phụ |
| `border-line` | neutral/border `#ECE6DC` | đường kẻ, viền thẻ |
| `navy-900/700/500/100` | navy/* | xanh dương thẳm |
| `desert-600/500/300/100` | desert/* | cam sa mạc: nút "Viết nhật ký", địa điểm, lượt thích |
| `font-display` | Fraunces SemiBold | tiêu đề bài viết, tên trang |

`page`, `surface`, `ink`, `muted`, `line` tự đổi màu khi sang giao diện tối.

Chế độ sáng/tối:

```jsx
import { useTheme } from '../contexts/ThemeContext';
import ThemeToggle from '../components/common/ThemeToggle';

const { theme, isDark, toggleTheme, setTheme } = useTheme();
<ThemeToggle /> // nút chuyển sáng/tối có sẵn
```

Lưu một giá trị vào localStorage: `const [value, setValue] = useLocalStorage('key', giaTriMacDinh);` (`client/src/hooks/useLocalStorage.js`).

## Phân công

| | Mảng phụ trách |
| --- | --- |
| TV1 | Giao diện chung (UI/UX), Trang cá nhân |
| TV2 | Xác thực, phân quyền, Theo dõi |
| TV3 | Bài viết, Tìm kiếm, script seed |
| TV4 | Bảng tin, Thích, Bình luận, Redux store |
| TV5 | Thông báo, Báo cáo vi phạm, Admin, deploy |
