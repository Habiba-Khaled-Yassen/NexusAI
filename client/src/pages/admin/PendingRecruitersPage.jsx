import { useState, useEffect, useCallback } from 'react';
import api from '../../services/api';
import Spinner from '../../components/Spinner';
import toast from 'react-hot-toast';

export default function PendingRecruitersPage() {
  const [recruiters, setRecruiters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionId, setActionId] = useState(null);

  const fetchRecruiters = useCallback(() => {
    setLoading(true);
    api.get('/users?role=recruiter&status=pending')
      .then(res => setRecruiters(res.data.users))
      .catch(() => toast.error('Failed to load pending recruiters.'))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => { fetchRecruiters(); }, [fetchRecruiters]);

  const updateStatus = async (id, status) => {
    setActionId(id);
    try {
      await api.patch(`/users/${id}/status`, { status });
      toast.success(`Recruiter ${status}.`);
      setRecruiters(prev => prev.filter(r => r._id !== id));
    } catch {
      toast.error('Failed to update status.');
    } finally {
      setActionId(null);
    }
  };

  if (loading) return <div className="flex justify-center mt-20"><Spinner /></div>;

  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-bold mb-8">Pending Recruiters</h1>

      {recruiters.length === 0 ? (
        <div className="bg-white rounded-2xl shadow p-10 text-center" style={{ color: '#B09A80' }}>
          No pending recruiters — you're all caught up!
        </div>
      ) : (
        <div className="bg-white rounded-2xl shadow overflow-hidden">
          <table className="w-full text-sm text-left">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="px-6 py-3">Name</th>
                <th className="px-6 py-3">Email</th>
                <th className="px-6 py-3">Registered</th>
                <th className="px-6 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {recruiters.map(r => (
                <tr key={r._id} className="border-b last:border-0 hover:bg-gray-50">
                  <td className="px-6 py-4 font-medium" style={{ color: '#1A0E0A' }}>{r.name}</td>
                  <td className="px-6 py-4" style={{ color: '#6B5244' }}>{r.email}</td>
                  <td className="px-6 py-4" style={{ color: '#B09A80' }}>
                    {new Date(r.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 flex gap-2">
                    <button
                      disabled={actionId === r._id}
                      onClick={() => updateStatus(r._id, 'approved')}
                      className="px-3 py-1 rounded-lg text-xs font-medium disabled:opacity-50 transition-opacity hover:opacity-90"
                      style={{ backgroundColor: '#1A6B3A', color: 'white' }}
                    >
                      Approve
                    </button>
                    <button
                      disabled={actionId === r._id}
                      onClick={() => updateStatus(r._id, 'rejected')}
                      className="px-3 py-1 rounded-lg text-xs font-medium disabled:opacity-50 transition-opacity hover:opacity-90"
                      style={{ backgroundColor: '#9A1A1A', color: 'white' }}
                    >
                      Reject
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}