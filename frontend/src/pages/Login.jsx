import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login({ defaultMode = 'login' }) {
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState(defaultMode);
  const [form, setForm] = useState({
    full_name: '',
    email: '',
    password: '',
    target_role: 'Full Stack AI Engineer',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      if (mode === 'login') {
        await login(form.email, form.password);
      } else {
        await register(form);
      }
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Authentication failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container-fluid min-vh-100 d-flex align-items-center justify-content-center py-5"
         style={{ background: 'radial-gradient(circle at top right, #0f2537 0%, #070b14 60%)' }}>
      <div className="row w-100 justify-content-center">
        <div className="col-lg-9 col-xl-8">
          <div className="au-card overflow-hidden">
            <div className="row g-0">
              {/* Left Brand & Architecture Panel */}
              <div className="col-md-5 p-4 p-lg-5 d-flex flex-column justify-content-between"
                   style={{ background: 'linear-gradient(160deg, rgba(56,189,248,0.14), rgba(129,140,248,0.08))', borderRight: '1px solid rgba(56,189,248,0.18)' }}>
                <div>
                  <span className="badge bg-info bg-opacity-10 text-info mb-3 px-3 py-2">
                    Autonomous Career OS
                  </span>
                  <h2 className="fw-bold au-gradient-text mb-3">AGENTSUNITY</h2>
                  <p className="text-secondary small">
                    From learning to measurable career readiness — powered by 7 specialized autonomous AI agents and real-time semantic intelligence.
                  </p>
                </div>

                <div className="d-flex flex-column gap-2 mt-4">
                  <div className="small text-light"><i className="bi bi-check2-circle text-info me-2"></i>LangGraph 7-Agent Orchestrator</div>
                  <div className="small text-light"><i className="bi bi-check2-circle text-info me-2"></i>ATS Resume & Skill Gap Engine</div>
                  <div className="small text-light"><i className="bi bi-check2-circle text-info me-2"></i>Vector Cosine Job Matching</div>
                  <div className="small text-light"><i className="bi bi-check2-circle text-info me-2"></i>Adaptive AI Mock Interviews</div>
                </div>
              </div>

              {/* Right Auth Form Panel */}
              <div className="col-md-7 p-4 p-lg-5">
                <div className="btn-group w-100 mb-4 p-1 rounded" style={{ background: '#090f1d' }}>
                  <button
                    type="button"
                    onClick={() => { setMode('login'); setError(''); }}
                    className={`btn btn-sm fw-semibold ${mode === 'login' ? 'btn-info text-dark' : 'text-secondary'}`}
                  >
                    Sign In
                  </button>
                  <button
                    type="button"
                    onClick={() => { setMode('register'); setError(''); }}
                    className={`btn btn-sm fw-semibold ${mode === 'register' ? 'btn-info text-dark' : 'text-secondary'}`}
                  >
                    Sign Up
                  </button>
                </div>

                <h4 className="fw-bold mb-1">
                  {mode === 'login' ? 'Welcome Back' : 'Create Your AI Profile'}
                </h4>
                <p className="text-secondary small mb-4">
                  {mode === 'login'
                    ? 'Sign in to access your AGENTSUNITY Command Center.'
                    : 'Initialize your autonomous career intelligence workspace.'}
                </p>

                {error && <div className="alert alert-danger py-2 small">{error}</div>}

                <form onSubmit={handleSubmit}>
                  {mode === 'register' && (
                    <div className="mb-3">
                      <label className="form-label small text-secondary">Full Name</label>
                      <input
                        type="text"
                        className="form-control au-input"
                        placeholder="Rimish Chandra Srivastava"
                        value={form.full_name}
                        onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                        required
                      />
                    </div>
                  )}

                  <div className="mb-3">
                    <label className="form-label small text-secondary">Email Address</label>
                    <input
                      type="email"
                      className="form-control au-input"
                      placeholder="rimish@agentsunity.ai"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      required
                    />
                  </div>

                  {mode === 'register' && (
                    <div className="mb-3">
                      <label className="form-label small text-secondary">Target Career Role</label>
                      <input
                        type="text"
                        className="form-control au-input"
                        placeholder="Full Stack AI Engineer"
                        value={form.target_role}
                        onChange={(e) => setForm({ ...form, target_role: e.target.value })}
                        required
                      />
                    </div>
                  )}

                  <div className="mb-4">
                    <label className="form-label small text-secondary">Password</label>
                    <input
                      type="password"
                      className="form-control au-input"
                      placeholder="••••••••"
                      value={form.password}
                      onChange={(e) => setForm({ ...form, password: e.target.value })}
                      required
                    />
                  </div>

                  <button type="submit" className="btn btn-info w-100 fw-semibold py-2" disabled={submitting}>
                    {submitting
                      ? 'Authenticating...'
                      : mode === 'login'
                      ? 'Sign In to Workspace'
                      : 'Create Account & Launch'}
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}