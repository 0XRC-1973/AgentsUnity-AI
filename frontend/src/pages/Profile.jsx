import { useState, useEffect } from 'react';
import Sidebar from '../components/Sidebar';
import UserAvatar from '../components/UserAvatar';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

export default function Profile() {
  const { user, refreshUser } = useAuth();
  const [form, setForm] = useState({
    full_name: '',
    target_role: '',
    experience_years: 0,
    education: '',
    bio: '',
    github_url: '',
    linkedin_url: '',
  });
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (user) {
      setForm({
        full_name: user.full_name || '',
        target_role: user.target_role || '',
        experience_years: user.experience_years || 0,
        education: user.education || '',
        bio: user.bio || '',
        github_url: user.github_url || '',
        linkedin_url: user.linkedin_url || '',
      });
    }
  }, [user]);

  const handleAvatarChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploading(true);
    setMessage('');
    const formData = new FormData();
    formData.append('avatar', file);

    try {
      await api.post('/profile/avatar', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      await refreshUser();
      setMessage('Profile photo updated successfully!');
    } catch (err) {
      setMessage(err.response?.data?.message || 'Failed to upload photo');
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage('');
    try {
      await api.put('/profile', form);
      await refreshUser();
      setMessage('Profile details saved to PostgreSQL!');
    } catch (err) {
      setMessage(err.response?.data?.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="d-flex">
      <Sidebar />
      <main className="flex-grow-1 p-4">
        <h4 className="fw-bold mb-1">Career Profile & Identity</h4>
        <p className="text-secondary small mb-4">Manage your avatar, target career track, and professional links.</p>

        {message && <div className="alert alert-info py-2 small">{message}</div>}

        <div className="row g-4">
          {/* Left Avatar Card */}
          <div className="col-md-4">
            <div className="au-card p-4 text-center">
              <div className="d-flex justify-content-center mb-3">
                <UserAvatar user={user} size={110} />
              </div>
              <h5 className="fw-bold mb-1">{user?.full_name}</h5>
              <p className="text-info small mb-1">{user?.target_role}</p>
              <p className="text-secondary small mb-3">{user?.email}</p>

              <label className="btn btn-outline-info btn-sm w-100" style={{ cursor: 'pointer' }}>
                <i className="bi bi-camera me-2"></i>
                {uploading ? 'Uploading Photo...' : 'Upload New Photo'}
                <input type="file" accept="image/png,image/jpeg,image/webp" hidden onChange={handleAvatarChange} />
              </label>
              <div className="text-secondary mt-2" style={{ fontSize: '11px' }}>
                PNG, JPG or WEBP (Max 3MB)
              </div>
            </div>
          </div>

          {/* Right Editable Details Form */}
          <div className="col-md-8">
            <div className="au-card p-4">
              <form onSubmit={handleSave}>
                <div className="row g-3">
                  <div className="col-md-6">
                    <label className="form-label small text-secondary">Full Name</label>
                    <input
                      type="text"
                      className="form-control au-input"
                      value={form.full_name}
                      onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                      required
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label small text-secondary">Target Career Role</label>
                    <input
                      type="text"
                      className="form-control au-input"
                      value={form.target_role}
                      onChange={(e) => setForm({ ...form, target_role: e.target.value })}
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label small text-secondary">Experience (Years)</label>
                    <input
                      type="number"
                      step="0.5"
                      className="form-control au-input"
                      value={form.experience_years}
                      onChange={(e) => setForm({ ...form, experience_years: e.target.value })}
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label small text-secondary">Education</label>
                    <input
                      type="text"
                      className="form-control au-input"
                      placeholder="B.Tech CSE"
                      value={form.education}
                      onChange={(e) => setForm({ ...form, education: e.target.value })}
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label small text-secondary">GitHub URL</label>
                    <input
                      type="url"
                      className="form-control au-input"
                      placeholder="https://github.com/rimish1108"
                      value={form.github_url}
                      onChange={(e) => setForm({ ...form, github_url: e.target.value })}
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label small text-secondary">LinkedIn URL</label>
                    <input
                      type="url"
                      className="form-control au-input"
                      placeholder="https://linkedin.com/in/..."
                      value={form.linkedin_url}
                      onChange={(e) => setForm({ ...form, linkedin_url: e.target.value })}
                    />
                  </div>
                  <div className="col-12">
                    <label className="form-label small text-secondary">Professional Bio</label>
                    <textarea
                      rows="3"
                      className="form-control au-input"
                      placeholder="Write a short summary about your AI & full-stack engineering goals..."
                      value={form.bio}
                      onChange={(e) => setForm({ ...form, bio: e.target.value })}
                    />
                  </div>
                </div>

                <button type="submit" className="btn btn-info fw-semibold mt-4 px-4" disabled={saving}>
                  {saving ? 'Saving Changes...' : 'Save Profile Changes'}
                </button>
              </form>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}