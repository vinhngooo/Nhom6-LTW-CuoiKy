# Noma: kế hoạch hoàn thiện, phần của TV3 – Bài viết, Khám phá, Tìm kiếm, Seed

> File dành riêng cho **TV3**. Mục 1 đến 7 là bối cảnh chung của cả nhóm (giống nhau ở 4 file), **mục 8 là việc của bạn**.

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

## 8. Việc của bạn: TV3 (Bài viết, Khám phá, Tìm kiếm, Seed)

API bài viết của bạn trên `main` đã tốt: lọc quyền xem, upload nhiều ảnh, sửa/xoá đúng quyền, tìm kiếm theo `q`/`location`/`hashtag`. **Phần còn thiếu lớn nhất của cả nhóm là 5 trang giao diện của bạn** (Khám phá là trang chủ `/`, nên đây là thứ thầy thấy đầu tiên), cộng thêm script seed.

File bạn được sửa: `server/src/controllers/posts.controller.js`, `routes/posts.routes.js`, `middlewares/uploadPostImages.js`, `canViewPost.js`, `postOwnerOrAdmin.js`, `models/Post.js`, `seeds/seed.js`, `seeds/random.js`, `seeds/data/posts.js`, `client/src/pages/explore/*`, `pages/search/*`, `pages/posts/*`, `client/src/features/posts/*` (thư mục mới).

