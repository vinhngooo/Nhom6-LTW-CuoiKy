# Noma: kế hoạch hoàn thiện, phần của TV5 – Thông báo, Báo cáo, Admin, Deploy

> File dành riêng cho **TV5**. Mục 1 đến 7 là bối cảnh chung của cả nhóm (giống nhau ở 4 file), **mục 8 là việc của bạn**.

## 0. Hướng dẫn cho người nhận file

1. Mở repo `vinhngooo/Nhom6-LTW-CuoiKy` trong công cụ AI bạn dùng (Cursor, Copilot...), hoặc dán nguyên file này vào khung chat.
2. Gõ: **"Đọc kỹ file kế hoạch này. Làm lần lượt từng việc ở mục 8, mỗi việc một nhánh hoặc một commit nhỏ. Hỏi tôi trước khi push hoặc mở PR."**
3. Tự commit bằng **tài khoản Git của chính bạn** (kiểm tra bằng `git config user.name` và `git config user.email`). Thầy chấm theo tên người commit trên GitHub.
4. Mục 1 đến 7 là bối cảnh chung, giống nhau ở cả 4 file. Mục 8 là phần việc riêng của bạn.

---

## 1. Bối cảnh dự án (AI đọc kỹ phần này trước khi sửa code)

**Noma**: mạng xã hội nhật ký du lịch, bài tập lớn môn Lập trình Web (Đề 5).

- Client: React 19 + Vite 6 + React Router 7 + Redux Toolkit + Tailwind CSS 4 (thư mục `client/`)
- Server: Node 20 + Express 5 + Mongoose 8 + MongoDB, JWT, Multer, express-validator (thư mục `server/`)
- Cả hai dùng ES module (`import`/`export`), arrow function, `const`, async/await. Không dùng `var`, không dùng `.then()`.

Chạy local:

```bash
cd server && cp .env.example .env && npm install && npm run dev   # http://localhost:5000/api/health
cd client && cp .env.example .env && npm install && npm run dev   # http://localhost:5173
```

Vite proxy `/api` và `/uploads` sang cổng 5000, nên client gọi `api.get('/posts')` là đủ.

### Phân công

| | Mảng phụ trách | GitHub |
| --- | --- | --- |
| TV1 | Giao diện chung (design system, layout), Trang cá nhân, Bản đồ đã đi | vinhngooo |
| TV2 | Xác thực, phân quyền, Theo dõi | tiennhuyen579-coder |
| TV3 | Bài viết (đăng, sửa, xoá, chi tiết), Khám phá, Tìm kiếm, script seed | HOANGHAINGUYEN-27 |
| TV4 | Bảng tin, Thích, Bình luận, Redux store | LIGLE30 |
| TV5 | Thông báo, Báo cáo vi phạm, Trang quản trị, Deploy | TranDoanVietCuong |

### Cây thư mục quan trọng

```
client/src/
  App.jsx                    cây route (đã chốt, KHÔNG cần sửa)
  main.jsx                   bọc Provider
  services/api.js            axios dùng chung, tự gắn token, gặp 401 thì phát sự kiện 'auth:unauthorized'
  contexts/AuthContext.jsx   useAuth() -> { user, loading, login, register, logout, updateUser }       (TV2)
  contexts/ThemeContext.jsx  useTheme() -> { theme, isDark, toggleTheme, setTheme }                     (TV1)
  contexts/ToastContext.jsx  useToast() -> { success(msg), error(msg), info(msg) }                      (TV1)
  components/common/         Button, TextField, Modal, Avatar, EmptyState, Spinner, icons...            (TV1)
  components/layout/         NavBar, AccountMenu, NotificationSlot (chỗ chừa cho TV5)...                (TV1)
  features/<nghiệp vụ>/      code theo nghiệp vụ: profile (TV1), follows (TV2), feed (TV4), reports (TV5)
  hooks/useFetch.js          useFetch(url) -> { data, loading, error }; url = null thì không gọi
  utils/formatNumber.js      formatCount(1250) "1,2k" · formatMoney(2500000) "2,5 triệu" · formatMonthYear(date) "11/2026"
  pages/                     mỗi trang một file, trang chưa làm đang hiện khung "Phụ trách: TVx"
server/src/
  routes/index.js            đã gắn sẵn mọi router, KHÔNG cần sửa
  middlewares/               auth (authenticate, authorize), optionalAuth, canViewPost, validate,
                             postOwnerOrAdmin, uploadPostImages, uploadAvatar, errorHandler
  models/                    User, Follow, Post, Notification, Report (+ Like, Comment sau khi PR #26 merge)
  services/notification.service.js   createNotification(...)                                           (TV5)
  utils/AppError.js          throw new AppError('Thông báo lỗi', 403)
  utils/placeCoords.js       findPlaceCoords('Phố cổ Hội An') -> { name: 'Hội An', lat, lng } hoặc null   (TV1)
  seeds/seed.js              script dữ liệu mẫu (TV3 điều phối)
```

### Các trang (route) đã chốt trong `App.jsx`

