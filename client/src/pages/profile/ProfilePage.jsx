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
      <div className="bg-white rounded-2xl shadow p-8">

        {/* Avatar + Name */}
        <div className="flex items-center gap-5 mb-8">
          <img
            src={profile.profilePicture || `https://ui-avatars.com/api/?name=${encodeURIComponent(profile.name)}&background=random`}
            alt="Profile"
            className="w-20 h-20 rounded-full object-cover border-2 border-gray-200"
          />
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{profile.name}</h1>
            <p className="text-gray-500 text-sm">{profile.email}</p>
            <span className="inline-block mt-1 text-xs bg-blue-100 text-blue-700 rounded-full px-3 py-0.5 capitalize">{profile.role}</span>
          </div>
        </div>

        {/* Bio */}
        <div className="mb-6">
          <h2 className="text-sm font-semibold text-gray-700 uppercase tracking-wide mb-2">Bio</h2>
          <p className="text-gray-600 leading-relaxed">
            {profile.bio || <span className="text-gray-400 italic">No bio yet. <Link to="/profile/edit" className="text-blue-600 underline">Add one</Link></span>}
          </p>
        </div>

        {/* Skills */}
        <div className="mb-8">
          <h2 className="text-sm font-semibold text-gray-700 uppercase tracking-wide mb-3">Skills</h2>
          <div className="flex flex-wrap gap-2 mb-4">
            {profile.skills && profile.skills.length > 0
              ? profile.skills.map((skill) => <SkillChip key={skill} skill={skill} />)
              : <p className="text-gray-400 italic text-sm">No skills extracted yet.</p>
            }
          </div>
          <button
            onClick={handleExtractSkills}
            disabled={extracting}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50 transition"
          >
            {extracting ? 'Extracting...' : '✨ Extract Skills from Bio'}
          </button>
          {extractError && (
            <p className="text-red-500 text-sm mt-2">
              {extractError}{' '}
              {extractError.toLowerCase().includes('bio') && (
                <Link to="/profile/edit" className="underline text-blue-600">Update your bio</Link>
              )}
            </p>
          )}
        </div>

        {/* Actions */}
        <div className="flex gap-3 border-t pt-6">
          <Link to="/profile/edit" className="bg-gray-100 hover:bg-gray-200 text-gray-800 px-4 py-2 rounded-lg text-sm font-medium transition">
            ✏️ Edit Profile
          </Link>
          <Link to="/profile/change-password" className="bg-gray-100 hover:bg-gray-200 text-gray-800 px-4 py-2 rounded-lg text-sm font-medium transition">
            🔒 Change Password
          </Link>
        </div>
      </div>
    </div>
  );
}