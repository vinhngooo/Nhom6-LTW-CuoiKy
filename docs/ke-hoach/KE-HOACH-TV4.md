# Noma: kế hoạch hoàn thiện, phần của TV4 – Bảng tin, Thích, Bình luận, Redux

> File dành riêng cho **TV4**. Mục 1 đến 7 là bối cảnh chung của cả nhóm (giống nhau ở 4 file), **mục 8 là việc của bạn**.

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

## 8. Việc của bạn: TV4 (Bảng tin, Thích, Bình luận, Redux store)

Code của bạn ở PR #26 (gồm luôn #21 và #25) làm khá kỹ: optimistic update, chặn gọi trùng bằng `condition`, cuộn vô hạn có dọn observer, bình luận 2 cấp. Nhưng PR được viết lúc phần của người khác chưa có, nên giờ có **xung đột**, **gọi sai hàm thông báo** (không thông báo nào được tạo), **thiếu kiểm tra quyền xem bài**, và **giao diện dùng màu không tồn tại**. TV3 cũng cần bạn đưa ra vài thứ dùng chung.

File bạn được sửa: mọi file trong PR #26, thêm `server/src/services/like.service.js`, `seeds/data/interactions.js`, `client/src/utils/formatTime.js`, `client/src/store/*`, `client/src/main.jsx`.

### Việc 1: Giải xung đột PR #26. Làm ngay

Xung đột ở 3 file: `client/package.json`, `client/package-lock.json`, `client/src/main.jsx`. Nguyên nhân: `main` đã thêm `leaflet`/`react-leaflet` (bản đồ của TV1) và bọc `ThemeProvider` + `ToastProvider`, còn nhánh của bạn thêm `@reduxjs/toolkit`/`react-redux` và `Provider store`.

```bash
git checkout feature/feed-like-comment
git pull
git merge origin/main
```

- `client/package.json`: giữ **cả 4** gói trong `dependencies`: `@reduxjs/toolkit`, `leaflet`, `react-leaflet`, `react-redux` (cùng các gói cũ), xếp theo thứ tự chữ cái, xoá các dấu `<<<<<<<`, `=======`, `>>>>>>>`.
- `client/package-lock.json`: không sửa tay. Lấy bản của main rồi để npm tự thêm phần của bạn:

```bash
cd client && git checkout --theirs package-lock.json && npm install && cd ..
```

- `client/src/main.jsx`: thay toàn bộ bằng nội dung dưới. Đã thử nội dung này: build được, lint sạch.

```jsx
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import { BrowserRouter } from 'react-router-dom';
import App from './App.jsx';
import store from './store/index.js';
import './index.css';
import { AuthProvider } from './contexts/AuthContext';
import { ThemeProvider } from './contexts/ThemeContext';
import { ToastProvider } from './contexts/ToastContext';
import AuthStoreSync from './store/AuthStoreSync.jsx';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Provider store={store}>
      <ThemeProvider>
        <ToastProvider>
          <BrowserRouter>
            <AuthProvider>
              <AuthStoreSync />
              <App />
            </AuthProvider>
          </BrowserRouter>
        </ToastProvider>
      </ThemeProvider>
    </Provider>
  </StrictMode>,
);
```

(`AuthStoreSync` tạo ở Việc 9. Nếu chưa làm tới thì tạm bỏ dòng import và dòng `<AuthStoreSync />`.)

```bash
git add -A && git commit
cd client && npm run lint && npm run build
```

Merge #26 xong thì #21 và #25 thường được GitHub tự đánh dấu đã merge (commit của chúng nằm trong #26). Nếu không thì đóng tay, ghi "đã gộp vào #26".

### Việc 2: Bỏ `services/teammates.js`, import thẳng

File này được viết để chạy khi TV2/TV3/TV5 chưa merge. Giờ mọi thứ đã có trên `main`, nên nó chỉ còn làm rối code và che lỗi. Nó còn chứa `fallbackAuthenticate` **bỏ qua kiểm tra tài khoản bị khoá**. Xoá file, đổi import trong các file route và controller:

```js
import { authenticate } from '../middlewares/auth.js';
import optionalAuth from '../middlewares/optionalAuth.js';
import canViewPost from '../middlewares/canViewPost.js';
import Post from '../models/Post.js';
import Follow from '../models/Follow.js';
import { createNotification } from '../services/notification.service.js';
```

Bỏ `requireModel(...)` và `currentUserId(req)`. Dùng `req.user._id` (ObjectId), hoặc `req.user.id` khi cần so sánh chuỗi.

### Việc 3: Thông báo không bao giờ được tạo (lỗi khớp nối K1)

