import { useState, useEffect, useCallback } from 'react';
import api from '../../services/api';
import Spinner from '../../components/Spinner';
import toast from 'react-hot-toast';

const CATEGORY_COLORS = {
  Frontend: 'bg-green-100 text-green-700',
  Backend: 'bg-blue-100 text-blue-700',
  'AI/ML': 'bg-purple-100 text-purple-700',
  DevOps: 'bg-teal-100 text-teal-700',
  'Data Engineering': 'bg-orange-100 text-orange-700',
  Other: 'bg-gray-100 text-gray-600',
};

export default function AdminJobsPage() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchJobs = useCallback(() => {
    setLoading(true);
    api.get('/jobs?limit=100')
      .then(res => setJobs(res.data.jobs))
      .catch(() => toast.error('Failed to load jobs.'))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => { fetchJobs(); }, [fetchJobs]);

  const deleteJob = async (id) => {
    if (!window.confirm('Permanently delete this job?')) return;
    try {
      await api.delete(`/jobs/${id}`);
      toast.success('Job deleted.');
      setJobs(prev => prev.filter(j => j._id !== id));
    } catch {
      toast.error('Failed to delete job.');
    }
  };

  if (loading) return <div className="flex justify-center mt-20"><Spinner /></div>;

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-bold mb-8">All Jobs ({jobs.length})</h1>

      <div className="bg-white rounded-2xl shadow overflow-hidden">
        <table className="w-full text-sm text-left">
          <thead className="bg-gray-50 text-gray-500 border-b">
            <tr>
              <th className="px-6 py-3">Title</th>
              <th className="px-6 py-3">Company</th>
              <th className="px-6 py-3">Type</th>
              <th className="px-6 py-3">Category</th>
              <th className="px-6 py-3">Status</th>
              <th className="px-6 py-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {jobs.map(job => (
              <tr key={job._id} className="border-b last:border-0 hover:bg-gray-50">
                <td className="px-6 py-4 font-medium">{job.title}</td>
                <td className="px-6 py-4 text-gray-500">{job.company}</td>
                <td className="px-6 py-4 text-gray-400 capitalize">{job.type}</td>
                <td className="px-6 py-4">
                  <span className={`text-xs px-2 py-1 rounded-full font-medium ${CATEGORY_COLORS[job.category] ?? CATEGORY_COLORS.Other}`}>
                    {job.category ?? 'Other'}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <span className={`text-xs px-2 py-1 rounded-full font-medium ${job.status === 'open' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                    {job.status}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <button
                    onClick={() => deleteJob(job._id)}
                    className="bg-red-500 text-white px-3 py-1 rounded-lg text-xs hover:bg-red-600"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {jobs.length === 0 && (
          <p className="text-center text-gray-400 py-10">No jobs found.</p>
        )}
      </div>
    </div>
  );
}