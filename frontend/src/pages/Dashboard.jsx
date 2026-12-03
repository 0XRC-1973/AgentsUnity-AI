import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Sidebar from '../components/Sidebar';
import UserAvatar from '../components/UserAvatar';
import api from '../services/api';

const agents = [
  { name: 'Resume Agent', path: '/resume', status: 'Active', desc: 'Parse PDF & compute ATS score', icon: 'bi-file-earmark-check' },
  { name: 'Evaluation Agent', path: '/resume', status: 'Active', desc: 'Identify technical skill gaps', icon: 'bi-bar-chart-line' },
  { name: 'Learning Agent', path: '/learning', status: 'Active', desc: 'Generate personalized roadmap', icon: 'bi-signpost-split' },
  { name: 'Assessment Agent', path: '/assessment', status: 'Active', desc: 'MCQs, Coding & SQL tests', icon: 'bi-terminal' },
  { name: 'Job Matching Agent', path: '/jobs', status: 'Active', desc: 'Semantic JD similarity scoring', icon: 'bi-bullseye' },
  { name: 'Interview Agent', path: '/interview', status: 'Active', desc: 'Adaptive AI mock interview', icon: 'bi-soundwave' },
  { name: 'Career Agent', path: '/career', status: 'Active', desc: 'Long-term career trajectory', icon: 'bi-compass' },
];

export default function Dashboard() {
  const { user, logout } = useAuth();
  const [overview, setOverview] = useState(null);

  useEffect(() => {
    api.get('/agents/overview').then(({ data }) => setOverview(data)).catch(() => {});
  }, []);

  return (
    <div className="d-flex">
      <Sidebar />
      <main className="flex-grow-1 p-4">
        <div className="d-flex justify-content-between align-items-center mb-4">
          <div className="d-flex align-items-center gap-3">
            <Link to="/profile" title="Edit Profile">
              <UserAvatar user={user} size={52} />
            </Link>
            <div>
              <h4 className="fw-bold mb-1">Welcome back, {user?.full_name}</h4>
              <p className="text-secondary small mb-0">
                Target Track: <span className="text-info fw-semibold">{overview?.target_role || user?.target_role}</span>
              </p>
            </div>
          </div>

          <div className="d-flex align-items-center gap-2">
            <Link to="/profile" className="btn btn-outline-info btn-sm">
              <i className="bi bi-person-circle me-1"></i> Profile
            </Link>
            <button onClick={logout} className="btn btn-outline-danger btn-sm">
              <i className="bi bi-box-arrow-right me-1"></i> Logout
            </button>
          </div>
        </div>

        <div className="row g-3 mb-4">
          <div className="col-md-3">
            <div className="au-card p-3">
              <div className="text-secondary small">Career Readiness</div>
              <h3 className="fw-bold text-info mt-1 mb-0">{overview?.readiness_score ?? 0}%</h3>
            </div>
          </div>
          <div className="col-md-3">
            <div className="au-card p-3">
              <div className="text-secondary small">ATS Resume Score</div>
              <h3 className="fw-bold text-light mt-1 mb-0">
                {overview?.ats_score ? `${overview.ats_score} / 100` : '-- / 100'}
              </h3>
            </div>
          </div>
          <div className="col-md-3">
            <div className="au-card p-3">
              <div className="text-secondary small">Verified Skills</div>
              <h3 className="fw-bold text-light mt-1 mb-0">{overview?.skills?.length ?? 0}</h3>
            </div>
          </div>
          <div className="col-md-3">
            <div className="au-card p-3">
              <div className="text-secondary small">Active Agents</div>
              <h3 className="fw-bold text-success mt-1 mb-0">7 / 7</h3>
            </div>
          </div>
        </div>

        <h6 className="text-uppercase text-secondary small fw-bold mb-3">Autonomous AI Agents Mesh</h6>
        <div className="row g-3">
          {agents.map((agent) => (
            <div key={agent.name} className="col-md-4">
              <Link to={agent.path} className="text-decoration-none">
                <div className="au-card p-3 h-100">
                  <div className="d-flex justify-content-between align-items-center mb-2">
                    <span className="fw-semibold text-light">
                      <i className={`bi ${agent.icon} text-info me-2`}></i>
                      {agent.name}
                    </span>
                    <span className="badge bg-success bg-opacity-10 text-success">{agent.status}</span>
                  </div>
                  <p className="text-secondary small mb-0">{agent.desc}</p>
                </div>
              </Link>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}