import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import Spinner from '../../components/Spinner';
import toast from 'react-hot-toast';

export default function EditProfilePage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', bio: '', profilePicture: '' });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.get('/profile')
      .then(res => {
        const { name, bio, profilePicture } = res.data.user || {};
        setForm({ name: name || '', bio: bio || '', profilePicture: profilePicture || '' });
      })
      .catch(() => toast.error('Failed to load profile.'))
      .finally(() => setLoading(false));
  }, []);

  const handleChange = e => setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = async e => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.patch('/profile', form);
      toast.success('Profile updated!');
      navigate('/profile');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update profile.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="flex justify-center mt-20"><Spinner /></div>;

  return (
    <div className="max-w-xl mx-auto px-4 py-10">
      <div className="bg-white rounded-2xl p-8" style={{ border: '1px solid var(--beige-light)', boxShadow: '0 2px 12px rgba(86,14,27,0.07)' }}>
        <h1 className="text-2xl font-bold mb-6" style={{ color: 'var(--burgundy-deep)' }}>Edit Profile</h1>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-medium mb-1" style={{ color: 'var(--text-mid)' }}>Name</label>
            <input
              name="name"
              value={form.name}
              onChange={handleChange}
              required
              className="w-full rounded-lg px-3 py-2 text-sm focus:outline-none"
              style={{ border: '1px solid var(--beige)', color: 'var(--text-dark)', background: 'var(--beige-pale)' }}
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1" style={{ color: 'var(--text-mid)' }}>Bio</label>
            <textarea
              name="bio"
              value={form.bio}
              onChange={handleChange}
              rows={5}
              placeholder="Tell recruiters about yourself, your experience, and your skills..."
              className="w-full rounded-lg px-3 py-2 text-sm focus:outline-none resize-vertical"
              style={{ border: '1px solid var(--beige)', color: 'var(--text-dark)', background: 'var(--beige-pale)' }}
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1" style={{ color: 'var(--text-mid)' }}>Profile Picture URL</label>
            <input
              name="profilePicture"
              value={form.profilePicture}
              onChange={handleChange}
              placeholder="https://..."
              className="w-full rounded-lg px-3 py-2 text-sm focus:outline-none"
              style={{ border: '1px solid var(--beige)', color: 'var(--text-dark)', background: 'var(--beige-pale)' }}
            />
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 rounded-lg text-sm font-medium transition disabled:opacity-50"
              style={{ background: 'var(--burgundy)', color: 'var(--beige-pale)' }}
            >
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
            <button
              type="button"
              onClick={() => navigate('/profile')}
              className="px-5 py-2 rounded-lg text-sm font-medium transition"
              style={{ background: 'var(--beige-light)', color: 'var(--burgundy-deep)' }}
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}