| Đường dẫn | Trang | Ai làm | Tình trạng |
| --- | --- | --- | --- |
| `/` | ExplorePage (Khám phá) | TV3 | **chưa làm** |
| `/search` | SearchPage | TV3 | **chưa làm** |
| `/posts/:id` | PostDetailPage | TV3 (+ gắn component của TV4, TV5) | **chưa làm** |
| `/posts/new` | PostCreatePage (cần đăng nhập) | TV3 | **chưa làm** |
| `/posts/:id/edit` | PostEditPage (cần đăng nhập) | TV3 | **chưa làm** |
| `/feed` | FeedPage (cần đăng nhập) | TV4 | ở PR #26, đang xung đột |
| `/notifications` | NotificationsPage (cần đăng nhập) | TV5 | ở PR #32 |
| `/admin`, `/admin/users`, `/admin/stats` | Trang quản trị (chỉ admin) | TV5 | ở PR #32 |
| `/users/:id`, `/settings/profile` | Trang cá nhân, sửa hồ sơ | TV1 | xong |
| `/login`, `/register` | Đăng nhập, đăng ký | TV2 | xong |

---

## 2. Tình trạng repo (cập nhật 16/12/2026)

**Đã có trên `main`:** xác thực + phân quyền (TV2), theo dõi (TV2), API bài viết (TV3), toàn bộ design system + layout + trang cá nhân + bản đồ (TV1), API thông báo / báo cáo / admin (TV5).

**PR đang mở:**

| PR | Người | Nội dung | Merge được chưa |
| --- | --- | --- | --- |
| #32 `feature/tv5-frontend` | TV5 | Giao diện Thông báo, Báo cáo, Admin | Không xung đột, nhưng **có lỗi phải sửa trước** (xem phần TV5) |
| #18 `feature/eslint-rules` | TV2 | Luật ESLint cho client + server | Không xung đột, nhưng **`npm run lint` báo 1 lỗi** (xem phần TV2) |
| #26 `feature/feed-like-comment` | TV4 | Bảng tin, Thích, Bình luận, Redux (chứa luôn #21, #25) | **Xung đột** ở `client/package.json`, `client/package-lock.json`, `client/src/main.jsx` |
| #21, #25 | TV4 | Hai bước trước của #26 | Nằm trọn trong #26. Merge #26 xong thì GitHub thường tự đánh dấu 2 PR này đã merge, nếu không thì đóng tay |

Đã thử gộp cả 3 PR vào một bản nháp: client build được, server khởi động được, server lint sạch. Client lint chỉ báo đúng lỗi ở PR #18.

**Chưa có ai làm:** 5 trang của TV3, script seed, deploy, nối thông báo khi theo dõi.

---

## 3. Quy ước bắt buộc (AI phải tuân theo)

### Git

- Mỗi việc một nhánh `feature/<ten-viec>` tách từ `main` mới nhất (`git fetch origin && git checkout -b feature/xxx origin/main`). Repo **không có nhánh `develop`**, PR mở thẳng vào `main`.
- Commit nhỏ, message dạng `feat(posts): trang đăng bài`, `fix(admin): dùng trạng thái rejected`.
- Trước khi mở PR: `git merge origin/main`, rồi chạy `cd client && npm run lint && npm run build`. Sau khi PR #18 vào `main` thì chạy thêm `cd server && npm run lint`. Phải **0 lỗi** mới mở PR.
- Không commit `.env`, `node_modules`, `dist`, ảnh trong `server/uploads/`.
- Chỉ sửa file của mình. Cần sửa file người khác (ghi rõ ở mục 8) thì sửa ít nhất có thể và tag người đó review.

### Server

