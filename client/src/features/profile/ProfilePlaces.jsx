import { lazy, Suspense, useState } from 'react';
import { Link } from 'react-router-dom';
import useFetch from '../../hooks/useFetch';
import Button from '../../components/common/Button.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import Spinner from '../../components/common/Spinner.jsx';
import { formatMonthYear } from '../../utils/formatNumber';

// Leaflet khá nặng: tách thành chunk riêng, chỉ tải khi mở tab bản đồ
const PlacesMap = lazy(() => import('./PlacesMap.jsx'));

const MapIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21" />
    <line x1="9" x2="9" y1="3" y2="18" />
    <line x1="15" x2="15" y1="6" y2="21" />
  </svg>
);

const MapLoading = () => (
  <div className="flex h-full items-center justify-center rounded-[18px] border border-line bg-surface">
    <Spinner size="lg" label="Đang tải bản đồ" className="text-desert-500" />
  </div>
);

// Tab "Bản đồ đã đi": bản đồ + danh sách nơi đã đến (bấm vào một nơi để bay tới chỗ đó trên bản đồ)
const ProfilePlaces = ({ userId, isMe }) => {
  const { data, loading, error } = useFetch(`/users/${userId}/places`);
  const [selected, setSelected] = useState(null);

  if (loading) {
    return (
      <div className="flex justify-center py-16">
        <Spinner size="lg" className="text-desert-500" />
      </div>
    );
  }

  if (error) {
    return <EmptyState icon={<MapIcon />} title="Không tải được bản đồ" description={error} />;
  }

  const places = data?.places ?? [];
  const unlocated = data?.unlocated ?? [];

  if (places.length === 0 && unlocated.length === 0) {
    return (
      <EmptyState
        icon={<MapIcon />}
        title={isMe ? 'Bạn chưa đánh dấu nơi nào' : 'Chưa có nơi nào trên bản đồ'}
        description={
          isMe
            ? 'Viết nhật ký có ghi địa điểm, nơi đó sẽ hiện trên bản đồ.'
            : 'Người này chưa có nhật ký nào bạn xem được.'
        }
        action={
          isMe && (
            <Button as={Link} to="/posts/new">
              Viết nhật ký
            </Button>
          )
        }
      />
    );
  }

  const tripCount = places.reduce((sum, p) => sum + p.postCount, 0);
  const toggle = (name) => setSelected((current) => (current === name ? null : name));

  return (
    <section aria-labelledby="places-heading" className="flex flex-col gap-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="places-heading" className="font-display text-xl font-semibold text-ink">
          Đã đặt chân tới {places.length} nơi
        </h2>
        <p className="text-sm text-muted">
          {tripCount} nhật ký có trên bản đồ
          {selected && (
            <>
              {' · '}
              <button type="button" onClick={() => setSelected(null)} className="cursor-pointer font-semibold text-desert-600 hover:underline">
                Xem tất cả
              </button>
            </>
          )}
        </p>
      </div>

      {places.length > 0 && (
        <div className="flex flex-col gap-4 lg:h-[460px] lg:flex-row">
          <div className="h-[340px] min-w-0 sm:h-[420px] lg:h-full lg:flex-1">
            <Suspense fallback={<MapLoading />}>
              <PlacesMap places={places} selected={selected} onSelect={setSelected} />
            </Suspense>
          </div>

          <ol className="flex max-h-[320px] flex-col gap-1 overflow-y-auto rounded-[18px] border border-line bg-surface p-2 lg:max-h-none lg:w-[300px]">
            {places.map((place, index) => {
              const active = place.name === selected;
              return (
                <li key={place.name}>
                  <button
                    type="button"
                    onClick={() => toggle(place.name)}
                    aria-pressed={active}
                    className={`flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors ${
                      active ? 'bg-desert-100 dark:bg-navy-700' : 'hover:bg-page'
                    }`}
                  >
                    <span
                      className={`inline-flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${
                        active ? 'bg-desert-600 text-white' : 'bg-navy-100 text-navy-700'
                      }`}
                    >
                      {index + 1}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold text-ink">{place.name}</span>
                      <span className="block truncate text-xs text-muted">
                        {place.postCount} nhật ký
                        {place.lastTravelDate && ` · ${formatMonthYear(place.lastTravelDate)}`}
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </div>
      )}

      {unlocated.length > 0 && (
        <p className="text-sm text-muted">
          <span className="font-medium text-ink">Chưa định vị được trên bản đồ: </span>
          {unlocated.map((p) => `${p.name} (${p.postCount})`).join(', ')}
        </p>
      )}
    </section>
  );
};

export default ProfilePlaces;
