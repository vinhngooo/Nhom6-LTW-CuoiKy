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
  uploads/              chỉ còn dùng cho ảnh cũ khi chạy local, ảnh mới lưu trong MongoDB (GridFS)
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

## Deploy (TV5)

Client lên **Vercel**, server lên **Render**, database dùng **MongoDB Atlas**.

**MongoDB Atlas**: Network Access → thêm `0.0.0.0/0` (Render không có IP cố định).

**Render** (Web Service)

| Mục | Giá trị |
| --- | --- |
| Root Directory | `server` |
| Build Command | `npm install` |
| Start Command | `npm start` |
| Environment | `MONGODB_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN=1d`, `NODE_ENV=production`, `CLIENT_URL=https://<app>.vercel.app` |

Không cần đặt `PORT`, Render tự cấp. `CLIENT_URL` ghi đúng domain Vercel, không có `/` ở cuối (nhiều domain thì cách nhau dấu phẩy).
Kiểm tra: mở `https://<api>.onrender.com/api/health`.

**Vercel**

| Mục | Giá trị |
| --- | --- |
| Root Directory | `client` |
| Framework Preset | Vite (build `npm run build`, output `dist`) |
| Environment | Không cần đặt `VITE_API_URL` |

`client/vercel.json` chuyển `/api/...` và `/uploads/...` sang server `https://noma-server.onrender.com`, còn lại về `index.html` (để F5 ở `/profile/...` không bị 404). Đổi server thì sửa domain trong file này.
Vì client và server cùng domain qua Vercel nên không vướng CORS. Nếu vẫn đặt `VITE_API_URL` trỏ thẳng sang Render thì `CLIENT_URL` trên Render phải có domain Vercel, và đổi giá trị thì phải **Redeploy**.
Ảnh upload được ghép domain server qua `assetUrl()` (`client/src/utils/assetUrl.js`), ai hiển thị ảnh từ server thì dùng hàm này.

Ảnh upload (ảnh bài viết, ảnh đại diện) lưu trong MongoDB bằng GridFS (`server/src/services/imageStorage.service.js`), không lưu ra ổ đĩa: ổ đĩa Render bản miễn phí bị xoá mỗi khi server khởi động lại (deploy lại, hoặc tự tắt sau khoảng 15 phút không ai dùng). Đường dẫn ảnh vẫn là `/uploads/posts/...` và `/uploads/avatars/...`. Atlas bản miễn phí có 512 MB cho cả database, mỗi ảnh tối đa 5 MB.

## Tài khoản demo

Sau khi chạy `cd server && npm run seed` (lệnh này xoá toàn bộ database đang dùng rồi nạp lại dữ liệu mẫu):

| Vai trò | Email | Mật khẩu |
| --- | --- | --- |
| Admin | admin@noma.vn | 123456 |
| Thành viên | lan@noma.vn | 123456 |
| Tài khoản bị khoá (demo mở khoá) | khoa@noma.vn | 123456 |

Ngoài ra có 10 thành viên khác (`quan@`, `ha@`, `huy@`, `anh@`, `nam@`, `mai@`, `long@`, `linh@`, `chau@`, `kiet@` + `noma.vn`), cùng mật khẩu `123456`.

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