**Lỗi:** `notify({ recipient, sender: userId, type, post })` truyền `sender`, nhưng hàm của TV5 là `createNotification({ recipient, actor, type, post })` và **trả về `null` ngay nếu thiếu `actor`**. Kết quả là thích hay bình luận đều **không tạo thông báo nào**, và cũng không báo lỗi gì.

**Sửa:** gọi thẳng `createNotification`, bọc lỗi để thao tác chính không hỏng:

```js
const notifySafe = async (payload) => {
  try {
    await createNotification(payload);
  } catch (err) {
    console.error('Không tạo được thông báo:', err.message);
  }
};

// like
await notifySafe({ recipient: post.author, actor: req.user._id, type: 'like', post: post._id });
// comment
await notifySafe({ recipient: post.author, actor: req.user._id, type: 'comment', post: post._id });
// trả lời: báo cho chủ bình luận gốc (nếu khác chủ bài)
await notifySafe({ recipient: parent.author, actor: req.user._id, type: 'reply', post: post._id });
```

`type: 'reply'` chưa có trong enum của model Notification. TV5 sẽ thêm. Trước khi TV5 thêm, dòng trả lời chỉ ghi log lỗi chứ không làm hỏng bình luận. Bỏ trường `comment` khỏi payload vì model không có trường này.

### Việc 4: Thiếu kiểm tra quyền xem bài khi thích / bình luận

**Lỗi:** ai có id bài cũng thích được, bình luận được, và **đọc được bình luận** của bài "chỉ người theo dõi" hoặc bài admin đã ẩn. Route GET bình luận còn không có xác thực.

**Sửa:** dùng `canViewPost` của TV3. Middleware này đọc được `req.params.postId` (router của bạn có `mergeParams`) và gắn `req.post`:

```js
// likes.routes.js
router.post('/', authenticate, canViewPost, likePost);
router.delete('/', authenticate, canViewPost, unlikePost);

// postComments.routes.js
router.get('/', optionalAuth, canViewPost, listComments);
router.post('/', authenticate, canViewPost, commentRules, validate, createComment);
```

Trong controller dùng `req.post` thay cho `findPostOr404`. Với `deleteComment`: chủ bình luận hoặc admin được xoá (giữ nguyên logic). Thêm: **chủ bài cũng được xoá bình luận trên bài của mình**. Lấy bài bằng `Post.findById(comment.post).select('author')`.

### Việc 5: Các sửa nhỏ phía server

1. **Bảng tin hiện cả bài admin đã ẩn.** Thêm `hidden: { $ne: true }` vào truy vấn trong `feed.controller.js`. Nên lấy thêm cả bài của chính mình để vừa đăng xong là thấy: `author: { $in: [...authorIds, req.user._id] }`.
2. `AUTHOR_FIELDS = 'username displayName fullName name avatar'`: User chỉ có `name`. Đổi thành `'name avatar'` ở `feed.controller.js` và `comment.controller.js`.
3. `validators/comment.validator.js` tự viết lại hàm `validate`. Xoá hàm đó, dùng middleware chung: `import validate from '../middlewares/validate.js'`. Chỉ giữ `commentRules`.
4. Thứ tự trong `likePost`: `Like.create` trước rồi mới `$inc` (đúng, giữ nguyên). Trong `unlikePost`: `likeCount` trả về `Math.max(..., 0)` (đúng).

### Việc 6: `server/src/services/like.service.js` cho TV3 (khớp nối K3, K4)

```js
import Like from '../models/Like.js';
import Comment from '../models/Comment.js';

// Thêm likedByMe vào mỗi bài (posts là object thường, VD kết quả .lean()). Khách: luôn false. Một truy vấn duy nhất.
export const attachLikedByMe = async (posts, userId) => {
  if (!userId || posts.length === 0) return posts.map((p) => ({ ...p, likedByMe: false }));
  const liked = await Like.find({ user: userId, post: { $in: posts.map((p) => p._id) } }).select('post').lean();
  const ids = new Set(liked.map((l) => String(l.post)));
  return posts.map((p) => ({ ...p, likedByMe: ids.has(String(p._id)) }));
};

// Gọi khi xoá bài
export const removePostInteractions = async (postId) => {
  await Promise.all([Like.deleteMany({ post: postId }), Comment.deleteMany({ post: postId })]);
};
```

Dùng luôn `attachLikedByMe` trong `feed.controller.js` thay cho đoạn tự tính `likedIds`. Báo TV3 khi PR có hàm này đã merge.

### Việc 7: Giao diện dùng đúng design system

