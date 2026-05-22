import { useState, useEffect, useCallback } from 'react';
import api from '../../services/api';
import Spinner from '../../components/Spinner';
import toast from 'react-hot-toast';

export default function AdminUsersPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [roleFilter, setRoleFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const fetchUsers = useCallback(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (roleFilter) params.append('role', roleFilter);
    if (statusFilter) params.append('status', statusFilter);
    api.get(`/users?${params.toString()}`)
      .then(res => setUsers(res.data.users))
      .catch(() => toast.error('Failed to load users.'))
      .finally(() => setLoading(false));
  }, [roleFilter, statusFilter]);

  useEffect(() => { fetchUsers(); }, [fetchUsers]);

  const deleteUser = async (id) => {
    if (!window.confirm('Permanently delete this user?')) return;
    try {
      await api.delete(`/users/${id}`);
      toast.success('User deleted.');
      setUsers(prev => prev.filter(u => u._id !== id));
    } catch {
      toast.error('Failed to delete user.');
    }
  };

  const updateStatus = async (id, status) => {
    try {
      await api.patch(`/users/${id}/status`, { status });
      toast.success(`Status updated to ${status}.`);
      fetchUsers();
    } catch {
      toast.error('Failed to update status.');
    }
  };

  const selectStyle = {
    border: '1px solid #D0BBA0',
    borderRadius: '0.5rem',
    padding: '0.5rem 0.75rem',
    fontSize: '0.875rem',
    color: '#1A0E0A',
    backgroundColor: '#FAF5EE',
    outline: 'none',
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-bold mb-6">All Users</h1>

      {/* Filters */}
      <div className="flex gap-4 mb-6 flex-wrap">
        <select
          value={roleFilter}
          onChange={e => setRoleFilter(e.target.value)}
          style={selectStyle}
        >
          <option value="">All Roles</option>
          <option value="jobSeeker">Job Seeker</option>
          <option value="recruiter">Recruiter</option>
          <option value="admin">Admin</option>
        </select>
        <select
          value={statusFilter}
          onChange={e => setStatusFilter(e.target.value)}
          style={selectStyle}
        >
          <option value="">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
        </select>
      </div>

      {loading ? (
        <div className="flex justify-center mt-10"><Spinner /></div>
      ) : (
        <div className="bg-white rounded-2xl shadow overflow-hidden">
          <table className="w-full text-sm text-left">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="px-6 py-3">Name</th>
                <th className="px-6 py-3">Email</th>
                <th className="px-6 py-3">Role</th>
                <th className="px-6 py-3">Status</th>
                <th className="px-6 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map(u => (
                <tr key={u._id} className="border-b last:border-0 hover:bg-gray-50">
                  <td className="px-6 py-4 font-medium" style={{ color: '#1A0E0A' }}>{u.name}</td>
                  <td className="px-6 py-4" style={{ color: '#6B5244' }}>{u.email}</td>
                  <td className="px-6 py-4 capitalize" style={{ color: '#6B5244' }}>{u.role}</td>
                  <td className="px-6 py-4">
                    {u.status ? (
                      <span
                        className="text-xs px-2 py-1 rounded-full font-medium"
                        style={
                          u.status === 'approved'
                            ? { backgroundColor: '#EBF5EE', color: '#1A6B3A' }
                            : u.status === 'pending'
                            ? { backgroundColor: '#FEF9E7', color: '#8A6D00' }
                            : { backgroundColor: '#FDECEA', color: '#9A1A1A' }
                        }
                      >
                        {u.status}
                      </span>
                    ) : '—'}
                  </td>
                  <td className="px-6 py-4 flex gap-2 flex-wrap">
                    {u.role === 'recruiter' && u.status === 'pending' && (
                      <button
                        onClick={() => updateStatus(u._id, 'approved')}
                        className="px-3 py-1 rounded-lg text-xs font-medium transition-opacity hover:opacity-90"
                        style={{ backgroundColor: '#1A6B3A', color: 'white' }}
                      >
                        Approve
                      </button>
                    )}
                    {u.role === 'recruiter' && u.status === 'approved' && (
                      <button
                        onClick={() => updateStatus(u._id, 'rejected')}
                        className="px-3 py-1 rounded-lg text-xs font-medium transition-opacity hover:opacity-90"
                        style={{ backgroundColor: '#8A6D00', color: 'white' }}
                      >
                        Reject
                      </button>
                    )}
                    {u.role === 'recruiter' && u.status === 'rejected' && (
                      <button
                        onClick={() => updateStatus(u._id, 'approved')}
                        className="px-3 py-1 rounded-lg text-xs font-medium transition-opacity hover:opacity-90"
                        style={{ backgroundColor: '#1A6B3A', color: 'white' }}
                      >
                        Approve
                      </button>
                    )}
                    {u.role !== 'admin' && (
                      <button
                        onClick={() => deleteUser(u._id)}
                        className="px-3 py-1 rounded-lg text-xs font-medium transition-opacity hover:opacity-90"
                        style={{ backgroundColor: '#9A1A1A', color: 'white' }}
                      >
                        Delete
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {users.length === 0 && (
            <p className="text-center py-10" style={{ color: '#B09A80' }}>No users found.</p>
          )}
        </div>
      )}
    </div>
  );
}