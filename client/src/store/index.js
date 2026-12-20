import { configureStore } from '@reduxjs/toolkit';
import feedReducer from '../features/feed/feedSlice.js';
import notificationsReducer from '../features/notifications/notificationsSlice.js';

// Redux store của cả app. Thành viên khác cần slice riêng thì thêm vào `reducer` bên dưới.
const store = configureStore({
  reducer: {
    feed: feedReducer,
    notifications: notificationsReducer,
  },
});

export default store;