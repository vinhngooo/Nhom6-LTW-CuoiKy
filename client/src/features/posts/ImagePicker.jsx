import { useRef } from 'react';
import { CloseIcon, PlusIcon } from '../../components/common/icons.jsx';
import { assetUrl } from '../../utils/assetUrl';
import { MAX_IMAGES } from './useImagePicker';

const ACCEPT = 'image/jpeg,image/png,image/webp';

const ImagePicker = ({ picker, error }) => {
  const inputRef = useRef(null);
  const { existing, removed, files, previews, total, addFiles, removeNew, toggleExisting } = picker;

  const handleChange = (event) => {
    addFiles(event.target.files);
    event.target.value = '';
  };

  const message = picker.error || error;

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-sm font-semibold text-ink">Ảnh chuyến đi</span>
        <span className="text-xs text-muted">
          {total}/{MAX_IMAGES} ảnh · JPG, PNG, WEBP · tối đa 5MB mỗi ảnh
        </span>
      </div>

      <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
        {existing.map((src) => {
          const isRemoved = removed.includes(src);
          return (
            <div key={src} className="relative aspect-square overflow-hidden rounded-[14px] border border-line bg-subtle">
              <img src={assetUrl(src)} alt="" className={`size-full object-cover ${isRemoved ? 'opacity-30' : ''}`} />
              {isRemoved && (
                <span className="absolute inset-x-0 top-1/2 -translate-y-1/2 text-center text-xs font-semibold text-ink">
                  Sẽ xoá
                </span>
              )}
              <button
                type="button"
                onClick={() => toggleExisting(src)}
                aria-label={isRemoved ? 'Hoàn tác xoá ảnh' : 'Xoá ảnh'}
                className="absolute top-1.5 right-1.5 inline-flex h-7 min-w-7 cursor-pointer items-center justify-center rounded-full bg-feature/80 px-2 text-xs font-medium text-white transition hover:bg-feature active:opacity-70"
              >
                {isRemoved ? 'Hoàn tác' : <CloseIcon size={14} />}
              </button>
            </div>
          );
        })}

        {files.map((file, index) => (
          <div
            key={`${file.name}-${file.size}-${file.lastModified}-${index}`}
            className="relative aspect-square overflow-hidden rounded-[14px] border border-line bg-subtle"
          >
            {previews[index] && <img src={previews[index]} alt="" className="size-full object-cover" />}
            <button
              type="button"
              onClick={() => removeNew(index)}
              aria-label={`Bỏ ảnh ${file.name}`}
              className="absolute top-1.5 right-1.5 inline-flex size-7 cursor-pointer items-center justify-center rounded-full bg-feature/80 text-white transition hover:bg-feature active:opacity-70"
            >
              <CloseIcon size={14} />
            </button>
          </div>
        ))}

        {total < MAX_IMAGES && (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="flex aspect-square cursor-pointer flex-col items-center justify-center gap-1 rounded-[14px] border border-dashed border-line bg-surface text-xs font-medium text-muted transition hover:border-primary hover:text-tint-ink active:opacity-70"
          >
            <PlusIcon size={20} />
            Thêm ảnh
          </button>
        )}
      </div>

      <input ref={inputRef} type="file" accept={ACCEPT} multiple onChange={handleChange} className="hidden" />

      {message && (
        <p role="alert" className="text-xs font-medium text-danger">
          {message}
        </p>
      )}
    </div>
  );
};

export default ImagePicker;