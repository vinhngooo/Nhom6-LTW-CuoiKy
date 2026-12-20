# Noma – Nhật ký du lịch

**Noma** (cắt từ *nomad*, người du mục) là một mạng xã hội nhỏ cho người thích đi: ghi lại từng chuyến đi
bằng ảnh, địa điểm, ngày đi, chi phí, và theo dõi hành trình của nhau.

Bài tập lớn cuối kỳ môn Lập trình Web – Đề 5 – Nhóm 6.

- Thiết kế: [Noma — UI Design (Figma)](https://www.figma.com/design/UKDhWyTNBQuLSZPeP1wyDO)
- Client: Vercel · Server: Render (`https://noma-server.onrender.com`) · Database: MongoDB Atlas

## Mục lục

- [Tính năng](#tính-năng)
- [Công nghệ](#công-nghệ)
- [Chạy trên máy](#chạy-trên-máy)
- [Tài khoản demo](#tài-khoản-demo)
- [Cấu trúc thư mục](#cấu-trúc-thư-mục)
- [API](#api)
- [Deploy](#deploy)
- [Giao diện](#giao-diện)
- [Quy ước làm việc](#quy-ước-làm-việc)
- [Phân công](#phân-công)

## Tính năng

**Khách (chưa đăng nhập)**
- Trang Khám phá: xem các bài viết công khai mới nhất, cuộn vô hạn.
- Tìm kiếm theo từ khoá (tiêu đề, nội dung, địa điểm), lọc theo địa điểm và hashtag.
- Xem chi tiết bài viết, bình luận và trang cá nhân của thành viên.

**Thành viên**
- Đăng ký, đăng nhập bằng JWT; tài khoản bị khoá không đăng nhập được.
- Viết, sửa, xoá nhật ký: tiêu đề, nội dung, tối đa 6 ảnh (mỗi ảnh ≤ 5 MB), địa điểm, ngày đi, chi phí, hashtag,
  chế độ hiển thị *Công khai* hoặc *Chỉ người theo dõi*.
- Thích, bình luận, trả lời bình luận.
- Theo dõi / bỏ theo dõi, xem danh sách người theo dõi và đang theo dõi, gợi ý người nên theo dõi.
- Bảng tin gồm bài của mình và của những người mình theo dõi, cuộn vô hạn.
- Thông báo khi có người thích, bình luận, trả lời hoặc theo dõi mình; đếm số chưa đọc, tự cập nhật mỗi 30 giây.
- Trang cá nhân: thống kê, lưới bài viết, bản đồ những nơi đã đi (Leaflet + OpenStreetMap), sửa hồ sơ và ảnh đại diện.
- Báo cáo bài viết vi phạm.
- Giao diện sáng / tối.

**Quản trị viên** (`/admin`)
- Xử lý báo cáo vi phạm: chấp nhận (ẩn bài viết) hoặc bác bỏ.
- Quản lý thành viên: khoá / mở khoá tài khoản.
- Thống kê các địa điểm được nhắc đến nhiều nhất.

## Công nghệ

| Phần | Công nghệ |
| --- | --- |
| Client | React 19, Vite 6, React Router 7, Redux Toolkit, Tailwind CSS 4, Axios, React Leaflet |
| Server | Node.js 20+, Express 5, Mongoose 8, JWT, bcryptjs, express-validator, Multer |
| Lưu trữ | MongoDB (dữ liệu + ảnh upload qua GridFS) |

## Chạy trên máy

Yêu cầu: **Node.js 20 trở lên** và **MongoDB** (cài local hoặc dùng MongoDB Atlas).

**1. Server**

```bash
cd server
cp .env.example .env
npm install
npm run seed      # tuỳ chọn: nạp dữ liệu mẫu (xoá sạch database hiện tại)
npm run dev       # http://localhost:5000/api/health
```

**2. Client** (mở terminal khác)

```bash
cd client
cp .env.example .env
npm install
npm run dev       # http://localhost:5173
```

Khi chạy dev, Vite chuyển các request `/api` và `/uploads` sang `http://localhost:5000` (xem `client/vite.config.js`),
nên không cần cấu hình CORS.

**Biến môi trường của server** (`server/.env`)

| Biến | Ý nghĩa | Ví dụ |
| --- | --- | --- |
| `PORT` | Cổng chạy server | `5000` |
| `NODE_ENV` | `development` hoặc `production` | `development` |
| `MONGODB_URI` | Chuỗi kết nối MongoDB | `mongodb://127.0.0.1:27017/noma` |
| `JWT_SECRET` | Khoá ký token, đặt chuỗi dài và bí mật | |
| `JWT_EXPIRES_IN` | Thời hạn token | `1d` |
| `CLIENT_URL` | Domain client được gọi API (CORS), nhiều domain cách nhau dấu phẩy | `http://localhost:5173` |

Client chỉ có một biến `VITE_API_URL`, để nguyên `/api` cả khi chạy dev lẫn khi deploy.

**Các lệnh khác**

| Thư mục | Lệnh | Tác dụng |
| --- | --- | --- |
| `server` | `npm start` | Chạy server không tự reload (dùng khi deploy) |
| `server`, `client` | `npm run lint` | Kiểm tra code bằng ESLint |
| `client` | `npm run build` | Build ra thư mục `dist` |
| `client` | `npm run preview` | Xem thử bản build |

## Tài khoản demo

Có sau khi chạy `npm run seed` trong `server`. Lệnh này **xoá toàn bộ database** đang trỏ tới rồi nạp lại dữ liệu mẫu,
nên đừng chạy khi `MONGODB_URI` đang trỏ vào database thật.

| Vai trò | Email | Mật khẩu |
| --- | --- | --- |
| Quản trị viên | `admin@noma.vn` | `123456` |
| Thành viên | `lan@noma.vn` | `123456` |
| Tài khoản bị khoá (để thử mở khoá) | `khoa@noma.vn` | `123456` |

Ngoài ra còn 10 thành viên khác, cùng mật khẩu `123456`: `quan`, `ha`, `huy`, `anh`, `nam`, `mai`, `long`, `linh`,
`chau`, `kiet` (thêm đuôi `@noma.vn`).

## Cấu trúc thư mục

```
client/                     React (Vite)
  src/
    App.jsx                 cây route
    components/common/      component dùng chung: Button, Modal, Avatar, TextField, ProtectedRoute, AdminRoute...
    components/layout/      thanh điều hướng, sidebar, header mobile, footer
    contexts/               AuthContext, ThemeContext, ToastContext
    features/               code theo nghiệp vụ: feed, posts, follows, notifications, profile, reports
    hooks/                  useFetch, useInfiniteScroll, useLocalStorage, useCurrentUser
    layouts/                MainLayout, AuthLayout, AdminLayout
    pages/                  mỗi trang một file, chia thư mục theo nghiệp vụ
    services/api.js         axios instance dùng chung (tự gắn token)
    store/                  Redux store (feed, notifications)
    utils/                  assetUrl, formatTime, formatNumber
  vercel.json               cấu hình rewrite khi deploy lên Vercel
server/                     Express
  src/
    app.js, server.js       khởi tạo app, kết nối DB, lắng nghe cổng
    config/db.js            kết nối MongoDB
    routes/                 mỗi tài nguyên một file, gắn vào routes/index.js
    controllers/            xử lý request
    models/                 User, Post, Comment, Like, Follow, Notification, Report
    services/               lưu ảnh (GridFS), lượt thích, tạo thông báo
    middlewares/            xác thực, quyền xem/sửa bài, upload ảnh, validate, xử lý lỗi tập trung
    validators/             luật kiểm tra dữ liệu (express-validator)
    seeds/                  script và dữ liệu mẫu
  uploads/                  chỉ còn dùng cho ảnh cũ khi chạy local
```

## API

Tất cả nằm dưới `/api`. 🔒 là cần đăng nhập (header `Authorization: Bearer <token>`), 👑 là chỉ quản trị viên.

| Nhóm | Endpoint |
| --- | --- |
| Hệ thống | `GET /health` |
| Xác thực | `POST /auth/register` · `POST /auth/login` · 🔒 `GET /auth/me` |
| Bài viết | `GET /posts?q=&location=&hashtag=&page=&limit=` · `GET /posts/:id` · 🔒 `POST /posts` · 🔒 `PUT /posts/:id` (chủ bài) · 🔒 `DELETE /posts/:id` (chủ bài hoặc admin) |
| Thích | 🔒 `POST /posts/:postId/likes` · 🔒 `DELETE /posts/:postId/likes` |
| Bình luận | `GET /posts/:postId/comments` · 🔒 `POST /posts/:postId/comments` · 🔒 `DELETE /comments/:id` |
| Bảng tin | 🔒 `GET /feed?page=&limit=` |
| Người dùng | `GET /users/:id` · `GET /users/:id/posts` · `GET /users/:id/stats` · `GET /users/:id/places` · `GET /users/:id/followers` · `GET /users/:id/following` · 🔒 `PATCH /users/me` · 🔒 `PATCH /users/me/avatar` |
| Theo dõi | 🔒 `POST /follows` · 🔒 `GET /follows/suggestions` · 🔒 `GET /follows/:userId` · 🔒 `DELETE /follows/:userId` |
| Thông báo | 🔒 `GET /notifications` · 🔒 `GET /notifications/unread-count` · 🔒 `PATCH /notifications/read-all` · 🔒 `PATCH /notifications/:id/read` |
| Báo cáo | 🔒 `POST /reports` |
| Quản trị | 👑 `GET /admin/reports` · 👑 `PATCH /admin/reports/:id` · 👑 `GET /admin/users` · 👑 `PATCH /admin/users/:id/lock` · 👑 `GET /admin/stats/locations` |

Ảnh upload được phục vụ ở `/uploads/posts/<tên>` và `/uploads/avatars/<tên>` (ngoài `/api`).

## Deploy

Client lên **Vercel**, server lên **Render**, database dùng **MongoDB Atlas**.

**MongoDB Atlas**: vào *Network Access*, thêm `0.0.0.0/0` (Render không có IP cố định).

**Render** (Web Service)

| Mục | Giá trị |
| --- | --- |
| Root Directory | `server` |
| Build Command | `npm install` |
| Start Command | `npm start` |
| Environment | `MONGODB_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN=1d`, `NODE_ENV=production`, `CLIENT_URL=https://<app>.vercel.app` |

Không cần đặt `PORT`, Render tự cấp. `CLIENT_URL` ghi đúng domain Vercel, không có `/` ở cuối.
Kiểm tra bằng cách mở `https://<api>.onrender.com/api/health`.

**Vercel**

| Mục | Giá trị |
| --- | --- |
| Root Directory | `client` |
| Framework Preset | Vite (build `npm run build`, output `dist`) |
| Environment | Không cần đặt gì |

`client/vercel.json` chuyển `/api/...` và `/uploads/...` sang `https://noma-server.onrender.com`, mọi đường dẫn khác
về `index.html` (để F5 ở trang con không bị 404). Vì client và server cùng domain qua Vercel nên không vướng CORS.
Đổi server thì sửa domain trong file này.

Nếu đặt `VITE_API_URL` trỏ thẳng sang Render thay vì `/api`, thì `CLIENT_URL` trên Render phải có domain Vercel,
và mỗi lần đổi biến phải **Redeploy**.

**Lưu ảnh**: ảnh bài viết và ảnh đại diện lưu trong MongoDB bằng GridFS (`server/src/services/imageStorage.service.js`),
không ghi ra ổ đĩa, vì ổ đĩa Render bản miễn phí bị xoá mỗi lần server khởi động lại (deploy lại, hoặc tự tắt sau
khoảng 15 phút không ai dùng). Atlas bản miễn phí có 512 MB cho cả database. Ở client, đường dẫn ảnh từ server
luôn đi qua `assetUrl()` (`client/src/utils/assetUrl.js`).

## Giao diện

Màu và font khai báo trong `client/src/index.css`, khớp với biến trong Figma:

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

`page`, `surface`, `ink`, `muted`, `line` tự đổi màu ở giao diện tối. Dùng chế độ sáng/tối trong component:

```jsx
import { useTheme } from '../contexts/ThemeContext';
import ThemeToggle from '../components/common/ThemeToggle';

const { theme, isDark, toggleTheme, setTheme } = useTheme();
<ThemeToggle /> // nút chuyển sáng/tối có sẵn
```

## Quy ước làm việc

- Mỗi chức năng một nhánh `feature/<ten-chuc-nang>`, mở Pull Request vào `main`, có ít nhất 1 người review rồi mới merge.
- Commit nhỏ, message dạng `feat(posts): upload nhiều ảnh`, `fix(feed): cleanup observer`.
- Tự commit bằng tài khoản Git của mình. Không commit `.env`, `node_modules`.
- Chạy `npm run lint` trước khi mở PR.
- Server dùng Express 5: lỗi trong hàm `async` tự chuyển xuống `errorHandler`, chỉ cần `throw new AppError('...', 403)`.
- Route mới thêm vào file route của tài nguyên tương ứng; route lồng (`/posts/:postId/...`) phải khai báo trước `/posts`
  trong `routes/index.js`.

## Phân công

| Thành viên | Mảng phụ trách |
| --- | --- |
| TV1 | Giao diện chung (UI/UX), trang cá nhân |
| TV2 | Xác thực, phân quyền, theo dõi |
| TV3 | Bài viết, tìm kiếm, dữ liệu mẫu |
| TV4 | Bảng tin, thích, bình luận, Redux store |
| TV5 | Thông báo, báo cáo vi phạm, quản trị, deploy |
