import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import Avatar from '../../components/common/Avatar.jsx';
import Button from '../../components/common/Button.jsx';
import TextField from '../../components/common/TextField.jsx';

// Giống luật ở server (validators/user.validator.js, middlewares/uploadAvatar.js)
const NAME_MIN = 2;
const NAME_MAX = 50;
const BIO_MAX = 300;
const AVATAR_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const AVATAR_MAX_SIZE = 2 * 1024 * 1024;

const validate = ({ name, bio }) => {
  const errors = {};
  const trimmed = name.trim();
  if (!trimmed) errors.name = 'Vui lòng nhập tên';
  else if (trimmed.length < NAME_MIN || trimmed.length > NAME_MAX) {
    errors.name = `Tên từ ${NAME_MIN} đến ${NAME_MAX} ký tự`;
  }
  if (bio.trim().length > BIO_MAX) errors.bio = `Giới thiệu tối đa ${BIO_MAX} ký tự`;
  return errors;
};

const checkAvatar = (file) => {
  if (!AVATAR_TYPES.includes(file.type)) return 'Chỉ nhận ảnh JPG, PNG hoặc WEBP';
  if (file.size > AVATAR_MAX_SIZE) return 'Ảnh tối đa 2 MB';
  return null;
};

// Form sửa hồ sơ: form controlled, validate trước khi gửi, đổi ảnh đại diện có xem trước
const EditProfileForm = ({ user }) => {
  const navigate = useNavigate();
  const toast = useToast();
  const { updateUser } = useAuth();
  const fileInputRef = useRef(null);

  const [values, setValues] = useState({ name: user.name ?? '', bio: user.bio ?? '' });
  const [errors, setErrors] = useState({});
  const [avatarFile, setAvatarFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [saving, setSaving] = useState(false);

  // Tạo link xem trước cho ảnh mới chọn, thu hồi khi đổi ảnh khác hoặc rời trang
  useEffect(() => {
    if (!avatarFile) return undefined;
    const url = URL.createObjectURL(avatarFile);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [avatarFile]);

  const profilePath = `/users/${user.id}`;

  const handleChange = (event) => {
    const { name, value } = event.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    // Sửa ô nào thì bỏ lỗi của ô đó
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const handlePickAvatar = (event) => {
    const file = event.target.files?.[0];
    event.target.value = ''; // chọn lại cùng một file vẫn nhận
    if (!file) return;
    const error = checkAvatar(file);
    setErrors((prev) => ({ ...prev, avatar: error ?? undefined }));
    if (!error) setAvatarFile(file);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const nextErrors = validate(values);
    setErrors((prev) => ({ ...nextErrors, avatar: prev.avatar }));
    if (Object.keys(nextErrors).length > 0) return;

    const changes = {};
    const name = values.name.trim();
    const bio = values.bio.trim();
    if (name !== user.name) changes.name = name;
    if (bio !== (user.bio ?? '')) changes.bio = bio;

    if (Object.keys(changes).length === 0 && !avatarFile) {
      navigate(profilePath);
      return;
    }

    setSaving(true);
    let latest = user;
    try {
      if (Object.keys(changes).length > 0) {
        const res = await api.patch('/users/me', changes);
        latest = res.data.user;
      }
      if (avatarFile) {
        const formData = new FormData();
        formData.append('avatar', avatarFile);
        const res = await api.patch('/users/me/avatar', formData);
        latest = res.data.user;
      }
      updateUser(latest);
      toast.success('Đã lưu hồ sơ');
      navigate(profilePath);
    } catch (err) {
      // Phần đã lưu được (VD đổi tên xong, ảnh lỗi) vẫn cập nhật lên giao diện
      if (latest !== user) updateUser(latest);
      const data = err.response?.data;
      // Lỗi theo từng trường từ server -> hiện dưới ô tương ứng
      const fieldErrors = Object.fromEntries(
        (data?.details ?? []).filter((d) => d.field).map((d) => [d.field, d.message]),
      );
      if (Object.keys(fieldErrors).length > 0) setErrors((prev) => ({ ...prev, ...fieldErrors }));
      else toast.error(data?.message || 'Không lưu được hồ sơ, thử lại sau');
      setSaving(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="flex flex-col gap-6 rounded-[18px] border border-line bg-surface p-6"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <Avatar name={values.name || user.name} src={preview ?? user.avatar} size={96} className="font-display" />
        <div className="flex flex-col items-start gap-1.5">
          <Button variant="outline" size="sm" onClick={() => fileInputRef.current?.click()} disabled={saving}>
            Đổi ảnh đại diện
          </Button>
          <p className="text-xs font-medium text-muted">JPG, PNG hoặc WEBP, tối đa 2 MB</p>
          {errors.avatar && <p className="text-xs font-medium text-red-600">{errors.avatar}</p>}
          <input
            ref={fileInputRef}
            type="file"
            accept={AVATAR_TYPES.join(',')}
            onChange={handlePickAvatar}
            className="hidden"
            aria-label="Chọn ảnh đại diện"
          />
        </div>
      </div>

      <TextField
        label="Tên hiển thị"
        name="name"
        value={values.name}
        onChange={handleChange}
        error={errors.name}
        maxLength={NAME_MAX}
        autoComplete="name"
      />

      <div className="flex flex-col gap-1">
        <TextField
          label="Giới thiệu"
          name="bio"
          multiline
          rows={4}
          value={values.bio}
          onChange={handleChange}
          error={errors.bio}
          placeholder="Bạn là người đi đường thế nào?"
        />
        <p className={`self-end text-xs font-medium ${values.bio.length > BIO_MAX ? 'text-red-600' : 'text-muted'}`}>
          {values.bio.length}/{BIO_MAX}
        </p>
      </div>

      <div className="flex justify-end gap-2.5">
        <Button variant="outline" onClick={() => navigate(profilePath)} disabled={saving}>
          Huỷ
        </Button>
        <Button type="submit" loading={saving}>
          Lưu thay đổi
        </Button>
      </div>
    </form>
  );
};

export default EditProfileForm;
