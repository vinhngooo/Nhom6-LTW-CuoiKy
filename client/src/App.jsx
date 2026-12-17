import { Routes, Route } from 'react-router-dom';
import MainLayout from './layouts/MainLayout.jsx';
import AuthLayout from './layouts/AuthLayout.jsx';
import AdminLayout from './layouts/AdminLayout.jsx';

import ExplorePage from './pages/explore/ExplorePage.jsx';
import SearchPage from './pages/search/SearchPage.jsx';
import FeedPage from './pages/feed/FeedPage.jsx';
import PostCreatePage from './pages/posts/PostCreatePage.jsx';
import PostDetailPage from './pages/posts/PostDetailPage.jsx';
import PostEditPage from './pages/posts/PostEditPage.jsx';
import ProfilePage from './pages/profile/ProfilePage.jsx';
import EditProfilePage from './pages/profile/EditProfilePage.jsx';
import NotificationsPage from './pages/notifications/NotificationsPage.jsx';
import LoginPage from './pages/auth/LoginPage.jsx';
import RegisterPage from './pages/auth/RegisterPage.jsx';
import AdminReportsPage from './pages/admin/AdminReportsPage.jsx';
import AdminUsersPage from './pages/admin/AdminUsersPage.jsx';
import AdminStatsPage from './pages/admin/AdminStatsPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';
import ProtectedRoute from './components/common/ProtectedRoute.jsx'; //tv2
import AdminRoute from './components/common/AdminRoute.jsx'; //tv2

// Cây route đã thống nhất. TV2 bọc các route cần đăng nhập bằng <ProtectedRoute>
// và nhánh /admin bằng <AdminRoute> (dùng <Navigate /> để chuyển hướng).
const App = () => (
  <Routes>
    <Route element={<MainLayout />}>
      <Route index element={<ExplorePage />} />
      <Route path="search" element={<SearchPage />} />
      <Route path="posts/:id" element={<PostDetailPage />} />
      <Route path="users/:id" element={<ProfilePage />} />

      <Route element={<ProtectedRoute />}>
        <Route path="feed" element={<FeedPage />} />
        <Route path="posts/new" element={<PostCreatePage />} />
        <Route path="posts/:id/edit" element={<PostEditPage />} />
        <Route path="settings/profile" element={<EditProfilePage />} />
        <Route path="notifications" element={<NotificationsPage />} />
      </Route>
    </Route>

    <Route element={<AuthLayout />}>
      <Route path="login" element={<LoginPage />} />
      <Route path="register" element={<RegisterPage />} />
    </Route>

    {/* Chỉ admin */}
    <Route element={<AdminRoute />}>
      <Route path="admin" element={<AdminLayout />}>
        <Route index element={<AdminReportsPage />} />
        <Route path="users" element={<AdminUsersPage />} />
        <Route path="stats" element={<AdminStatsPage />} />
      </Route>
    </Route>

    <Route path="*" element={<NotFoundPage />} />
  </Routes>
);

export default App;
