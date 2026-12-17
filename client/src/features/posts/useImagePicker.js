import { useEffect, useState } from 'react';

export const MAX_IMAGES = 6;
const MAX_SIZE = 5 * 1024 * 1024;
const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

const useImagePicker = (initialImages = []) => {
  const [existing] = useState(initialImages);
  const [removed, setRemoved] = useState([]);
  const [files, setFiles] = useState([]);
  const [previews, setPreviews] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    const urls = files.map((file) => URL.createObjectURL(file));
    setPreviews(urls);
    return () => urls.forEach((url) => URL.revokeObjectURL(url));
  }, [files]);

  const total = existing.length - removed.length + files.length;

  const addFiles = (fileList) => {
    const incoming = Array.from(fileList ?? []);
    if (incoming.length === 0) return;

    const accepted = [];
    let message = '';
    let slots = MAX_IMAGES - total;

    incoming.forEach((file) => {
      if (!ACCEPTED_TYPES.includes(file.type)) {
        message = `"${file.name}" không hợp lệ. Chỉ nhận ảnh JPG, PNG hoặc WEBP`;
        return;
      }
      if (file.size > MAX_SIZE) {
        message = `"${file.name}" vượt quá ${MAX_SIZE / 1024 / 1024}MB`;
        return;
      }
      if (slots <= 0) {
        message = `Tối đa ${MAX_IMAGES} ảnh cho mỗi bài viết`;
        return;
      }
      accepted.push(file);
      slots -= 1;
    });

    if (accepted.length > 0) setFiles((prev) => [...prev, ...accepted]);
    setError(message);
  };

  const removeNew = (index) => {
    setFiles((prev) => prev.filter((_, position) => position !== index));
    setError('');
  };

  const toggleExisting = (path) => {
    if (removed.includes(path)) {
      if (total >= MAX_IMAGES) {
        setError(`Tối đa ${MAX_IMAGES} ảnh cho mỗi bài viết`);
        return;
      }
      setRemoved((prev) => prev.filter((item) => item !== path));
    } else {
      setRemoved((prev) => [...prev, path]);
    }
    setError('');
  };

  return { existing, removed, files, previews, total, error, addFiles, removeNew, toggleExisting };
};

export default useImagePicker;