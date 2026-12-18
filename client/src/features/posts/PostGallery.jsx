import { useEffect, useState } from 'react';
import Button from '../../components/common/Button.jsx';
import Modal from '../../components/common/Modal.jsx';
import { assetUrl } from '../../utils/assetUrl';

const GRID = { 1: 'grid-cols-1', 2: 'grid-cols-2' };
const DEFAULT_GRID = 'grid-cols-2 sm:grid-cols-3';
const ASPECT = { 1: 'aspect-[16/9]', 2: 'aspect-[4/3]' };
const DEFAULT_ASPECT = 'aspect-square';

const PostGallery = ({ images = [], title = '' }) => {
  const [active, setActive] = useState(null);
  const count = images.length;

  useEffect(() => {
    if (active === null) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === 'ArrowRight') setActive((index) => (index + 1) % count);
      if (event.key === 'ArrowLeft') setActive((index) => (index - 1 + count) % count);
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [active, count]);

  if (count === 0) return null;

  const showNext = () => setActive((index) => (index + 1) % count);
  const showPrev = () => setActive((index) => (index - 1 + count) % count);

  return (
    <>
      <div className={`grid gap-2 ${GRID[count] ?? DEFAULT_GRID}`}>
        {images.map((src, index) => (
          <button
            key={`${src}-${index}`}
            type="button"
            onClick={() => setActive(index)}
            aria-label={`Xem ảnh ${index + 1}`}
            className={`cursor-pointer overflow-hidden rounded-[14px] bg-subtle ${ASPECT[count] ?? DEFAULT_ASPECT}`}
          >
            <img
              src={assetUrl(src)}
              alt={`${title} – ảnh ${index + 1}`}
              loading="lazy"
              className="size-full object-cover transition-transform duration-300 hover:scale-[1.03]"
            />
          </button>
        ))}
      </div>

      <Modal
        open={active !== null}
        onClose={() => setActive(null)}
        title={active === null ? '' : `Ảnh ${active + 1}/${count}`}
        className="max-w-3xl!"
        footer={
          count > 1 ? (
            <>
              <Button variant="outline" size="sm" onClick={showPrev}>
                ← Trước
              </Button>
              <Button variant="outline" size="sm" onClick={showNext}>
                Sau →
              </Button>
            </>
          ) : null
        }
      >
        {active !== null && (
          <img
            src={assetUrl(images[active])}
            alt={`${title} – ảnh ${active + 1}`}
            className="max-h-[65vh] w-full rounded-[14px] object-contain"
          />
        )}
      </Modal>
    </>
  );
};

export default PostGallery;