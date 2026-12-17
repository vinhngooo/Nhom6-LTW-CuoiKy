import { useState } from 'react';
import Button from '../../components/common/Button.jsx';
import TextField from '../../components/common/TextField.jsx';
import { useToast } from '../../contexts/ToastContext';
import ImagePicker from './ImagePicker.jsx';
import useImagePicker from './useImagePicker';

const VISIBILITY_OPTIONS = [
  { value: 'public', label: 'Công khai', hint: 'Ai cũng xem được nhật ký này.' },
  { value: 'followers', label: 'Chỉ người theo dõi', hint: 'Chỉ người đang theo dõi bạn mới xem được.' },
];

const toValues = (post) => ({
  title: post?.title ?? '',
  content: post?.content ?? '',
  location: post?.location ?? '',
  travelDate: post?.travelDate ? String(post.travelDate).slice(0, 10) : '',
  cost: post?.cost === undefined || post?.cost === null ? '' : String(post.cost),
  visibility: post?.visibility ?? 'public',
  hashtags: (post?.hashtags ?? []).join(', '),
});

const validate = (values) => {
  const errors = {};
  const title = values.title.trim();
  const content = values.content.trim();
  const location = values.location.trim();

  if (!title) errors.title = 'Tiêu đề là bắt buộc';
  else if (title.length > 150) errors.title = 'Tiêu đề tối đa 150 ký tự';

  if (!content) errors.content = 'Nội dung là bắt buộc';
  else if (content.length > 10000) errors.content = 'Nội dung tối đa 10000 ký tự';

  if (!location) errors.location = 'Địa điểm là bắt buộc';
  else if (location.length > 200) errors.location = 'Địa điểm tối đa 200 ký tự';

  if (!values.travelDate || Number.isNaN(new Date(values.travelDate).getTime())) {
    errors.travelDate = 'Ngày đi là bắt buộc';
  }

  if (values.cost !== '') {
    const cost = Number(values.cost);
    if (!Number.isFinite(cost) || cost < 0) errors.cost = 'Chi phí không được âm';
  }

  return errors;
};

const buildFormData = (values, picker) => {
  const formData = new FormData();
  formData.append('title', values.title.trim());
  formData.append('content', values.content.trim());
  formData.append('location', values.location.trim());
  formData.append('travelDate', values.travelDate);
  formData.append('cost', values.cost === '' ? '0' : values.cost);
  formData.append('visibility', values.visibility);
  formData.append('hashtags', values.hashtags.trim());
  picker.files.forEach((file) => formData.append('images', file));
  picker.removed.forEach((path) => formData.append('removeImages', path));
  return formData;
};

const PostForm = ({ initialPost = null, submitLabel = 'Đăng bài', onSubmit }) => {
  const toast = useToast();
  const picker = useImagePicker(initialPost?.images ?? []);
  const [values, setValues] = useState(() => toValues(initialPost));
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const setField = (name, value) => {
    setValues((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const handleChange = (event) => setField(event.target.name, event.target.value);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (submitting) return;

    const nextErrors = validate(values);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    try {
      await onSubmit(buildFormData(values, picker));
    } catch (err) {
      const details = err.response?.data?.details;
      if (Array.isArray(details) && details.length > 0) {
        setErrors(Object.fromEntries(details.map((item) => [item.field, item.message])));
      } else {
        toast.error(err.response?.data?.message || 'Không thể lưu nhật ký, vui lòng thử lại');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const currentOption = VISIBILITY_OPTIONS.find((option) => option.value === values.visibility);

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
      <TextField
        label="Tiêu đề"
        name="title"
        value={values.title}
        onChange={handleChange}
        error={errors.title}
        placeholder="Ví dụ: 3 ngày săn mây ở Đà Lạt"
      />

      <TextField
        label="Nội dung"
        name="content"
        multiline
        rows={8}
        value={values.content}
        onChange={handleChange}
        error={errors.content}
        placeholder="Kể lại chuyến đi của bạn..."
      />

      <div className="grid gap-5 sm:grid-cols-2">
        <TextField
          label="Địa điểm"
          name="location"
          value={values.location}
          onChange={handleChange}
          error={errors.location}
          placeholder="VD: Phố cổ Hội An, Quảng Nam"
        />
        <TextField
          label="Ngày đi"
          name="travelDate"
          type="date"
          value={values.travelDate}
          onChange={handleChange}
          error={errors.travelDate}
        />
      </div>

      <TextField
        label="Chi phí (đ)"
        name="cost"
        type="number"
        min="0"
        step="1000"
        inputMode="numeric"
        value={values.cost}
        onChange={handleChange}
        error={errors.cost}
        placeholder="Có thể để trống"
      />

      <div className="flex flex-col gap-1.5">
        <span id="post-visibility-label" className="text-sm font-semibold text-ink">
          Chế độ hiển thị
        </span>
        <div role="radiogroup" aria-labelledby="post-visibility-label" className="flex flex-wrap gap-2">
          {VISIBILITY_OPTIONS.map((option) => {
            const selected = values.visibility === option.value;
            return (
              <button
                key={option.value}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => setField('visibility', option.value)}
                className={`cursor-pointer rounded-full border px-4 py-2 text-sm font-medium transition active:opacity-70 ${
                  selected ? 'border-primary bg-tint text-tint-ink' : 'border-line bg-surface text-ink-soft hover:bg-subtle'
                }`}
              >
                {option.label}
              </button>
            );
          })}
        </div>
        {currentOption && <p className="text-xs text-muted">{currentOption.hint}</p>}
        {errors.visibility && <p className="text-xs font-medium text-danger">{errors.visibility}</p>}
      </div>

      <TextField
        label="Hashtag"
        name="hashtags"
        value={values.hashtags}
        onChange={handleChange}
        error={errors.hashtags}
        placeholder="dulich, bien, mua-he"
      />

      <ImagePicker picker={picker} error={errors.images} />

      <div className="pt-2">
        <Button type="submit" size="lg" loading={submitting}>
          {submitLabel}
        </Button>
      </div>
    </form>
  );
};

export default PostForm;