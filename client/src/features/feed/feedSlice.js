import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import api from '../../services/api.js';

export const PAGE_SIZE = 10;

const toError = (error) => ({
  status: error.response?.status ?? null,
  message: error.response?.data?.message ?? error.message,
});

// ───────────────────────── Bảng tin ─────────────────────────

// Tải một trang bảng tin. Bỏ qua nếu đang có request tải bảng tin chạy (tránh gọi trùng khi cuộn nhanh / StrictMode).
export const fetchFeed = createAsyncThunk(
  'feed/fetchFeed',
  async ({ page = 1 }, { rejectWithValue }) => {
    try {
      const { data } = await api.get('/feed', { params: { page, limit: PAGE_SIZE } });
      return data; // { items, page, hasMore }
    } catch (error) {
      return rejectWithValue(toError(error));
    }
  },
  { condition: (_, { getState }) => !['loading', 'loadingMore'].includes(getState().feed.status) },
);

// ───────────────────────── Thích (optimistic update) ─────────────────────────

// `liked` là trạng thái TRƯỚC khi bấm. Reducer `pending` đã đổi giao diện ngay,
// nếu server lỗi thì reducer `rejected` hoàn tác.
export const toggleLike = createAsyncThunk(
  'feed/toggleLike',
  async ({ postId, liked }, { rejectWithValue }) => {
    try {
      const { data } = liked ? await api.delete(`/posts/${postId}/likes`) : await api.post(`/posts/${postId}/likes`);
      return { postId, ...data }; // { liked, likeCount }
    } catch (error) {
      return rejectWithValue(toError(error));
    }
  },
  {
    // Đang chờ server trả lời cho bài này thì bỏ qua cú bấm tiếp theo
    condition: ({ postId }, { getState }) => !getState().feed.likes[postId]?.pending,
  },
);

// ───────────────────────── Bình luận ─────────────────────────

export const fetchComments = createAsyncThunk(
  'feed/fetchComments',
  async (postId, { rejectWithValue }) => {
    try {
      const { data } = await api.get(`/posts/${postId}/comments`);
      return { postId, items: data.items };
    } catch (error) {
      return rejectWithValue(toError(error));
    }
  },
  { condition: (postId, { getState }) => getState().feed.commentsByPost[postId]?.status !== 'loading' },
);

export const addComment = createAsyncThunk('feed/addComment', async ({ postId, content, parentComment = null }, { rejectWithValue }) => {
  try {
    const { data } = await api.post(`/posts/${postId}/comments`, { content, parentComment });
    return { postId, comment: data.comment, commentCount: data.commentCount };
  } catch (error) {
    return rejectWithValue(toError(error));
  }
});

export const deleteComment = createAsyncThunk('feed/deleteComment', async ({ postId, commentId }, { rejectWithValue }) => {
  try {
    const { data } = await api.delete(`/comments/${commentId}`);
    return { postId, commentId, commentCount: data.commentCount };
  } catch (error) {
    return rejectWithValue(toError(error));
  }
});

// ───────────────────────── Slice ─────────────────────────

const initialState = {
  likes: {}, // { [postId]: { liked, likeCount, pending } } — nguồn sự thật cho mọi nút thích
  items: [],
  page: 0,
  hasMore: true,
  status: 'idle', // idle | loading (trang đầu) | loadingMore | succeeded | failed
  error: null, // { status, message } của lần tải bảng tin gần nhất
  actionError: null, // lỗi của thao tác thích / bình luận, hiện thành banner
  commentsByPost: {}, // { [postId]: { items, status, error } }
};

const findPost = (state, postId) => state.items.find((item) => item._id === postId);

const ensureComments = (state, postId) => {
  state.commentsByPost[postId] ??= { items: [], status: 'idle', error: null };
  return state.commentsByPost[postId];
};

