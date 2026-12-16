import { PROFILE_TABS } from './profileTabConfig';

const GridIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect width="7" height="7" x="3" y="3" rx="1" />
    <rect width="7" height="7" x="14" y="3" rx="1" />
    <rect width="7" height="7" x="14" y="14" rx="1" />
    <rect width="7" height="7" x="3" y="14" rx="1" />
  </svg>
);

const MapIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21" />
    <line x1="9" x2="9" y1="3" y2="18" />
    <line x1="15" x2="15" y1="6" y2="21" />
  </svg>
);

const BookmarkIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z" />
  </svg>
);

const ICONS = { posts: <GridIcon />, map: <MapIcon />, saved: <BookmarkIcon /> };

// Thanh tab theo Figma: chữ + icon, tab đang chọn có gạch chân màu nhấn
const ProfileTabs = ({ active, isMe, onChange }) => (
  <div role="tablist" aria-label="Nội dung trang cá nhân" className="flex gap-7 overflow-x-auto border-b border-line">
    {PROFILE_TABS.filter((tab) => !tab.onlyMe || isMe).map(({ key, label }) => {
      const selected = key === active;
      return (
        <button
          key={key}
          type="button"
          role="tab"
          aria-selected={selected}
          onClick={() => onChange(key)}
          className={`flex shrink-0 cursor-pointer flex-col gap-3 pt-1 text-[15px] ${
            selected ? 'font-semibold text-ink' : 'text-muted hover:text-ink'
          }`}
        >
          <span className="flex items-center gap-2">
            {ICONS[key]}
            {label}
          </span>
          <span className={`h-[3px] rounded-sm ${selected ? 'bg-primary' : 'bg-transparent'}`} />
        </button>
      );
    })}
  </div>
);

export default ProfileTabs;
