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
  if (error) return <p className="text-center text-red-500 mt-20">{error}</p>;

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-bold mb-8">Admin Dashboard</h1>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-10">
        <div className="bg-white rounded-2xl shadow p-6">
          <h2 className="text-sm text-gray-500 mb-2">Users by Role</h2>
          <p className="text-lg font-semibold">Job Seekers: {stats.usersByRole.jobSeeker ?? 0}</p>
          <p className="text-lg font-semibold">Recruiters: {stats.usersByRole.recruiter ?? 0}</p>
        </div>
        <div className="bg-white rounded-2xl shadow p-6">
          <h2 className="text-sm text-gray-500 mb-2">Jobs by Status</h2>
          <p className="text-lg font-semibold text-green-600">Open: {stats.jobsByStatus.open ?? 0}</p>
          <p className="text-lg font-semibold text-gray-400">Closed: {stats.jobsByStatus.closed ?? 0}</p>
        </div>
        <div className="bg-white rounded-2xl shadow p-6">
          <h2 className="text-sm text-gray-500 mb-2">Applications by Status</h2>
          <p className="text-lg font-semibold text-yellow-500">Pending: {stats.appsByStatus.pending ?? 0}</p>
          <p className="text-lg font-semibold text-green-600">Shortlisted: {stats.appsByStatus.shortlisted ?? 0}</p>
          <p className="text-lg font-semibold text-red-500">Rejected: {stats.appsByStatus.rejected ?? 0}</p>
        </div>
      </div>

      {/* Quick Links */}
      <div className="flex gap-4 mb-10 flex-wrap">
        <Link to="/admin/recruiters" className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">
          Pending Recruiters
        </Link>
        <Link to="/admin/jobs" className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">
          Manage Jobs
        </Link>
        <Link to="/admin/users" className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">
          Manage Users
        </Link>
      </div>

      {/* Top Jobs */}
      <div className="bg-white rounded-2xl shadow p-6">
        <h2 className="text-xl font-bold mb-4">Top Jobs by Applications</h2>
        {stats.topJobs.length === 0 ? (
          <p className="text-gray-400">No data yet.</p>
        ) : (
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b text-gray-500">
                <th className="py-2">Title</th>
                <th className="py-2">Company</th>
                <th className="py-2">Applications</th>
              </tr>
            </thead>
            <tbody>
              {stats.topJobs.map(job => (
                <tr key={job._id} className="border-b last:border-0 hover:bg-gray-50">
                  <td className="py-2 font-medium">{job.title}</td>
                  <td className="py-2 text-gray-500">{job.company}</td>
                  <td className="py-2 font-bold text-blue-600">{job.applicationCount}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}