// Redux Toolkit dùng Immer: trong reducer ta viết như "sửa trực tiếp" (item.likeCount += 1),
// nhưng thực chất Immer tạo ra state mới và giữ nguyên state cũ (bất biến).
const feedSlice = createSlice({
  name: 'feed',
  initialState,
  reducers: {
    clearActionError: (state) => {
      state.actionError = null;
    },
    resetFeed: () => initialState,
  },
  extraReducers: (builder) => {
    builder
      // Bảng tin
      .addCase(fetchFeed.pending, (state, action) => {
        state.status = action.meta.arg.page > 1 ? 'loadingMore' : 'loading';
        state.error = null;
      })
      .addCase(fetchFeed.fulfilled, (state, action) => {
        const { items, page, hasMore } = action.payload;
        if (page <= 1) {
          state.items = items;
        } else {
          const known = new Set(state.items.map((item) => item._id));
          state.items.push(...items.filter((item) => !known.has(item._id)));
        }
        state.page = page;
        state.hasMore = hasMore;
        state.status = 'succeeded';
      })
      .addCase(fetchFeed.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload ?? { status: null, message: action.error.message };
      })

      // Thích
      .addCase(toggleLike.pending, (state, action) => {
        const { postId, liked, likeCount } = action.meta.arg;
        const baseCount = likeCount ?? findPost(state, postId)?.likeCount ?? 0;
        const next = {
          liked: !liked,
          likeCount: Math.max(baseCount + (liked ? -1 : 1), 0),
          pending: true,
        };
        state.likes[postId] = next;
        const post = findPost(state, postId);
        if (post) {
          post.likePending = true;
          post.likedByMe = next.liked;
          post.likeCount = next.likeCount;
        }
        state.actionError = null;
      })
      .addCase(toggleLike.fulfilled, (state, action) => {
        const { postId, liked, likeCount } = action.payload;
        state.likes[postId] = { liked, likeCount, pending: false };
        const post = findPost(state, postId);
        if (post) {
          post.likePending = false;
          post.likedByMe = liked;
          post.likeCount = likeCount; // đồng bộ lại số đếm thật từ server
        }
      })
      .addCase(toggleLike.rejected, (state, action) => {
        if (action.meta.condition) return; // bị `condition` bỏ qua, chưa gửi request, không có gì để hoàn tác
        const { postId, liked, likeCount } = action.meta.arg;
        const post = findPost(state, postId);
        const status = action.payload?.status;
        // 409 khi thích = server đã có like; 404 khi bỏ thích = server chưa có like → trạng thái thật khớp với cú bấm
        const serverAlreadyThere = (!liked && status === 409) || (liked && status === 404);
        const revertedLiked = serverAlreadyThere ? !liked : liked;
        const revertedCount = Math.max(likeCount ?? post?.likeCount ?? 0, 0);

        state.likes[postId] = { liked: revertedLiked, likeCount: revertedCount, pending: false };
        if (post) {
          post.likePending = false;
          post.likedByMe = revertedLiked;
          post.likeCount = revertedCount;
        }
        if (!serverAlreadyThere) {
          state.actionError = action.payload?.message ?? 'Không thể cập nhật lượt thích';
        }
      })

      // Bình luận
      .addCase(fetchComments.pending, (state, action) => {
        const entry = ensureComments(state, action.meta.arg);
        entry.status = 'loading';
        entry.error = null;
      })
      .addCase(fetchComments.fulfilled, (state, action) => {
        const entry = ensureComments(state, action.payload.postId);
        entry.items = action.payload.items;
        entry.status = 'succeeded';
      })
      .addCase(fetchComments.rejected, (state, action) => {
        if (action.meta.condition) return;
        const entry = ensureComments(state, action.meta.arg);
        entry.status = 'failed';
        entry.error = action.payload?.message ?? action.error.message;
      })
      .addCase(addComment.fulfilled, (state, action) => {
        const { postId, comment, commentCount } = action.payload;
        const entry = ensureComments(state, postId);
        if (!entry.items.some((item) => item._id === comment._id)) entry.items.push(comment);
        const post = findPost(state, postId);
        if (post) post.commentCount = commentCount;
      })
      .addCase(deleteComment.fulfilled, (state, action) => {
        const { postId, commentId, commentCount } = action.payload;
        const entry = ensureComments(state, postId);
        // Xóa bình luận gốc thì server xóa luôn câu trả lời, client làm tương tự
        entry.items = entry.items.filter((item) => item._id !== commentId && item.parentComment !== commentId);
        const post = findPost(state, postId);
        if (post) post.commentCount = commentCount;
      })
      .addCase(deleteComment.rejected, (state, action) => {
        state.actionError = action.payload?.message ?? 'Không thể xóa bình luận';
      });
  },
});

export const { clearActionError, resetFeed } = feedSlice.actions;

// Selector
const EMPTY_COMMENTS = { items: [], status: 'idle', error: null };
export const selectFeed = (state) => state.feed;
export const selectLikeOf = (postId) => (state) => state.feed.likes[postId];
export const selectCommentsOf = (postId) => (state) => state.feed.commentsByPost[postId] ?? EMPTY_COMMENTS;

export default feedSlice.reducer;
