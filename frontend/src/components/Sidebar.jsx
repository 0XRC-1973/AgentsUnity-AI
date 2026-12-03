import { NavLink } from 'react-router-dom';

const navItems = [
  { to: '/dashboard', icon: 'bi-cpu', label: 'Command Center' },
  { to: '/resume', icon: 'bi-file-earmark-person', label: 'Resume Agent' },
  { to: '/learning', icon: 'bi-map', label: 'Learning Agent' },
  { to: '/assessment', icon: 'bi-code-square', label: 'Assessment Agent' },
  { to: '/jobs', icon: 'bi-briefcase', label: 'Job Matching Agent' },
  { to: '/interview', icon: 'bi-mic', label: 'Interview Agent' },
  { to: '/career', icon: 'bi-graph-up-arrow', label: 'Career Agent' },
];

export default function Sidebar() {
  return (
    <aside className="au-sidebar p-3 d-flex flex-column justify-content-between" style={{ width: '250px' }}>
      <div>
        <div className="px-2 py-3 mb-3 border-bottom border-secondary border-opacity-25">
          <h5 className="fw-bold au-gradient-text mb-0">AGENTSUNITY</h5>
          <span className="badge bg-info bg-opacity-10 text-info mt-1">7-Agent Orchestrator</span>
        </div>
        <nav className="d-flex flex-column gap-1">
          {navItems.map((item) => (
            <NavLink key={item.to} to={item.to} className="au-nav-link">
              <i className={`bi ${item.icon}`}></i>
              <span className="small fw-medium">{item.label}</span>
            </NavLink>
          ))}
        </nav>
      </div>
      <div className="p-2 small text-secondary border-top border-secondary border-opacity-25">
        <i className="bi bi-circle-fill text-success me-2" style={{ fontSize: '8px' }}></i>
        Orchestrator Online
      </div>
    </aside>
  );
}