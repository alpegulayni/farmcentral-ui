import { NavLink, Outlet } from 'react-router-dom';

const navigation = [
  { label: 'Dashboard', path: '/', icon: 'bi-grid-1x2' },
  { label: 'Livestock', path: '/livestock', icon: 'bi-clipboard2-pulse' },
];

export function MainLayout() {
  return (
    <div className="app-shell">
      <aside className="app-sidebar">
        <div className="brand">
          <div className="brand-mark"><i className="bi bi-flower1" /></div>
          <div>
            <div className="brand-name">FarmCentral</div>
            <div className="brand-caption">FARM MANAGEMENT</div>
          </div>
        </div>

        <div className="sidebar-label">WORKSPACE</div>
        <nav className="sidebar-nav">
          {navigation.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/'}
              className={({ isActive }) => `sidebar-link${isActive ? ' active' : ''}`}
            >
              <i className={`bi ${item.icon}`} />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="status-dot" />
          <span>Farm operations</span>
          <span className="ms-auto text-success small">Online</span>
        </div>
      </aside>

      <div className="app-main">
        <header className="topbar">
          <div className="d-flex align-items-center gap-3">
            <button className="icon-button d-lg-none" aria-label="Open menu">
              <i className="bi bi-list" />
            </button>
            <div className="topbar-context">Farm Management <i className="bi bi-chevron-right mx-2" /> <span>Workspace</span></div>
          </div>
          <div className="d-flex align-items-center gap-3">
            <button className="icon-button" aria-label="Notifications"><i className="bi bi-bell" /></button>
            <div className="user-avatar">FC</div>
            <div className="d-none d-sm-block">
              <div className="user-name">Farm Administrator</div>
              <div className="user-role">Administrator</div>
            </div>
          </div>
        </header>
        <main className="page-content"><Outlet /></main>
      </div>
    </div>
  );
}
