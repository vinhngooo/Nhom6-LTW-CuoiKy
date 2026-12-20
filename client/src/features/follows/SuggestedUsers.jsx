import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import useFetch from '../../hooks/useFetch';
import FollowButton from './FollowButton';

const SuggestedUsers = () => {
  const { user } = useAuth();
  const { data, loading, error } = useFetch(user ? '/follows/suggestions?limit=5' : null);

  if (!user || error) return null;
  if (loading) {
    return <div className="h-24 animate-pulse rounded-[18px] bg-subtle" aria-busy="true" />;
  }
  if (!data || data.users.length === 0) return null;

  return (
    <section className="rounded-[18px] border border-line bg-surface p-4" aria-label="Gợi ý theo dõi">
      <h2 className="mb-3 font-display text-lg text-ink">Gợi ý theo dõi</h2>
      <ul className="flex flex-col gap-3">
        {data.users.map((u) => (
          <li key={u._id} className="flex items-center justify-between gap-3">
            <Link to={`/users/${u._id}`} className="flex min-w-0 items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-subtle font-medium text-ink">
                {u.name?.[0]?.toUpperCase()}
              </span>
              <span className="min-w-0">
                <span className="block truncate font-medium text-ink">{u.name}</span>
                <span className="block text-xs text-muted">
                  {u.mutualCount > 0
                    ? `${u.mutualCount} người bạn theo dõi cũng theo dõi`
                    : 'Được nhiều người theo dõi'}
                </span>
              </span>
            </Link>
            <FollowButton userId={u._id} />
          </li>
        ))}
      </ul>
    </section>
  );
};

export default SuggestedUsers;