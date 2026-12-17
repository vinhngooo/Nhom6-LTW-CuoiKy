import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Button from '../../components/common/Button.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import TextField from '../../components/common/TextField.jsx';
import { CompassIcon } from '../../components/common/icons.jsx';
import PostGrid from '../../features/posts/PostGrid.jsx';
import usePostList from '../../features/posts/usePostList';

const MAX_TAGS = 8;

const getPopularTags = (posts) => {
  const counts = new Map();
  posts.forEach((post) => {
    (post.hashtags ?? []).forEach((tag) => counts.set(tag, (counts.get(tag) ?? 0) + 1));
  });
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, MAX_TAGS)
    .map(([tag]) => tag);
};

const ExplorePage = () => {
  const navigate = useNavigate();
  const [keyword, setKeyword] = useState('');
  const list = usePostList();
  const tags = useMemo(() => getPopularTags(list.items), [list.items]);

  const handleSearch = (event) => {
    event.preventDefault();
    const q = keyword.trim();
    navigate(q ? `/search?q=${encodeURIComponent(q)}` : '/search');
  };

  return (
    <section className="mx-auto flex w-full max-w-[1064px] flex-col gap-6">
      <header className="flex flex-col gap-4">
        <div>
          <h1 className="font-display text-[32px] text-ink">Khám phá</h1>
          <p className="mt-1.5 text-sm text-muted">Những chuyến đi mới nhất từ cộng đồng Noma.</p>
        </div>

        <form onSubmit={handleSearch} className="flex gap-2">
          <TextField
            type="search"
            className="flex-1"
            value={keyword}
            onChange={(event) => setKeyword(event.target.value)}
            placeholder="Tìm theo từ khoá, địa điểm..."
            aria-label="Tìm nhật ký"
          />
          <Button type="submit" size="lg">
            Tìm kiếm
          </Button>
        </form>

        {tags.length > 0 && (
          <ul className="flex flex-wrap gap-2">
            {tags.map((tag) => (
              <li key={tag}>
                <Link
                  to={`/search?hashtag=${encodeURIComponent(tag)}`}
                  className="inline-block rounded-full bg-tint px-3 py-1.5 text-xs font-medium text-tint-ink transition hover:bg-subtle"
                >
                  #{tag}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </header>

      <PostGrid
        list={list}
        empty={
          <EmptyState
            icon={<CompassIcon />}
            title="Chưa có nhật ký nào"
            description="Hãy là người đầu tiên chia sẻ chuyến đi của mình."
            action={
              <Button as={Link} to="/posts/new">
                Viết nhật ký
              </Button>
            }
          />
        }
      />
    </section>
  );
};

export default ExplorePage;