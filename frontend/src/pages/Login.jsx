import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login(form.email, form.password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container d-flex align-items-center justify-content-center min-vh-100">
      <div className="au-card p-4 p-md-5" style={{ maxWidth: '440px', width: '100%' }}>
        <div className="text-center mb-4">
          <h3 className="fw-bold au-gradient-text mb-1">AGENTSUNITY</h3>
          <p className="text-secondary small mb-0">Autonomous AI Career Intelligence</p>
        </div>

        {error && <div className="alert alert-danger py-2 small">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label small text-secondary">Email</label>
            <input
              type="email"
              className="form-control au-input"
              placeholder="rimish@agentsunity.ai"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              required
            />
          </div>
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
          <button type="submit" className="btn btn-info w-100 fw-semibold" disabled={submitting}>
            {submitting ? 'Authenticating...' : 'Sign In to Workspace'}
          </button>
        </form>

        <p className="text-center text-secondary small mt-4 mb-0">
          New to AGENTSUNITY? <Link to="/register" className="text-info">Create account</Link>
        </p>
      </div>
    </div>
  );
}