Thứ tự khuyên làm: **Việc 1 (seed khung)** → **2 (hook danh sách)** → **3 (Khám phá)** → **4 (Tìm kiếm)** → **5 (form + Đăng bài)** → **6 (Sửa bài)** → **7, 8 (server, sau khi #26 merge)** → **9 (Chi tiết bài, sau khi #26 và #32 merge)** → **10 (seed bài)**.

### Việc 1: Khung script seed (làm đầu tiên, PR nhỏ để mọi người điền vào)

Tạo `server/src/seeds/random.js` đúng như mục 6. Tạo 4 file khung trong `server/src/seeds/data/`, mỗi file export hàm trả về mảng rỗng và ghi `// TODO TVx điền`:

```js
// data/users.js        export const seedUsers = async () => []; export const seedFollows = async () => [];
// data/posts.js        export const seedPosts = async () => [];
// data/interactions.js export const seedLikesAndComments = async () => ({ likes: [], comments: [] });
// data/moderation.js   export const seedNotificationsAndReports = async () => ({ notifications: [], reports: [] });
```

`server/src/seeds/seed.js`:

```js
import 'dotenv/config';
import mongoose from 'mongoose';
import connectDB from '../config/db.js';
import { seedUsers, seedFollows } from './data/users.js'; //                     TV2
import { seedPosts } from './data/posts.js'; //                                   TV3
import { seedLikesAndComments } from './data/interactions.js'; //                 TV4
import { seedNotificationsAndReports } from './data/moderation.js'; //            TV5

const run = async () => {
  await connectDB();
  await mongoose.connection.dropDatabase();
  // dropDatabase xoá cả index: tạo lại ngay để các unique index (email, like, follow...) có hiệu lực khi chèn
  await Promise.all(Object.values(mongoose.models).map((model) => model.syncIndexes()));

  const users = await seedUsers();
  const follows = await seedFollows(users);
  const posts = users.length ? await seedPosts(users) : [];
  const { likes, comments } = await seedLikesAndComments(users, posts);
  const { notifications, reports } = await seedNotificationsAndReports(users, posts);

  console.table({
    users: users.length, follows: follows.length, posts: posts.length,
    likes: likes.length, comments: comments.length,
    notifications: notifications.length, reports: reports.length,
  });
};

try {
  await run();
  console.log('Seed xong. Đăng nhập: admin@noma.vn / 123456 hoặc lan@noma.vn / 123456');
} catch (err) {
  console.error('Seed lỗi:', err);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
```

Chú ý: model Like/Comment chỉ được đăng ký khi file `data/interactions.js` của TV4 import chúng. Vì vậy `syncIndexes` phải chạy **sau** khi đã import hết các file data, và code trên đã đúng thứ tự đó.

### Việc 2: Hook danh sách bài dùng chung

Tạo `client/src/features/posts/usePostList.js`, làm theo mẫu `features/profile/useUserPosts.js` của TV1 (cách đó đã đúng: dữ liệu và số trang đi cùng nhau nên không lặp bài, có AbortController):

```js
// usePostList({ q, location, hashtag }) -> { items, total, hasMore, loading, error, loadMore }
// Gọi GET /posts với params + page. Component dùng hook nên được render với key={chuỗi params}
// để đổi bộ lọc thì state reset sạch, không trộn kết quả cũ với mới.
```

- Gửi `limit: 12`. Bỏ các params rỗng (đừng gửi `q=''`).
- `loadMore` chỉ tăng trang khi `!loading && hasMore`.

### Việc 3: Trang Khám phá `/` (`pages/explore/ExplorePage.jsx`)

Đây là trang chủ, khách chưa đăng nhập cũng xem được (`GET /posts` có `optionalAuth`, server tự lọc bài công khai).

Bố cục (theo Figma "Trang chủ" của TV1: https://www.figma.com/design/UKDhWyTNBQuLSZPeP1wyDO):
- Tiêu đề `font-display text-[32px] text-ink` "Khám phá", một dòng phụ `text-muted`.
- Ô tìm kiếm (`TextField`) + nút: submit thì `navigate('/search?q=' + encodeURIComponent(q))`.
- Một hàng chip hashtag phổ biến (lấy hashtag từ các bài đã tải, đếm và lấy 8 cái nhiều nhất). Bấm chip thì vào `/search?hashtag=xxx`.
- Lưới bài: dùng **`<PostTile post={p} />`** của TV1 (`features/profile/PostTile.jsx`, khớp nối K10), lưới `grid gap-5 sm:grid-cols-2 lg:grid-cols-3`. Ô này đã theo Figma, hiện ảnh bìa, tiêu đề, địa điểm, ngày đi, lượt thích.
- Cuộn vô hạn: dùng `useInfiniteScroll` của TV4 (K7) sau khi PR #26 vào `main`. Trước đó dùng tạm nút `<Button variant="outline">Xem thêm</Button>`. Lưới của TV1 trên trang cá nhân cũng dùng nút "Xem thêm", giữ nút làm phương án dự phòng cũng được.
- Đang tải lần đầu: `<Spinner size="lg" />` ở giữa. Lỗi: dòng `text-danger` + nút "Thử lại". Trống: `<EmptyState title="Chưa có nhật ký nào" action={<Button as={Link} to="/posts/new">Viết nhật ký</Button>} />`.

### Việc 4: Trang Tìm kiếm `/search` (`pages/search/SearchPage.jsx`)

- Đọc và ghi bộ lọc qua URL bằng `useSearchParams` (`q`, `location`, `hashtag`), để link chia sẻ được và nút Back hoạt động.
- Form 3 ô (từ khoá, địa điểm, hashtag) dùng `TextField`, submit thì `setSearchParams(...)` (bỏ ô rỗng).
- Kết quả: lưới `PostTile` giống Khám phá. Component kết quả render với `key={searchParams.toString()}` để reset khi đổi bộ lọc.
- Hiện "Tìm thấy N nhật ký" (`total` từ API). Không có kết quả: `EmptyState` "Không tìm thấy nhật ký phù hợp".
- Chưa nhập gì: hiện gợi ý vài địa điểm (chip Hội An, Sa Pa, Đà Lạt...). Bấm chip thì đặt `location`.
- Hạn chế đã biết của server: tìm bằng regex nên **phân biệt dấu** ("ha noi" không ra "Hà Nội"). Ghi một dòng gợi ý dưới ô tìm: "Gõ có dấu để kết quả chính xác hơn". Muốn xử lý triệt để thì thêm trường `searchText` không dấu vào Post (dùng `normalizePlace` trong `utils/placeCoords.js`). Đây là việc không bắt buộc, chỉ làm nếu còn thời gian.

### Việc 5: Form bài viết dùng chung + trang Đăng bài `/posts/new`

Tạo `client/src/features/posts/PostForm.jsx`, dùng cho cả đăng và sửa. Props: `{ initialPost, submitLabel, onSubmit(formData) }`.

Các trường, khớp với validate của model Post:

| Trường | Ô nhập | Kiểm tra phía client (thông báo giống server) |
| --- | --- | --- |
| `title` | TextField | bắt buộc, tối đa 150 ký tự |
| `content` | TextField `multiline rows={8}` | bắt buộc, tối đa 10000 ký tự |
| `location` | TextField, placeholder "VD: Phố cổ Hội An, Quảng Nam" | bắt buộc, tối đa 200 ký tự |
| `travelDate` | `type="date"` | bắt buộc |
| `cost` | `type="number" min=0 step=1000` | không âm, có thể để trống |
| `visibility` | 2 nút chọn "Công khai" / "Chỉ người theo dõi" | `public` hoặc `followers` |
| `hashtags` | TextField "dulich, bien, mua-he" | tách bằng dấu phẩy hoặc khoảng trắng |
| `images` | `<input type="file" multiple accept="image/jpeg,image/png,image/webp">` | tối đa **6 ảnh**, mỗi ảnh **5 MB** |

- Xem trước ảnh bằng `URL.createObjectURL(file)`. **Bắt buộc** `URL.revokeObjectURL` trong cleanup của `useEffect` khi danh sách file đổi hoặc unmount, nếu không sẽ rò bộ nhớ. Có nút "×" bỏ từng ảnh.
- Gửi bằng `FormData`: `fd.append('images', file)` cho **mỗi** file (đúng tên trường `images`), `hashtags` gửi một chuỗi. Không tự đặt header `Content-Type`, axios tự làm.
- Lỗi server: nếu `err.response.data.details` có thì gán theo `field` vào từng ô. Nếu không thì `toast.error(message)`.
- Nút submit `<Button loading={submitting}>`, chặn bấm 2 lần.

`pages/posts/PostCreatePage.jsx`: tiêu đề "Viết nhật ký", `<PostForm onSubmit=...>`, gọi `api.post('/posts', fd)`. Thành công thì `toast.success('Đã đăng nhật ký')` rồi `navigate('/posts/' + res.data.post._id)`.

### Việc 6: Trang Sửa bài `/posts/:id/edit`

- `GET /posts/:id`. Nếu `String(user.id) !== String(post.author._id)` thì hiện `EmptyState` "Bạn không có quyền sửa bài này" (server cũng chặn bằng `postOwnerOnly`; admin chỉ được xoá, không được sửa).
- `<PostForm initialPost={post}>`. Ảnh cũ hiện kèm nút "Xoá". Ảnh bị đánh dấu xoá thì gửi `fd.append('removeImages', path)` cho **mỗi** ảnh. Tổng ảnh cũ còn lại + ảnh mới không quá 6.
- `travelDate` từ server là ISO, đưa vào ô date bằng `post.travelDate.slice(0, 10)`.
- `api.put('/posts/' + id, fd)`, xong thì `navigate` về trang chi tiết.

### Việc 7: Server: thêm `likedByMe` vào bài viết (sau khi PR #26 của TV4 vào `main`, khớp nối K3)

TV4 sẽ tạo `server/src/services/like.service.js` với `attachLikedByMe(posts, userId)`. Nếu TV4 chưa xong, bạn có thể tạo hàm này theo đúng chữ ký ở mục 5 và báo TV4.

```js
import { attachLikedByMe } from '../services/like.service.js';

// listPosts: sau khi có items (đang dùng .lean() nên là object thường)
res.json({ items: await attachLikedByMe(items, req.user?._id), page, limit, total, totalPages, hasMore });

// getPost
await req.post.populate('author', AUTHOR_FIELDS);
const [post] = await attachLikedByMe([req.post.toObject()], req.user?._id);
res.json({ post });
```

### Việc 8: Server: xoá bài thì dọn dữ liệu liên quan (khớp nối K2, K4) + 1 lỗi nhỏ

**Lỗi 1:** `deletePost` chỉ xoá bài và ảnh. Like, bình luận, thông báo của bài vẫn nằm lại trong DB: trang Thông báo hiện thông báo trỏ tới bài không còn, và thống kê bị lệch.

```js
import { removePostInteractions } from '../services/like.service.js'; //            TV4
import { removePostNotifications } from '../services/notification.service.js'; //  TV5

export const deletePost = async (req, res) => {
  const post = req.post;
  await post.deleteOne();
  await Promise.all([
    removeUploadedImages(post.images),
    removePostInteractions(post._id),
    removePostNotifications(post._id),
  ]);
  res.json({ message: 'Đã xoá bài viết' });
};
```

Báo cáo vi phạm của bài **giữ lại**, để admin vẫn thấy lịch sử. Trang admin của TV5 sẽ hiện "Bài viết đã bị xoá".

**Lỗi 2:** `removeUploadedImages` lấy `path.basename` của mọi đường dẫn rồi xoá file trong `uploads/posts`. Với ảnh seed là URL ngoài (`https://picsum.photos/seed/x/1200/800`), basename là `800`, nên hàm thử xoá nhầm file `uploads/posts/800`. Thêm điều kiện giống `removeAvatarFile` của TV1:

```js
export const removeUploadedImages = async (paths = []) => {
  await Promise.all(
    paths
      .filter((p) => typeof p === 'string' && p.startsWith('/uploads/posts/'))
      .map((p) => fs.promises.unlink(path.join(UPLOAD_DIR, path.basename(p))).catch(() => {})),
  );
};
```

### Việc 9: Trang Chi tiết bài `/posts/:id` (sau khi #26 và #32 vào `main`)

Đây là trang ghép nhiều phần nhất. Theo Figma "Chi tiết nhật ký".

**Tải dữ liệu:** `GET /posts/:id`, xử lý đủ 4 trường hợp lỗi:
- 404: `EmptyState` "Không tìm thấy nhật ký" + nút về Khám phá.
- 401 (bài chỉ cho người theo dõi, khách chưa đăng nhập): "Đăng nhập để xem nhật ký này" + nút tới `/login` kèm `state={{ from: location }}`.
- 403: "Nhật ký này chỉ dành cho người theo dõi tác giả".
- Lỗi khác: thông báo + nút Thử lại.
- Component trang render với `key={id}` để chuyển bài khác thì reset state.

**Nội dung:**
- Tiêu đề `font-display text-[32px] sm:text-[40px]`.
- Hàng tác giả: `<Avatar name src size={44} />`, tên là link tới `/users/:id`, `formatTimeAgo(post.createdAt)` (K8). Bên phải là **`<FollowButton userId={post.author._id} />`** của TV2 (K11; nút tự ẩn khi là bài của mình).
- Thông tin chuyến đi: địa điểm (link `/search?location=...`), ngày đi `formatMonthYear`, chi phí `formatMoney` (`utils/formatNumber.js`), nhãn "Chỉ người theo dõi" nếu `visibility === 'followers'`.
- Ảnh: 1 ảnh thì to hết chiều ngang, nhiều ảnh thì lưới. Bấm vào ảnh mở `<Modal>` xem lớn, có nút trước/sau.
- Nội dung `whitespace-pre-wrap`. Hashtag là chip, link `/search?hashtag=...`.
- Admin xem bài đang `hidden`: banner `bg-tint` "Bài viết này đang bị ẩn do vi phạm".

**Hành động (khớp nối với TV4, TV5):**

```jsx
import LikeButton from '../../features/feed/LikeButton.jsx';        // TV4 (K5)
import CommentSection from '../../features/feed/CommentSection.jsx'; // TV4 (K6)
import ReportModal from '../../features/reports/ReportModal.jsx';    // TV5 (K9)

<LikeButton postId={post._id} liked={post.likedByMe} count={post.likeCount} />
<CommentSection postId={post._id} />
<ReportModal isOpen={reportOpen} onClose={() => setReportOpen(false)} postId={post._id} />
```

- Nút "Báo cáo" (`FlagIcon`, `variant="text"`): chỉ hiện khi đã đăng nhập **và không phải chủ bài**. Khách bấm thì chuyển tới `/login`.
- Chủ bài: nút "Sửa" (`as={Link} to={`/posts/${id}/edit`}`) và "Xoá". Admin không phải chủ bài: chỉ có "Xoá".
- Xoá: mở `<Modal>` xác nhận (không dùng `window.confirm`), gọi `api.delete`, rồi `toast.success('Đã xoá nhật ký')` và `navigate('/users/' + user.id)` (admin thì `navigate('/')`).

### Việc 10: Dữ liệu mẫu bài viết (K12)

`server/src/seeds/data/posts.js`: `seedPosts(users)` tạo **khoảng 50 bài**, chia cho các thành viên (admin không đăng bài, `khoa@noma.vn` có 1 đến 2 bài):

- Địa điểm lấy từ danh sách ở mục 6 (phải có trong `placeCoords.js`), viết tự nhiên như "Phố cổ Hội An, Quảng Nam", "Đà Lạt, Lâm Đồng".
- Tiêu đề và nội dung tiếng Việt có dấu, mỗi bài 2 đến 4 đoạn (viết 10 đến 15 mẫu rồi phối với địa điểm). Hashtag 2 đến 4 cái.
- Ảnh: 0 đến 3 ảnh `https://picsum.photos/seed/noma-<số bài>-<số ảnh>/1200/800`. Khoảng 15% bài không có ảnh, để thấy kiểu "bưu thiếp" của TV1.
- `travelDate` rải trong 2025 đến 2026. `cost` từ 300.000 đến 15.000.000, làm tròn nghìn. Khoảng 20% bài `visibility: 'followers'`.
- `createdAt` rải đều 60 ngày gần đây, để bảng tin và Khám phá có thứ tự đẹp. Mongoose tự đặt `createdAt` khi chèn, nên **sau** `insertMany` cập nhật bằng driver gốc:

```js
const posts = await Post.insertMany(docs);
await Post.collection.bulkWrite(posts.map((p, i) => {
  const at = new Date(Date.now() - (posts.length - i) * 29 * 60 * 60 * 1000); // cách nhau khoảng 29 giờ
  return { updateOne: { filter: { _id: p._id }, update: { $set: { createdAt: at, updatedAt: at } } } };
}));
return Post.find({ _id: { $in: posts.map((p) => p._id) } }).sort({ createdAt: 1 });
```

Sau khi cả nhóm điền xong 4 file data: chạy `npm run seed` hai lần (lần hai phải chạy không lỗi), rồi sửa bảng **"Tài khoản demo"** trong `README.md`:

| Vai trò | Email | Mật khẩu |
| --- | --- | --- |
| Admin | admin@noma.vn | 123456 |
| Thành viên | lan@noma.vn | 123456 |
| Tài khoản bị khoá (demo mở khoá) | khoa@noma.vn | 123456 |

### Bạn cung cấp / bạn cần

- Bạn **cung cấp**: toàn bộ API `/posts`, `canViewPost` / `buildVisibleFilter` (TV1, TV4 đang dùng), 5 trang, `seed.js` + `random.js`.
- Bạn **cần**: `<PostTile>` (TV1, có sẵn), `<FollowButton>` (TV2, có sẵn), `useInfiniteScroll`, `<LikeButton>`, `<CommentSection>`, `formatTimeAgo`, `attachLikedByMe`, `removePostInteractions` (TV4), `<ReportModal>`, `removePostNotifications` (TV5), file seed của TV2, TV4, TV5.

### Checklist hoàn thành

- [ ] Khách vào `/` thấy lưới bài công khai, cuộn xuống tự tải thêm, không lặp bài.
- [ ] `/search?location=Hội An` ra đúng bài. Bấm hashtag ở trang chi tiết ra trang tìm kiếm theo hashtag.
- [ ] Đăng bài 7 ảnh: bị chặn ở client. Ảnh 6 MB: bị chặn. Đăng thành công thì chuyển tới trang chi tiết.
- [ ] Sửa bài: xoá 1 ảnh cũ + thêm 1 ảnh mới thì lưu đúng. Người khác vào `/posts/:id/edit` thì thấy thông báo không có quyền.
- [ ] Chi tiết bài: thích / bỏ thích đổi ngay, bình luận và trả lời được, báo cáo được (lần 2 báo "đã báo cáo"), theo dõi tác giả được.
- [ ] Khách mở bài "chỉ người theo dõi" thấy lời mời đăng nhập. Thành viên chưa theo dõi thấy thông báo 403.
- [ ] Xoá bài: like, bình luận, thông báo của bài cũng mất (kiểm tra bằng MongoDB Compass).
- [ ] `npm run seed` chạy 2 lần liên tiếp không lỗi, Khám phá có khoảng 50 bài, bản đồ trang cá nhân có điểm.