- Express 5: lỗi trong hàm `async` tự chuyển xuống `errorHandler`. Chỉ cần `throw new AppError('...', 404)`, **không cần try/catch** để chuyển lỗi.
- Lỗi luôn trả JSON `{ message, details? }`. `details` là mảng `{ field, message }` khi dữ liệu sai.
- Validate body bằng express-validator, sau đó dùng middleware dùng chung `middlewares/validate.js` (mẫu: `validators/user.validator.js`).
- `req.user` là **Mongoose document** của User (do `authenticate` gắn): `req.user._id` là ObjectId, `req.user.id` là chuỗi.
- Model **User** chỉ có các trường: `name`, `email`, `passwordHash` (ẩn), `avatar`, `bio`, `role` (`'member'` | `'admin'`), `status` (`'active'` | `'locked'`), `createdAt`. **Không có** `username`, `fullName`, `displayName`. Populate tác giả dùng `'name avatar'`.
- Model **Post**: `title`, `content`, `images[]` (đường dẫn `/uploads/posts/...` hoặc URL đầy đủ), `location` (chuỗi), `travelDate`, `cost`, `visibility` (`'public'` | `'followers'`), `author`, `hashtags[]` (chữ thường, không dấu #), `hidden` (admin ẩn), `likeCount`, `commentCount`, `createdAt`.
- Quyền xem bài: dùng lại `middlewares/canViewPost.js`:
  - `canViewPost`: middleware, đọc `req.params.id` **hoặc** `req.params.postId`, gắn `req.post`, ném 404 / 401 / 403 đúng chuẩn.
  - `userCanViewPost(post, user)` và `buildVisibleFilter(user)`: dùng khi tự viết truy vấn.
- Middleware có sẵn: `authenticate`, `authorize('admin')`, `optionalAuth` (khách vẫn qua, có token thì gắn `req.user`), `postOwnerOnly`, `postOwnerOrAdmin`, `uploadPostImages` (trường `images`, tối đa 6 ảnh, 5 MB mỗi ảnh, gắn `req.imagePaths`).

### Client

- **Dùng design system của TV1, không tự đặt màu cứng.** Không dùng `slate-*`, `stone-*`, `amber-*`, `rose-*`, `emerald-*`, và **`brand-*` không tồn tại** (viết vào cũng không ra màu). Dùng token, các token này tự đổi màu theo giao diện sáng/tối:
  - Nền: `bg-page` (nền trang), `bg-surface` (thẻ), `bg-elevated` (modal), `bg-subtle` (hover, ô nhạt), `bg-tint` (nền nhấn nhạt)
  - Chữ: `text-ink` (chính), `text-ink-soft`, `text-muted` (phụ), `text-tint-ink` (liên kết nhấn)
  - Viền: `border-line`
  - Màu nhấn: `bg-primary`, `hover:bg-primary-hover`, `text-primary`. Lỗi: `text-danger`, `border-danger`
  - Tiêu đề: `font-display` (Fraunces). Thẻ bo `rounded-[18px]`, nút bo `rounded-full`
- Component dùng chung (`client/src/components/common/`):
  - `<Button variant="primary|outline|text" size="sm|md|lg" loading icon={...} as={Link} to="...">`
  - `<TextField label error multiline rows ...propsCủaInput />`
  - `<Modal open onClose title footer>...</Modal>` (đóng bằng Esc, nút X, bấm ra ngoài)
  - `<Avatar name src size={32|40|44|128} />` (không có ảnh thì hiện chữ cái đầu)
  - `<EmptyState icon title description action />`, `<Spinner size="sm|md|lg" />`
  - Icon trong `icons.jsx`: `HomeIcon, CompassIcon, MapIcon, BellIcon, BookmarkIcon, UserIcon, PlusIcon, MoreIcon, MenuIcon, CloseIcon, LogOutIcon, BackIcon, FlagIcon, UsersIcon, ChartIcon`
- Thông báo nhanh: `const toast = useToast(); toast.success('Đã lưu')`. Đừng tự làm banner lỗi riêng.
- Người đăng nhập: `const { user } = useAuth()`. `user` có dạng `{ id, name, email, avatar, bio, role, status }`. Chú ý là `user.id`, không phải `user._id`. So sánh id thì ép về chuỗi: `String(user.id) === String(post.author._id)`.
- Gọi API bằng `api` từ `services/api.js`. Đọc lỗi: `err.response?.data?.message`.
- Ảnh: đường dẫn ảnh trong DB dùng thẳng làm `src` được (dev có proxy, khi deploy TV5 cấu hình rewrite).
- Mọi `addEventListener`, `setInterval`, `setTimeout`, `IntersectionObserver`, `URL.createObjectURL` phải được dọn trong cleanup của `useEffect`.

---

## 4. Hợp đồng API (đầy đủ, sau khi mọi người làm xong)

Đánh dấu ✅ = đã có trên `main`, 🔶 = có trong PR đang mở, 🆕 = cần làm hoặc cần sửa theo kế hoạch này.

| Method + đường dẫn | Quyền | Body / query | Trả về | Ai |
| --- | --- | --- | --- | --- |
| POST `/api/auth/register` | khách | `{ name, email, password }` | `201 { token, user }` | TV2 ✅ (🆕 thêm validator) |
| POST `/api/auth/login` | khách | `{ email, password }` | `{ token, user }`; tài khoản khoá thì 403 | TV2 ✅ |
| GET `/api/auth/me` | đăng nhập | | `{ user }` | TV2 ✅ |
| POST `/api/follows` | đăng nhập | `{ userId }` | `201 { follow }`; trùng thì 409 | TV2 ✅ (🆕 tạo thông báo) |
| DELETE `/api/follows/:userId` | đăng nhập | | `{ message }` | TV2 ✅ |
| GET `/api/follows/:userId` | đăng nhập | | `{ following: boolean }` | TV2 ✅ |
| GET `/api/users/:id/followers`, `/following` | ai cũng xem | `?page&limit` | `{ users, total, page, hasMore }` | TV2 ✅ |
| GET `/api/users/:id` | ai cũng xem | | `{ user: { id, name, avatar, bio, role, createdAt, followerCount, followingCount } }` | TV1 ✅ |
| GET `/api/users/:id/posts` · `/stats` · `/places` | optionalAuth | `?page&limit` | `{ items, page, limit, total, totalPages, hasMore }` · ... | TV1 ✅ |
| PATCH `/api/users/me`, `/api/users/me/avatar` | đăng nhập | | `{ user }` | TV1 ✅ |
| GET `/api/posts` | optionalAuth | `?q&location&hashtag&page&limit` | `{ items, page, limit, total, totalPages, hasMore }`, mỗi item có `author { _id, name, avatar }` (🆕 thêm `likedByMe`) | TV3 ✅ |
| POST `/api/posts` | đăng nhập | multipart: `title, content, location, travelDate, cost, visibility, hashtags` (chuỗi "a, b") + tối đa 6 file `images` | `201 { post }` | TV3 ✅ |
| GET `/api/posts/:id` | optionalAuth + canViewPost | | `{ post }` (🆕 thêm `likedByMe`); 401 / 403 / 404 | TV3 ✅ |
| PUT `/api/posts/:id` | chỉ chủ bài | multipart như POST + `removeImages` (lặp lại nhiều lần) | `{ post }` | TV3 ✅ |
| DELETE `/api/posts/:id` | chủ bài hoặc admin | | `{ message }` (🆕 xoá luôn like, bình luận, thông báo) | TV3 ✅ |
| GET `/api/feed` | đăng nhập | `?page&limit` | `{ items, page, hasMore }`, item có `likedByMe` | TV4 🔶 |
| POST / DELETE `/api/posts/:postId/likes` | đăng nhập + xem được bài | | `{ liked, likeCount }`; thích trùng thì 409, bỏ thích khi chưa thích thì 404 | TV4 🔶 |
| GET `/api/posts/:postId/comments` | optionalAuth + xem được bài | | `{ items }` (danh sách phẳng, cũ trước, có `parentComment`) | TV4 🔶 |
| POST `/api/posts/:postId/comments` | đăng nhập + xem được bài | `{ content, parentComment? }` | `201 { comment, commentCount }` | TV4 🔶 |
| DELETE `/api/comments/:id` | chủ bình luận hoặc admin | | `{ deletedIds, removed, commentCount }` | TV4 🔶 |
| GET `/api/notifications` | đăng nhập | `?page&limit` | `{ items, pagination: { page, limit, total, totalPages } }`, item có `actor { name, avatar }`, `post { title, location }` hoặc null | TV5 ✅ |
| GET `/api/notifications/unread-count` | đăng nhập | | `{ count }` | TV5 ✅ |
| PATCH `/api/notifications/:id/read`, `/read-all` | đăng nhập | | | TV5 ✅ |
| POST `/api/reports` | đăng nhập | `{ postId, reason }` (5 đến 500 ký tự) | `201 { message, report }`; báo cáo trùng thì 409 | TV5 ✅ |
| GET `/api/admin/reports` | admin | `?status=pending|resolved|rejected&page&limit` | `{ items, pagination }` | TV5 ✅ |
| PATCH `/api/admin/reports/:id` | admin | `{ status: 'resolved'|'rejected', hidePost? }` | `{ message, report }` | TV5 ✅ |
| GET `/api/admin/users` | admin | `?search&page&limit` | `{ items, pagination }` | TV5 ✅ |
| PATCH `/api/admin/users/:id/lock` | admin | | `{ message, user }` (bật/tắt khoá) | TV5 ✅ (🆕 chặn khoá admin) |
| GET `/api/admin/stats/locations` | admin | `?limit` | `{ locations: [{ location, postCount, totalLikes }] }` | TV5 ✅ |

**Chú ý:** trạng thái báo cáo trên server là `pending | resolved | rejected`. **Không có `dismissed`.**

---

## 5. Các điểm khớp nối giữa các thành viên (ai đưa cái gì cho ai)

Đây là chỗ dễ vỡ nhất khi ghép code. Tên hàm, tên prop phải **đúng y như bảng dưới**.

| # | Người cung cấp | Thứ cung cấp (tên chính xác) | Người dùng | Dùng ở đâu |
| --- | --- | --- | --- | --- |
| K1 | TV5 | `createNotification({ recipient, actor, type, post })` trong `server/src/services/notification.service.js`. `type` là `'like' | 'comment' | 'reply' | 'follow'`. Tham số tên là **`actor`**, không phải `sender` | TV2, TV4 | Theo dõi, thích, bình luận, trả lời |
| K2 | TV5 | `removePostNotifications(postId)` trong `notification.service.js` | TV3 | `deletePost` |
| K3 | TV4 | `attachLikedByMe(posts, userId)` trong `server/src/services/like.service.js`. Nhận mảng bài (object thường), trả mảng mới có thêm `likedByMe: boolean` | TV3 | `listPosts`, `getPost` |
| K4 | TV4 | `removePostInteractions(postId)` trong `like.service.js` (xoá Like và Comment của bài) | TV3 | `deletePost` |
| K5 | TV4 | `<LikeButton postId liked count />` trong `client/src/features/feed/LikeButton.jsx`, **dùng được cả ngoài bảng tin** | TV3 | PostDetailPage |
| K6 | TV4 | `<CommentSection postId />` trong `client/src/features/feed/CommentSection.jsx`, tự hiện tiêu đề "Bình luận (N)" | TV3 | PostDetailPage |
| K7 | TV4 | `useInfiniteScroll({ onLoadMore, hasMore, loading })` trong `client/src/hooks/useInfiniteScroll.js`, trả về `lastElementRef` | TV3 | Khám phá, Tìm kiếm |
| K8 | TV4 | `formatTimeAgo(date)` trong `client/src/utils/formatTime.js` ("3 phút trước") | TV5, TV3 | Thông báo, chi tiết bài |
| K9 | TV5 | `<ReportModal isOpen onClose postId onSuccess />` trong `client/src/features/reports/ReportModal.jsx` | TV3 | Nút "Báo cáo" ở PostDetailPage |
| K10 | TV1 (có sẵn) | `<PostTile post />` trong `client/src/features/profile/PostTile.jsx` (ô ảnh bài, hiện tiêu đề, địa điểm, lượt thích) | TV3 | Lưới Khám phá, Tìm kiếm |
| K11 | TV2 (có sẵn) | `<FollowButton userId onChange />` trong `client/src/features/follows/FollowButton.jsx` | TV3 | Tác giả trên PostDetailPage |
| K12 | Mỗi người | Một file dữ liệu mẫu trong `server/src/seeds/data/` (xem mục 6) | TV3 | `seed.js` |
| K13 | TV5 | Mục "Trang quản trị" trong menu tài khoản khi `user.role === 'admin'` (sửa `AccountMenu.jsx` của TV1, nhờ TV1 review) | mọi người | Đường vào `/admin` (hiện chưa có link nào) |

---

## 6. Dữ liệu mẫu (seed): hợp đồng chung

Đề yêu cầu: tối thiểu 10 user (có admin), khoảng 50 bài viết, có theo dõi, thích, bình luận, thông báo, báo cáo. Lệnh chạy: `cd server && npm run seed`.

Cấu trúc file (TV3 tạo `seed.js` và 4 file khung, mỗi người điền file của mình):

```
server/src/seeds/
  seed.js                 TV3: kết nối DB, xoá dữ liệu cũ, gọi lần lượt các hàm bên dưới
  data/users.js           TV2: export seedUsers() -> users[] ; seedFollows(users) -> follows[]
  data/posts.js           TV3: export seedPosts(users) -> posts[]
  data/interactions.js    TV4: export seedLikesAndComments(users, posts) -> { likes, comments }
  data/moderation.js      TV5: export seedNotificationsAndReports(users, posts) -> { notifications, reports }
```

Quy ước chung:

- `users[0]` luôn là admin: **admin@noma.vn / 123456**. Thành viên demo chính: **lan@noma.vn / 123456**, theo dõi ít nhất 5 người để bảng tin có bài. Có 1 tài khoản bị khoá: **khoa@noma.vn / 123456** (`status: 'locked'`), để demo mở khoá. Mọi tài khoản mẫu dùng mật khẩu `123456`.
- Dùng `insertMany` cho nhanh. Không dùng `Math.random()` thuần mà dùng hàm ngẫu nhiên có seed cố định, để chạy lại lần nào cũng ra cùng dữ liệu:

```js
// server/src/seeds/random.js (TV3 tạo, mọi người dùng chung)
let state = 20261216;
export const random = () => {
  state = (state * 1664525 + 1013904223) % 4294967296;
  return state / 4294967296;
};
export const pick = (arr) => arr[Math.floor(random() * arr.length)];
export const pickMany = (arr, n) => [...arr].sort(() => random() - 0.5).slice(0, n);
export const randomInt = (min, max) => min + Math.floor(random() * (max - min + 1));
```

- Ảnh mẫu dùng URL ngoài, ví dụ `https://picsum.photos/seed/noma-12/1200/800`. Không cần file trong `uploads/`, và ảnh vẫn hiện khi deploy.
- Địa điểm phải có trong `server/src/utils/placeCoords.js` để bản đồ của TV1 vẽ được, ví dụ: Hội An, Sa Pa, Đà Lạt, Phú Quốc, Hạ Long, Đồng Văn, Tràng An, Huế, Nha Trang, Côn Đảo, Mộc Châu, Đà Nẵng, Quy Nhơn, Mũi Né, Cát Bà, Phong Nha, Hà Nội, Bangkok, Seoul, Tokyo.

---

## 7. Thứ tự làm và merge

```
Đợt 1 (làm ngay, song song)
  TV5: sửa PR #32 -> merge
  TV2: sửa PR #18 -> merge (sau #32)
  TV4: giải xung đột + sửa PR #26 -> merge
  TV3: làm trang Khám phá, Tìm kiếm, Đăng bài, Sửa bài (không phụ thuộc ai)
  TV2: data/users.js (TV3 cần user để seed bài)

Đợt 2 (sau khi #26 và #32 đã vào main)
  TV4: like.service.js (K3, K4), LikeButton dùng chung (K5), formatTime (K8)
  TV5: removePostNotifications (K2), loại 'reply', chặn trùng thông báo, link Trang quản trị (K13)
  TV2: thông báo khi theo dõi (K1)
  TV3: PostDetailPage ghép LikeButton + CommentSection + ReportModal; likedByMe; xoá bài kèm dọn dữ liệu

Đợt 3
  Mọi người: điền file seed của mình -> TV3 chạy seed, cập nhật bảng "Tài khoản demo" trong README
  TV5: deploy (MongoDB Atlas + Render + Vercel), chạy seed lên Atlas
  Cả nhóm: chạy checklist kiểm thử ở cuối mục 8 của từng người trên bản deploy
```

Kiểm thử chung trước khi mở PR, mọi người đều làm:

1. `cd client && npm run lint && npm run build`: 0 lỗi.
2. Mở thử ở cả giao diện sáng và tối (nút đổi giao diện trong menu tài khoản), và ở màn hình điện thoại (DevTools, chiều rộng 375px).
3. Thử khi **chưa đăng nhập**, khi là **thành viên**, khi là **admin**.
4. Mở DevTools Console: không có lỗi đỏ, không có cảnh báo `key`.

---

## 8. Việc của bạn: TV5 (Thông báo, Báo cáo vi phạm, Admin, Deploy)

API của bạn đã nằm trên `main` và chạy đúng. PR #32 (giao diện) **merge được ngay, không xung đột**, nhưng có vài lỗi làm tính năng hỏng hẳn (nút "Bỏ qua" báo cáo luôn lỗi, tên người dùng luôn hiện "Ẩn danh"/"Ai đó"), nên sửa trước rồi mới merge. Sau đó là vài việc server cho các bạn khác, dữ liệu mẫu, và deploy.

File bạn được sửa: `server/src/controllers/admin.controller.js`, `notification.controller.js`, `report.controller.js`, `models/Notification.js`, `models/Report.js`, `services/notification.service.js`, `routes/admin.routes.js`, `notifications.routes.js`, `reports.routes.js`, `seeds/data/moderation.js`, `client/src/pages/admin/*`, `pages/notifications/*`, `features/reports/*`, `components/layout/NotificationSlot.jsx`, file cấu hình deploy. Sửa nhỏ một file của TV1: `components/layout/AccountMenu.jsx` (Việc 5).

### Việc 1: Sửa PR #32 trước khi merge. Làm ngay

```bash
git checkout feature/tv5-frontend
git pull
git merge origin/main   # không có xung đột
```

**Lỗi 1: nút "Bỏ qua" báo cáo luôn thất bại.** `AdminReportsPage.jsx` gửi `status: 'dismissed'`, nhưng server (`resolveReport`) chỉ nhận `'resolved' | 'rejected'`, nên trả **400** "Trạng thái xử lý phải là resolved hoặc rejected". Tab lọc "Đã bỏ qua" gửi `?status=dismissed`, server bỏ qua giá trị lạ và **trả về tất cả** báo cáo. Sửa: đổi mọi chỗ `dismissed` thành `rejected` (trong `STATUS_BADGE`, `STATUS_LABEL`, mảng tab, và `handleResolve(report._id, 'rejected', false)`). Giữ nhãn hiển thị là "Đã bỏ qua".

**Lỗi 2: tên người luôn trống.** Model User chỉ có `name`. Code đang đọc `fullName`/`username`:
- `NotificationsPage.jsx`: `actor?.fullName || actor?.username || 'Ai đó'` luôn ra **"Ai đó"**. Sửa thành `actor?.name ?? 'Ai đó'`. Bỏ các nhánh `noti.sender`, server chỉ trả `actor`.
- `AdminReportsPage.jsx`: `report.reporter?.fullName || ...` luôn ra **"Ẩn danh"**. Sửa thành `report.reporter?.name`.
- `AdminUsersPage.jsx`: cột tên `u.fullName || u.username` luôn **trống**. Sửa thành `u.name`. Vai trò `u.role || 'user'`: server dùng `'member'`/`'admin'`, nên hiện `{ member: 'Thành viên', admin: 'Quản trị' }[u.role]`.
- Bỏ các cách đọc dự phòng `res.data?.data ?? res.data`, `payload?.reports`, `payload?.notifications`: API trả đúng `{ items, pagination }` (xem mục 4).

**Lỗi 3: `NotificationSlot` rò listener và không cập nhật khi đăng nhập / đăng xuất.**
- `window.addEventListener('auth:unauthorized', () => setCount(0))` dùng hàm vô danh nên **không bao giờ được gỡ**. Mỗi lần component mount lại là thêm một listener.
- Kiểm tra token bằng `localStorage` chứ không theo `user`. Vừa đăng nhập xong phải đợi 30 giây mới thấy số. Đăng xuất bằng nút thì số cũ vẫn còn.

Viết lại theo `useAuth`:

```jsx
import { useEffect, useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import api from '../../services/api.js';

const NotificationSlot = () => {
  const { user } = useAuth();
  const [count, setCount] = useState(0);
  const userId = user?.id;

  useEffect(() => {
    if (!userId) return undefined;
    let active = true;
    const load = async () => {
      try {
        const res = await api.get('/notifications/unread-count');
        if (active) setCount(res.data.count);
      } catch {
        // lỗi mạng thì giữ số cũ, không làm phiền người dùng
      }
    };
    load();
    const timer = setInterval(load, 30000);
    window.addEventListener('notifications:updated', load);
    return () => {
      active = false;
      clearInterval(timer);
      window.removeEventListener('notifications:updated', load);
    };
  }, [userId]);

  if (!userId || !count) return null;
  return (
    <span className="inline-flex min-w-5 items-center justify-center rounded-full bg-primary px-1.5 py-0.5 text-xs font-semibold text-white">
      {count > 99 ? '99+' : count}
    </span>
  );
};

export default NotificationSlot;
```

**Lỗi 4: `ReportModal` tự làm modal riêng và hẹn giờ không dọn.** `setTimeout(handleClose, 1200)` không được huỷ khi component unmount. Ngoài ra modal không đóng bằng Esc và không khoá cuộn trang. Sửa: dùng `<Modal>` của TV1 (`components/common/Modal.jsx`), `TextField multiline` cho lý do, `Button` cho 2 nút. Gửi thành công thì `toast.success('Đã gửi báo cáo, cảm ơn bạn')`, gọi `onSuccess?.()` và `onClose()` **ngay**, không dùng setTimeout. **Giữ nguyên props** `{ isOpen, onClose, postId, onSuccess }` (khớp nối K9: TV3 dùng đúng tên này). Báo cáo trùng (409) thì hiện lỗi server trả về ngay trong modal.

**Lỗi 5: giao diện lệch theme.** Các trang dùng `stone-*`, `amber-*`, `red-*`, `emerald-*` cứng. Đổi sang token (mục 3): `bg-surface`, `border-line`, `text-ink`, `text-muted`, `hover:bg-subtle`, `bg-primary`, `text-danger`. Dùng `Avatar` cho ảnh người, `EmptyState` khi trống, `Spinner` khi tải, `Button` cho nút. Nhãn trạng thái báo cáo: chờ xử lý `bg-tint text-tint-ink`, đã xử lý `bg-primary text-white`, bỏ qua `bg-subtle text-muted`.

**Lỗi 6: bài đã bị xoá.** Khi bài bị xoá, `report.post` và `noti.post` là `null`:
- Trang admin: hiện "Bài viết đã bị xoá" và ẩn nút "Ẩn bài".
- Trang thông báo: bấm vào thì không chuyển tới `/posts/undefined`. Hiện chữ phụ "(bài viết không còn)".

Thêm cho đủ:
- Trang Thông báo: thời gian dùng `formatTimeAgo` từ `client/src/utils/formatTime.js` (TV4 tạo, K8) thay cho `formatTime` tự viết. Nếu TV4 chưa merge thì giữ tạm hàm của bạn. Thêm `TYPE_TEXT.reply = 'đã trả lời bình luận của bạn'`. Bỏ `report` (server không có loại này).
- Admin Báo cáo / Tài khoản: server có phân trang (`pagination.totalPages`) nhưng giao diện chỉ lấy trang 1. Thêm nút "Trang trước / Trang sau" hoặc "Xem thêm".
- Admin Báo cáo: hiện nhãn "Đang ẩn" nếu `report.post.hidden`.

Kiểm tra `cd client && npm run lint && npm run build` rồi merge **trước** PR #18 của TV2.

### Việc 2: Server: thông báo (khớp nối K1, K2)

`server/src/models/Notification.js`: thêm `'reply'` vào enum `type` (TV4 gửi loại này khi có người trả lời bình luận):

```js
values: ['like', 'comment', 'reply', 'follow'],
```

`server/src/services/notification.service.js`:

```js
// Thích, bỏ thích rồi thích lại (hoặc theo dõi lại) không tạo thông báo lặp: xoá bản cũ rồi tạo bản mới (lên đầu, chưa đọc)
if (type === 'like' || type === 'follow') {
  await Notification.deleteMany({ recipient, actor, type, post: type === 'follow' ? null : post });
}
const notification = await Notification.create({ ... }); // giữ nguyên phần tạo

// Gọi khi xoá bài (TV3 dùng trong deletePost)
export const removePostNotifications = async (postId) => {
  await Notification.deleteMany({ post: postId });
};
```

Dùng `deleteMany` + `create` thay vì `findOneAndUpdate`, vì `createdAt` là trường bất biến (immutable) khi bật `timestamps`, nên update sẽ không đổi được thời gian.

Báo TV2 và TV4: tên tham số là `actor` (TV4 đang truyền nhầm `sender`, kế hoạch của TV4 đã ghi sửa).

### Việc 3: Server: admin

1. **Admin khoá được admin khác.** Giao diện ẩn nút, nhưng gọi API thẳng vẫn khoá được. Trong `toggleLockUser`: `if (user.role === 'admin') throw new AppError('Không thể khóa tài khoản quản trị', 400);`
2. `getUserModel()` với thông báo "đang chờ TV2" giờ không cần nữa: `import User from '../models/User.js'` rồi dùng thẳng. `.select('-passwordHash')` cũng thừa vì model đã `select: false`, có thể giữ.
3. **Thống kê địa điểm đếm "Hội An" và "Phố cổ Hội An, Quảng Nam" thành 2 nơi khác nhau**, vì đang `$group` theo chuỗi nguyên văn. Dùng `findPlaceCoords` của TV1 (`server/src/utils/placeCoords.js`) để gộp, giống cách bản đồ trang cá nhân đang làm:

```js
import { findPlaceCoords } from '../utils/placeCoords.js';

// sau $group theo { $toLower: { $trim: { input: '$location' } } } (bỏ $limit ở pipeline)
const merged = new Map();
groups.forEach((g) => {
  const name = findPlaceCoords(g.name)?.name ?? g.name; // g.name: tên gốc lấy bằng $first
  const cur = merged.get(name) ?? { location: name, postCount: 0, totalLikes: 0 };
  cur.postCount += g.postCount;
  cur.totalLikes += g.totalLikes;
  merged.set(name, cur);
});
const locations = [...merged.values()]
  .sort((a, b) => b.postCount - a.postCount || b.totalLikes - a.totalLikes)
  .slice(0, limit);
res.json({ locations });
```

Trang Thống kê: vẽ thanh ngang bằng `bg-primary` trên nền `bg-subtle` (đang có, chỉ đổi màu). Có thể thêm thẻ tổng: tổng bài, tổng người dùng, số báo cáo chờ xử lý (thêm `GET /api/admin/stats/overview` nếu kịp).

### Việc 4: Kiểm tra lại API báo cáo

`createReport` đã chặn tự báo cáo bài mình và chặn báo cáo trùng, tốt. Thêm: chặn báo cáo bài mà người đó **không xem được** (bài followers, bài đã ẩn) bằng `userCanViewPost(post, req.user)` trong `middlewares/canViewPost.js`. Không xem được thì trả 404.

### Việc 5: Đường vào trang quản trị (khớp nối K13)

**Hiện không có link nào tới `/admin`.** Admin phải tự gõ địa chỉ, thầy sẽ không tìm thấy. Thêm vào `client/src/components/layout/AccountMenu.jsx` (file của TV1, sửa ít nhất có thể và tag TV1 review): trong menu xổ ra, khi `user.role === 'admin'`, thêm một mục giống các mục sẵn có:

```jsx
// đặt ngay sau <Link> "Trang cá nhân" trong khối role="menu"
{user.role === 'admin' && (
  <Link
    role="menuitem"
    to="/admin"
    className={menuItemClass}
    onClick={() => {
      setOpen(false);
      onNavigate?.();
    }}
  >
    <ChartIcon size={18} />
    Trang quản trị
  </Link>
)}
```

(Thêm `ChartIcon` vào dòng import `{ LogOutIcon, MoreIcon, UserIcon }` từ `../common/icons.jsx`.)

### Việc 6: Dữ liệu mẫu thông báo + báo cáo (K12)

`server/src/seeds/data/moderation.js`, export `seedNotificationsAndReports(users, posts)`. Chạy **sau** TV2 và TV4, nên đọc thẳng dữ liệu đã có:

- **Thông báo** sinh từ dữ liệu thật: mỗi Follow tạo `type: 'follow'`, mỗi Like tạo `'like'`, mỗi Comment tạo `'comment'` (trả lời thì `'reply'` gửi chủ bình luận gốc). `recipient` là tác giả bài (hoặc người được theo dõi), `actor` là người làm. Bỏ khi `recipient` trùng `actor`. `createdAt` bằng `createdAt` của hành động (cập nhật bằng `Notification.collection.bulkWrite`). Khoảng 70% đã đọc, các cái mới nhất để chưa đọc. Riêng `lan@noma.vn` có ít nhất 5 thông báo chưa đọc để demo.
- **Báo cáo:** 6 đến 8 cái, người báo cáo không phải tác giả bài, lý do lấy từ `QUICK_REASONS` trong `ReportModal`. 4 cái `pending`, 2 cái `resolved` (đặt luôn `hidden: true` cho bài đó), 1 đến 2 cái `rejected`.
- Trả về `{ notifications, reports }`.

### Việc 7: Deploy (làm cuối, khi `main` đã đủ tính năng)

**MongoDB Atlas:** tạo cluster M0 miễn phí, tạo user DB, Network Access thêm `0.0.0.0/0`. Lấy chuỗi `mongodb+srv://.../noma`.

**Server lên Render** (Web Service, nối GitHub repo):
- Root Directory: `server` · Build: `npm install` · Start: `npm start` · Node 20 (đã có `engines`).
- Environment: `MONGODB_URI` (Atlas), `JWT_SECRET` (chuỗi ngẫu nhiên dài, không dùng giá trị trong `.env.example`), `JWT_EXPIRES_IN=7d`, `NODE_ENV=production`, `CLIENT_URL=https://<tên>.vercel.app`.
- Kiểm tra `https://<tên>.onrender.com/api/health` trả `{ status: 'ok' }`.
- Nạp dữ liệu mẫu lên Atlas: chạy trên máy mình, `MONGODB_URI="<chuỗi Atlas>" npm run seed` trong thư mục `server`. Không commit chuỗi này.

**Client lên Vercel:** Root Directory `client`, Framework Vite. Tạo **`client/vercel.json`**:

```json
{
  "rewrites": [
    { "source": "/api/:path*", "destination": "https://<tên>.onrender.com/api/:path*" },
    { "source": "/uploads/:path*", "destination": "https://<tên>.onrender.com/uploads/:path*" },
    { "source": "/(.*)", "destination": "/index.html" }
  ]
}
```

Vì sao cần file này:
- Rewrite cuối cùng giúp mở thẳng `/posts/abc` hay tải lại trang không bị 404 (ứng dụng 1 trang dùng React Router).
- Ảnh trong DB lưu đường dẫn tương đối `/uploads/...`. Không có rewrite thì trình duyệt tìm ảnh trên Vercel và **ảnh không hiện**.
- Gọi API qua cùng tên miền nên giữ được `VITE_API_URL=/api`, không cần sửa code, và không vướng CORS.

Lưu ý ghi vào README: Render gói miễn phí **xoá file upload mỗi lần deploy lại hoặc khởi động lại**. Ảnh seed là URL ngoài nên vẫn còn. Ảnh người dùng tự up có thể mất, chấp nhận được với bài tập; muốn bền thì chuyển sang Cloudinary. Render miễn phí ngủ sau 15 phút không dùng, nên mở trang trước buổi demo khoảng 1 phút.

Cuối cùng: thêm link bản deploy và hướng dẫn deploy vào `README.md`.

### Bạn cung cấp / bạn cần

- Bạn **cung cấp**: `createNotification` (K1, đã có), `removePostNotifications` (K2), `<ReportModal isOpen onClose postId onSuccess />` (K9), `NotificationSlot`, mục "Trang quản trị" (K13), seed thông báo + báo cáo, bản deploy.
- Bạn **cần**: `formatTimeAgo` (TV4, K8), `findPlaceCoords` (TV1, có sẵn), `userCanViewPost` (TV3, có sẵn), dữ liệu seed của TV2/TV3/TV4 (chạy trước bạn), design system (TV1).

### Checklist hoàn thành

- [ ] Admin: "Ẩn bài" thì báo cáo chuyển sang "Đã xử lý" và bài biến mất khỏi Khám phá. "Bỏ qua" thì chuyển sang "Đã bỏ qua", không lỗi. Tab lọc nào cũng ra đúng danh sách.
- [ ] Admin: tên người báo cáo, tên người dùng, vai trò hiện đúng. Khoá / mở khoá được thành viên. Gọi API khoá admin thì nhận 400.
- [ ] Thông báo: tên người thực hiện hiện đúng, có ảnh đại diện. Bấm vào mở đúng bài hoặc trang cá nhân, chấm chưa đọc biến mất, số trên thanh bên giảm ngay.
- [ ] Đăng nhập xong thấy số thông báo ngay (không phải đợi 30 giây). Đăng xuất thì số biến mất.
- [ ] Thích, bỏ thích, thích lại: chỉ có 1 thông báo.
- [ ] Đăng nhập admin thì menu tài khoản có "Trang quản trị". Thành viên thì không có.
- [ ] Bản deploy: đăng nhập, đăng bài có ảnh, mở thẳng link `/posts/<id>` trong tab mới, tải lại trang `/feed`: đều chạy, không 404, ảnh hiện.
