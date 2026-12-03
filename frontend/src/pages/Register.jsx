import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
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
      await register(form);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container d-flex align-items-center justify-content-center min-vh-100">
      <div className="au-card p-4 p-md-5" style={{ maxWidth: '460px', width: '100%' }}>
        <div className="text-center mb-4">
          <h3 className="fw-bold au-gradient-text mb-1">Join AGENTSUNITY</h3>
          <p className="text-secondary small mb-0">Initialize your AI Career Profile</p>
        </div>

        {error && <div className="alert alert-danger py-2 small">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label small text-secondary">Full Name</label>
            <input
              type="text"
              className="form-control au-input"
              value={form.full_name}
              onChange={(e) => setForm({ ...form, full_name: e.target.value })}
              required
            />
          </div>
          <div className="mb-3">
            <label className="form-label small text-secondary">Email</label>
            <input
              type="email"
              className="form-control au-input"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              required
            />
          </div>
          <div className="mb-3">
            <label className="form-label small text-secondary">Target Career Role</label>
            <input
              type="text"
              className="form-control au-input"
              value={form.target_role}
              onChange={(e) => setForm({ ...form, target_role: e.target.value })}
              required
            />
          </div>
          <div className="mb-4">
            <label className="form-label small text-secondary">Password</label>
            <input
              type="password"
              className="form-control au-input"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              required
            />
          </div>
          <button type="submit" className="btn btn-info w-100 fw-semibold" disabled={submitting}>
            {submitting ? 'Creating Profile...' : 'Launch Career Workspace'}
          </button>
        </form>

        <p className="text-center text-secondary small mt-4 mb-0">
          Already registered? <Link to="/login" className="text-info">Sign in</Link>
        </p>
      </div>
    </div>
  );
}