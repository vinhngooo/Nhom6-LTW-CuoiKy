import { configureStore } from '@reduxjs/toolkit';
import feedReducer from '../features/feed/feedSlice.js';

// Redux store của cả app. Thành viên khác cần slice riêng thì thêm vào `reducer` bên dưới.
const store = configureStore({
  reducer: {
    feed: feedReducer,
  },
});

export default store;
