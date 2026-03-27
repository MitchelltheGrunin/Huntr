const TABS = [
  { id: 'home',         label: 'Home',    icon: '⌂' },
  { id: 'profile',      label: 'Profile', icon: '👤' },
  { id: 'jobs',         label: 'Jobs',    icon: '🔍' },
  { id: 'generate',     label: 'Generate',icon: '✨' },
  { id: 'applications', label: 'Applied', icon: '✓' },
  { id: 'settings',     label: 'Settings',icon: '⚙' },
];

export default function NavBar({ activeView, onNavigate, jobCount, appCount }) {
  return (
    <nav className="navbar">
      {TABS.map((tab) => {
        const badge =
          tab.id === 'jobs' && jobCount > 0
            ? jobCount
            : tab.id === 'applications' && appCount > 0
            ? appCount
            : null;

        return (
          <button
            key={tab.id}
            className={`nav-tab${activeView === tab.id ? ' active' : ''}`}
            onClick={() => onNavigate(tab.id)}
          >
            <span className="nav-icon">
              {tab.icon}
              {badge != null && <span className="nav-badge">{badge}</span>}
            </span>
            <span className="nav-label">{tab.label}</span>
          </button>
        );
      })}
    </nav>
  );
}