**Lỗi:** các component dùng `bg-brand-50`, `text-brand-600`, `text-brand-700`. **Màu `brand` không được khai báo** trong `client/src/index.css`, nên các chữ và link đó không có màu. Ngoài ra `slate-*`/`rose-*` lệch hẳn với phần còn lại của app (TV1 đã làm theme sáng/tối bằng token).

Đổi theo bảng:

| Đang dùng | Đổi thành |
| --- | --- |
| `bg-white dark:bg-slate-800`, `border-slate-200 dark:border-slate-700` | `bg-surface`, `border-line` (tự đổi theo theme, bỏ hết `dark:`) |
| `text-slate-500/600` | `text-muted` / `text-ink-soft` |
| `hover:bg-slate-100 dark:hover:bg-slate-700` | `hover:bg-subtle` |
| `text-brand-600`, `text-brand-700` | `text-tint-ink` (link) hoặc `text-primary` |
| `text-rose-600` (đã thích) | `text-primary`, hoặc giữ màu đỏ tim bằng `text-danger` |
| `rounded-xl` thẻ bài | `rounded-[18px]` |
| Ô tròn chữ cái đầu tự làm | `<Avatar name={author.name} src={author.avatar} size={40} />` (bình luận: `size={32}`) |
| Nút tự làm | `<Button variant="text" size="sm">` |
| Banner `actionError` | `useToast().error(message)`, bỏ `actionError` khỏi state |
| Khung xám "bảng tin trống" | `<EmptyState title=... action={<Button as={Link} to="/">Khám phá</Button>} />` |
| "Đang tải thêm..." | `<Spinner />` |

`client/src/hooks/useCurrentUser.js` đang dùng `import.meta.glob` để đoán xem AuthContext có tồn tại không. Giờ AuthContext đã có, nên viết lại cho gọn:

```js
import { useAuth } from '../contexts/AuthContext';
const useCurrentUser = () => {
  const { user } = useAuth();
  return { user, userId: user ? String(user.id) : null, isAdmin: user?.role === 'admin', isLoggedIn: Boolean(user) };
};
export default useCurrentUser;
```

`client/src/utils/format.js`: bỏ `getDisplayName`, `getInitial` (dùng `author.name` và `Avatar`), bỏ `getImageUrl` (đường dẫn ảnh dùng thẳng được). Chuyển `formatTimeAgo` sang **`client/src/utils/formatTime.js`** (khớp nối K8, TV5 và TV3 dùng chung), rồi xoá `format.js`.

`PostCard`: hiện thêm ngày đi + chi phí (`formatMonthYear`, `formatMoney` trong `utils/formatNumber.js`), hashtag (link `/search?hashtag=`), và lưới tối đa 3 ảnh thay vì chỉ ảnh đầu.

### Việc 8: `LikeButton` dùng được ngoài bảng tin (khớp nối K5)

**Vấn đề:** `toggleLike` hiện chỉ cập nhật bài **nằm trong `state.feed.items`**. TV3 đặt `<LikeButton>` trên trang chi tiết bài (bài không có trong bảng tin) thì bấm sẽ không đổi gì trên giao diện, và `condition` cũng không chặn được bấm liên tục.

**Sửa:** thêm vào slice một bảng `likes` theo `postId`, đây là "nguồn sự thật" cho mọi nút thích:

```js
// initialState
likes: {}, // { [postId]: { liked, likeCount, pending } }

// thunk: truyền thêm số hiện tại
export const toggleLike = createAsyncThunk('feed/toggleLike', async ({ postId, liked }, { rejectWithValue }) => { /* giữ nguyên */ }, {
  condition: ({ postId }, { getState }) => !getState().feed.likes[postId]?.pending,
});

// pending: ghi vào likes[postId] VÀ cập nhật bài trong items nếu có
.addCase(toggleLike.pending, (state, action) => {
  const { postId, liked, likeCount } = action.meta.arg;
  const next = { liked: !liked, likeCount: Math.max(likeCount + (liked ? -1 : 1), 0), pending: true };
  state.likes[postId] = next;
  const post = findPost(state, postId);
  if (post) Object.assign(post, { likedByMe: next.liked, likeCount: next.likeCount });
})
// fulfilled: likes[postId] = { liked, likeCount từ server, pending: false } + đồng bộ items
// rejected: hoàn tác về { liked, likeCount } ban đầu (giữ logic 409/404 hiện có) + toast lỗi

export const selectLikeOf = (postId) => (state) => state.feed.likes[postId];
```

```jsx
// LikeButton.jsx: props giữ nguyên tên { postId, liked, count }
const override = useSelector(selectLikeOf(postId));
const isLiked = override?.liked ?? liked;
const likeCount = override?.likeCount ?? count ?? 0;
// bấm: dispatch(toggleLike({ postId, liked: isLiked, likeCount }))
```

