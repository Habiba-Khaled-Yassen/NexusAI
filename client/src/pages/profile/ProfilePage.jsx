import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import SkillChip from '../../components/SkillChip';
import Spinner from '../../components/Spinner';

export default function ProfilePage() {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [extracting, setExtracting] = useState(false);
  const [extractError, setExtractError] = useState('');

  const fetchProfile = async () => {
    try {
      const res = await api.get('/profile');
      setProfile(res.data.user);
    } catch {
      setError('Failed to load profile.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchProfile(); }, []);

  const handleExtractSkills = async () => {
    setExtractError('');
    setExtracting(true);
    try {
      const res = await api.post('/profile/extract-skills');
      setProfile(prev => ({ ...prev, skills: res.data.skills }));
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to extract skills.';
      setExtractError(msg);
    } finally {
      setExtracting(false);
    }
  };

  if (loading) return <div className="flex justify-center mt-20"><Spinner /></div>;
  if (error) return <div className="text-center mt-20 text-red-500">{error}</div>;

  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      <div className="bg-white rounded-2xl p-8" style={{ border: '1px solid var(--beige-light)', boxShadow: '0 2px 12px rgba(86,14,27,0.07)' }}>

        {/* Avatar + Name */}
        <div className="flex items-center gap-5 mb-8">
          <img
            src={profile.profilePicture || `https://ui-avatars.com/api/?name=${encodeURIComponent(profile.name)}&background=560E1B&color=FAF5EE`}
            alt="Profile"
            className="w-20 h-20 rounded-full object-cover border-2"
            style={{ borderColor: 'var(--beige)' }}
          />
          <div>
            <h1 className="text-2xl font-bold" style={{ color: 'var(--burgundy-deep)' }}>{profile.name}</h1>
            <p className="text-sm mt-0.5" style={{ color: 'var(--text-muted)' }}>{profile.email}</p>
            <span
              className="inline-block mt-1 text-xs rounded-full px-3 py-0.5 capitalize"
              style={{ background: 'var(--burgundy-soft)', color: 'var(--burgundy)' }}
            >
              {profile.role}
            </span>
          </div>
        </div>

        {/* Bio */}
        <div className="mb-6">
          <h2 className="text-xs font-semibold uppercase tracking-widest mb-2" style={{ color: 'var(--text-muted)' }}>Bio</h2>
          <p style={{ color: 'var(--text-mid)' }} className="leading-relaxed">
            {profile.bio || (
              <span className="italic" style={{ color: 'var(--text-muted)' }}>
                No bio yet.{' '}
                <Link to="/profile/edit" style={{ color: 'var(--burgundy)' }} className="underline">Add one</Link>
              </span>
            )}
          </p>
        </div>

        {/* Skills */}
        <div className="mb-8">
          <h2 className="text-xs font-semibold uppercase tracking-widest mb-3" style={{ color: 'var(--text-muted)' }}>Skills</h2>
          <div className="flex flex-wrap gap-2 mb-4">
            {profile.skills && profile.skills.length > 0
              ? profile.skills.map((skill) => <SkillChip key={skill} skill={skill} />)
              : <p className="italic text-sm" style={{ color: 'var(--text-muted)' }}>No skills extracted yet.</p>
            }
          </div>
          <button
            onClick={handleExtractSkills}
            disabled={extracting}
            className="px-4 py-2 rounded-lg text-sm font-medium transition disabled:opacity-50"
            style={{ background: 'var(--burgundy)', color: 'var(--beige-pale)' }}
            onMouseEnter={e => e.target.style.background = 'var(--burgundy-deep)'}
            onMouseLeave={e => e.target.style.background = 'var(--burgundy)'}
          >
            {extracting ? 'Extracting...' : '✨ Extract Skills from Bio'}
          </button>
          {extractError && (
            <p className="text-sm mt-2" style={{ color: '#B91C1C' }}>
              {extractError}{' '}
              {extractError.toLowerCase().includes('bio') && (
                <Link to="/profile/edit" className="underline" style={{ color: 'var(--burgundy)' }}>Update your bio</Link>
              )}
            </p>
          )}
        </div>

        {/* Actions */}
        <div className="flex gap-3 border-t pt-6" style={{ borderColor: 'var(--beige-light)' }}>
          <Link
            to="/profile/edit"
            className="px-4 py-2 rounded-lg text-sm font-medium transition"
            style={{ background: 'var(--beige-light)', color: 'var(--burgundy-deep)' }}
          >
            ✏️ Edit Profile
          </Link>
          <Link
            to="/profile/change-password"
            className="px-4 py-2 rounded-lg text-sm font-medium transition"
            style={{ background: 'var(--beige-light)', color: 'var(--burgundy-deep)' }}
          >
            🔒 Change Password
          </Link>
        </div>
      </div>
    </div>
  );
}