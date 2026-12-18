import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import Button from '../../components/common/Button.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import TextField from '../../components/common/TextField.jsx';
import { CompassIcon } from '../../components/common/icons.jsx';
import PostGrid from '../../features/posts/PostGrid.jsx';
import usePostList from '../../features/posts/usePostList';

const SUGGESTED_PLACES = ['Hội An', 'Sa Pa', 'Đà Lạt', 'Phú Quốc', 'Hạ Long', 'Đà Nẵng', 'Huế', 'Nha Trang'];

const SearchForm = ({ initial, onSearch }) => {
  const [q, setQ] = useState(initial.q);
  const [location, setLocation] = useState(initial.location);
  const [hashtag, setHashtag] = useState(initial.hashtag);

  const handleSubmit = (event) => {
    event.preventDefault();
    onSearch({ q, location, hashtag });
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3">
      <div className="grid gap-3 md:grid-cols-3">
        <TextField
          label="Từ khoá"
          value={q}
          onChange={(event) => setQ(event.target.value)}
          placeholder="săn mây, biển, phượt..."
        />
        <TextField
          label="Địa điểm"
          value={location}
          onChange={(event) => setLocation(event.target.value)}
          placeholder="Đà Lạt"
        />
        <TextField
          label="Hashtag"
          value={hashtag}
          onChange={(event) => setHashtag(event.target.value)}
          placeholder="dulich"
        />
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit">Tìm kiếm</Button>
        <p className="text-xs text-muted">Gõ có dấu để kết quả chính xác hơn.</p>
      </div>
    </form>
  );
};

const SearchSuggestions = ({ onPick }) => (
  <div className="flex flex-col items-center gap-4 rounded-[18px] border border-line bg-surface px-6 py-10 text-center">
    <h3 className="text-base font-semibold text-ink">Bắt đầu tìm kiếm</h3>
    <p className="max-w-sm text-sm text-muted">Nhập từ khoá, địa điểm hoặc hashtag, hoặc chọn nhanh một địa điểm.</p>
    <ul className="flex flex-wrap justify-center gap-2">
      {SUGGESTED_PLACES.map((place) => (
        <li key={place}>
          <button
            type="button"
            onClick={() => onPick(place)}
            className="cursor-pointer rounded-full bg-tint px-3 py-1.5 text-xs font-medium text-tint-ink transition hover:bg-subtle active:opacity-70"
          >
            {place}
          </button>
        </li>
      ))}
    </ul>
  </div>
);

const SearchResults = ({ filters }) => {
  const list = usePostList(filters);

  return (
    <div className="flex flex-col gap-4">
      {list.items.length > 0 && <p className="text-sm text-muted">Tìm thấy {list.total} nhật ký</p>}
      <PostGrid
        list={list}
        empty={
          <EmptyState
            icon={<CompassIcon />}
            title="Không tìm thấy nhật ký phù hợp"
            description="Thử đổi từ khoá, địa điểm hoặc hashtag khác nhé."
          />
        }
      />
    </div>
  );
};

const SearchPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const filters = {
    q: (searchParams.get('q') ?? '').trim(),
    location: (searchParams.get('location') ?? '').trim(),
    hashtag: (searchParams.get('hashtag') ?? '').trim(),
  };
  const paramsKey = searchParams.toString();
  const hasCriteria = Boolean(filters.q || filters.location || filters.hashtag);

  const applyFilters = (next) => {
    const params = {};
    Object.entries(next).forEach(([name, value]) => {
      const trimmed = value.trim();
      if (trimmed) params[name] = trimmed;
    });
    setSearchParams(params);
  };

  return (
    <section className="mx-auto flex w-full max-w-[1064px] flex-col gap-6">
      <header>
        <h1 className="font-display text-[32px] text-ink">Tìm kiếm</h1>
        <p className="mt-1.5 text-sm text-muted">Tìm nhật ký theo từ khoá, địa điểm hoặc hashtag.</p>
      </header>

      <SearchForm key={`form-${paramsKey}`} initial={filters} onSearch={applyFilters} />

      {hasCriteria ? (
        <SearchResults key={`results-${paramsKey}`} filters={filters} />
      ) : (
        <SearchSuggestions onPick={(place) => applyFilters({ q: '', location: place, hashtag: '' })} />
      )}
    </section>
  );
};

export default SearchPage;