Như vậy Bảng tin, Chi tiết bài, và sau này Khám phá đều dùng chung một nút. Thích ở trang chi tiết xong quay lại bảng tin vẫn thấy đúng trạng thái.

`CommentSection` đã dùng được ở mọi nơi (lưu theo `commentsByPost[postId]`). Thêm tiêu đề "Bình luận (N)" (N = số bình luận đã tải) để TV3 không phải tự đếm. Chặn gửi khi nội dung chỉ có khoảng trắng (đã có). Thay `window.confirm` xoá bình luận bằng `<Modal>` xác nhận nếu kịp.

### Việc 9: Đổi tài khoản thì store vẫn giữ dữ liệu người cũ

**Lỗi:** A đăng xuất, B đăng nhập trên cùng tab thì Redux vẫn giữ bảng tin, trạng thái thích và bình luận của A. B thấy bảng tin của A một lúc và nút tim hiện sai.

**Sửa:** thêm reducer `resetFeed: () => initialState` và tạo `client/src/store/AuthStoreSync.jsx`:

```jsx
import { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { useAuth } from '../contexts/AuthContext';
import { resetFeed } from '../features/feed/feedSlice.js';

// Mỗi khi người đăng nhập đổi (đăng nhập, đăng xuất, đổi tài khoản) thì xoá dữ liệu của người cũ trong store
const AuthStoreSync = () => {
  const { user } = useAuth();
  const dispatch = useDispatch();
  const userId = user?.id ?? null;
  useEffect(() => {
    dispatch(resetFeed());
  }, [dispatch, userId]);
  return null;
};

export default AuthStoreSync;
```

Đặt `<AuthStoreSync />` trong `main.jsx` như ở Việc 1.

### Việc 10: Dữ liệu mẫu thích + bình luận (K12)

`server/src/seeds/data/interactions.js`, export `seedLikesAndComments(users, posts)`:

- Mỗi bài 0 đến 10 lượt thích từ thành viên ngẫu nhiên (không phải tác giả, không trùng người). Dùng `random.js` chung.
- Mỗi bài 0 đến 5 bình luận gốc, khoảng 1/3 bình luận gốc có 1 đến 2 câu trả lời (`parentComment`). Viết khoảng 20 câu bình luận tiếng Việt tự nhiên để chọn ngẫu nhiên. `createdAt` của bình luận **sau** `createdAt` của bài (cập nhật bằng `Comment.collection.bulkWrite` như TV3 làm với bài).
- Cuối hàm **đồng bộ lại `likeCount`, `commentCount`** của từng bài bằng số thật vừa tạo (`Post.bulkWrite` với `$set`).
- Trả về `{ likes, comments }`. Không tạo thông báo ở đây (TV5 sinh từ Like/Comment).

### Bạn cung cấp / bạn cần

- Bạn **cung cấp**: `<LikeButton postId liked count />` (K5), `<CommentSection postId />` (K6), `useInfiniteScroll` (K7), `formatTimeAgo` (K8), `attachLikedByMe` + `removePostInteractions` (K3, K4), Redux store (thành viên khác cần slice thì thêm vào `store/index.js`), seed thích + bình luận.
- Bạn **cần**: `createNotification` (TV5, có sẵn, nhớ dùng `actor`), `canViewPost` (TV3, có sẵn), `authenticate`/`optionalAuth` (TV2/TV1, có sẵn), `useAuth` (TV2), design system (TV1).

### Checklist hoàn thành

- [ ] PR #26 hết xung đột, đã merge. `npm run lint` và `npm run build` 0 lỗi.
- [ ] Thích bài thì chủ bài nhận thông báo "đã thích bài viết của bạn". Bình luận và trả lời cũng có thông báo.
- [ ] Thành viên chưa theo dõi gọi `POST /api/posts/<id bài followers>/likes` bằng Postman: nhận 403. Bài bị ẩn: nhận 404.
- [ ] Bảng tin: không hiện bài bị ẩn. Cuộn tới cuối hiện "Bạn đã xem hết". Mất mạng thì có nút Thử lại.
- [ ] Bấm tim liên tục 5 lần nhanh: số đếm cuối cùng đúng với server (tải lại trang để so).
- [ ] Thích ở trang chi tiết bài, quay lại bảng tin: tim vẫn đỏ, số đúng.
- [ ] Đăng xuất A, đăng nhập B: bảng tin là của B ngay, không nháy bài của A.
- [ ] Giao diện tối: thẻ bài, bình luận, nút đều đọc rõ, không còn khối trắng.
