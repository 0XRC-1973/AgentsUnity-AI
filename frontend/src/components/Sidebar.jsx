import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import UserAvatar from './UserAvatar';

const navItems = [
  { to: '/dashboard', icon: 'bi-cpu', label: 'Command Center' },
  { to: '/resume', icon: 'bi-file-earmark-person', label: 'Resume Agent' },
  { to: '/learning', icon: 'bi-map', label: 'Learning Agent' },
  { to: '/assessment', icon: 'bi-code-square', label: 'Assessment Agent' },
  { to: '/jobs', icon: 'bi-briefcase', label: 'Job Matching Agent' },
  { to: '/interview', icon: 'bi-mic', label: 'Interview Agent' },
  { to: '/career', icon: 'bi-graph-up-arrow', label: 'Career Agent' },
  { to: '/profile', icon: 'bi-person-gear', label: 'My Profile' },
];

export default function Sidebar() {
  const { user } = useAuth();

  return (
    <aside className="au-sidebar p-3 d-flex flex-column justify-content-between" style={{ width: '255px' }}>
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

      <div className="pt-3 border-top border-secondary border-opacity-25">
        <NavLink to="/profile" className="text-decoration-none d-flex align-items-center gap-2 p-2 rounded hover-bg">
          <UserAvatar user={user} size={36} />
          <div className="overflow-hidden">
            <div className="small fw-semibold text-light text-truncate">{user?.full_name}</div>
            <div className="text-secondary text-truncate" style={{ fontSize: '11px' }}>
              {user?.target_role || 'Edit Profile'}
            </div>
          </div>
        </NavLink>
      </div>
    </aside>
  );
}