import mongoose from 'mongoose';

export const MAX_POST_IMAGES = 6;
export const POST_VISIBILITIES = ['public', 'followers'];

const normalizeHashtags = (tags = []) => {
  const list = Array.isArray(tags) ? tags : tags == null ? [] : [tags];
  return [
    ...new Set(
      list
        .map((t) => String(t).normalize('NFC').trim().replace(/^#+/, '').toLowerCase())
        .filter(Boolean),
    ),
  ];
};

const postSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Tiêu đề là bắt buộc'],
      trim: true,
      maxlength: [150, 'Tiêu đề tối đa 150 ký tự'],
    },
    content: {
      type: String,
      required: [true, 'Nội dung là bắt buộc'],
      trim: true,
      maxlength: [10000, 'Nội dung tối đa 10000 ký tự'],
    },
    images: {
      type: [String],
      default: [],
      validate: {
        validator: (arr) => arr.length <= MAX_POST_IMAGES,
        message: `Mỗi bài viết tối đa ${MAX_POST_IMAGES} ảnh`,
      },
    },
    location: {
      type: String,
      required: [true, 'Địa điểm là bắt buộc'],
      trim: true,
      maxlength: [200, 'Địa điểm tối đa 200 ký tự'],
    },
    travelDate: {
      type: Date,
      required: [true, 'Ngày đi là bắt buộc'],
    },
    cost: {
      type: Number,
      default: 0,
      min: [0, 'Chi phí không được âm'],
    },
    visibility: {
      type: String,
      enum: {
        values: POST_VISIBILITIES,
        message: "Chế độ hiển thị chỉ nhận 'public' hoặc 'followers'",
      },
      default: 'public',
    },
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    hashtags: {
      type: [String],
      default: [],
      set: normalizeHashtags,
    },
    hidden: { type: Boolean, default: false },
    likeCount: { type: Number, default: 0, min: 0 },
    commentCount: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true },
);

postSchema.index({ createdAt: -1 });
postSchema.index({ hashtags: 1 });
postSchema.index({ location: 1 });
postSchema.index(
  { title: 'text', content: 'text', location: 'text', hashtags: 'text' },
  { default_language: 'none', name: 'post_text_search' },
);

const Post = mongoose.models.Post ?? mongoose.model('Post', postSchema);

export default Post;