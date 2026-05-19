import { useState, useEffect, useCallback } from 'react';
import api from '../../services/api';
import Spinner from '../../components/Spinner';
import toast from 'react-hot-toast';

export default function PendingRecruitersPage() {
  const [recruiters, setRecruiters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionId, setActionId] = useState(null); // tracks which row is mid-request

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
        <div className="bg-white rounded-2xl shadow p-10 text-center text-gray-400">
          No pending recruiters — you're all caught up!
        </div>
      ) : (
        <div className="bg-white rounded-2xl shadow overflow-hidden">
          <table className="w-full text-sm text-left">
            <thead className="bg-gray-50 text-gray-500 border-b">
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
                  <td className="px-6 py-4 font-medium">{r.name}</td>
                  <td className="px-6 py-4 text-gray-500">{r.email}</td>
                  <td className="px-6 py-4 text-gray-400">
                    {new Date(r.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 flex gap-2">
                    <button
                      disabled={actionId === r._id}
                      onClick={() => updateStatus(r._id, 'approved')}
                      className="bg-green-600 text-white px-3 py-1 rounded-lg text-xs hover:bg-green-700 disabled:opacity-50"
                    >
                      Approve
                    </button>
                    <button
                      disabled={actionId === r._id}
                      onClick={() => updateStatus(r._id, 'rejected')}
                      className="bg-red-500 text-white px-3 py-1 rounded-lg text-xs hover:bg-red-600 disabled:opacity-50"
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