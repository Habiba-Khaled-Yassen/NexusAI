import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import Spinner from '../../components/Spinner';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/admin/stats')
      .then(res => setStats(res.data.stats))
      .catch(() => setError('Failed to load dashboard stats.'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex justify-center mt-20"><Spinner /></div>;
  if (error) return <p className="text-center mt-20" style={{ color: '#9A1A1A' }}>{error}</p>;

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-bold mb-8">Admin Dashboard</h1>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-10">
        <div className="bg-white rounded-2xl shadow p-6">
          <h2 className="text-sm mb-2" style={{ color: '#B09A80' }}>Users by Role</h2>
          <p className="text-lg font-semibold" style={{ color: '#1A0E0A' }}>
            Job Seekers: {stats.usersByRole.jobSeeker ?? 0}
          </p>
          <p className="text-lg font-semibold" style={{ color: '#1A0E0A' }}>
            Recruiters: {stats.usersByRole.recruiter ?? 0}
          </p>
        </div>
        <div className="bg-white rounded-2xl shadow p-6">
          <h2 className="text-sm mb-2" style={{ color: '#B09A80' }}>Jobs by Status</h2>
          <p className="text-lg font-semibold" style={{ color: '#1A6B3A' }}>
            Open: {stats.jobsByStatus.open ?? 0}
          </p>
          <p className="text-lg font-semibold" style={{ color: '#B09A80' }}>
            Closed: {stats.jobsByStatus.closed ?? 0}
          </p>
        </div>
        <div className="bg-white rounded-2xl shadow p-6">
          <h2 className="text-sm mb-2" style={{ color: '#B09A80' }}>Applications by Status</h2>
          <p className="text-lg font-semibold" style={{ color: '#8A6D00' }}>
            Pending: {stats.appsByStatus.pending ?? 0}
          </p>
          <p className="text-lg font-semibold" style={{ color: '#1A6B3A' }}>
            Shortlisted: {stats.appsByStatus.shortlisted ?? 0}
          </p>
          <p className="text-lg font-semibold" style={{ color: '#9A1A1A' }}>
            Rejected: {stats.appsByStatus.rejected ?? 0}
          </p>
        </div>
      </div>

      {/* Quick Links */}
      <div className="flex gap-4 mb-10 flex-wrap">
        <Link
          to="/admin/recruiters"
          className="px-4 py-2 rounded-lg text-sm font-medium transition-opacity hover:opacity-90"
          style={{ backgroundColor: '#560E1B', color: '#EDE0CF' }}
        >
          Pending Recruiters
        </Link>
        <Link
          to="/admin/jobs"
          className="px-4 py-2 rounded-lg text-sm font-medium transition-opacity hover:opacity-90"
          style={{ backgroundColor: '#560E1B', color: '#EDE0CF' }}
        >
          Manage Jobs
        </Link>
        <Link
          to="/admin/users"
          className="px-4 py-2 rounded-lg text-sm font-medium transition-opacity hover:opacity-90"
          style={{ backgroundColor: '#560E1B', color: '#EDE0CF' }}
        >
          Manage Users
        </Link>
      </div>

      {/* Top Jobs */}
      <div className="bg-white rounded-2xl shadow p-6">
        <h2 className="text-xl font-bold mb-4">Top Jobs by Applications</h2>
        {stats.topJobs.length === 0 ? (
          <p style={{ color: '#B09A80' }}>No data yet.</p>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50">
              <tr className="border-b">
                <th className="py-2 px-3">Title</th>
                <th className="py-2 px-3">Company</th>
                <th className="py-2 px-3">Applications</th>
              </tr>
            </thead>
            <tbody>
              {stats.topJobs.map(job => (
                <tr key={job._id} className="border-b last:border-0 hover:bg-gray-50">
                  <td className="py-2 px-3 font-medium">{job.title}</td>
                  <td className="py-2 px-3" style={{ color: '#6B5244' }}>{job.company}</td>
                  <td className="py-2 px-3 font-bold" style={{ color: '#560E1B' }}>
                    {job.applicationCount}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}