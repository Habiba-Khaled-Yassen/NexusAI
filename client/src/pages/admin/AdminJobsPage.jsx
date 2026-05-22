import { useState, useEffect, useCallback } from 'react';
import api from '../../services/api';
import Spinner from '../../components/Spinner';
import toast from 'react-hot-toast';

const CATEGORY_COLORS = {
  Frontend:           { bg: '#EBF5EE', color: '#1A6B3A' },
  Backend:            { bg: '#EEF2FB', color: '#1A3A6B' },
  'AI/ML':            { bg: '#F2EEFB', color: '#5A2D9A' },
  DevOps:             { bg: '#E6F5F4', color: '#0E6B63' },
  'Data Engineering': { bg: '#FEF3E7', color: '#8A4500' },
  Other:              { bg: '#F2E8EA', color: '#560E1B' },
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
          <thead className="bg-gray-50 border-b">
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
            {jobs.map(job => {
              const catStyle = CATEGORY_COLORS[job.category] ?? CATEGORY_COLORS.Other;
              return (
                <tr key={job._id} className="border-b last:border-0 hover:bg-gray-50">
                  <td className="px-6 py-4 font-medium" style={{ color: '#1A0E0A' }}>{job.title}</td>
                  <td className="px-6 py-4" style={{ color: '#6B5244' }}>{job.company}</td>
                  <td className="px-6 py-4 capitalize" style={{ color: '#B09A80' }}>{job.type}</td>
                  <td className="px-6 py-4">
                    <span
                      className="text-xs px-2 py-1 rounded-full font-medium"
                      style={{ backgroundColor: catStyle.bg, color: catStyle.color }}
                    >
                      {job.category ?? 'Other'}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className="text-xs px-2 py-1 rounded-full font-medium"
                      style={job.status === 'open'
                        ? { backgroundColor: '#EBF5EE', color: '#1A6B3A' }
                        : { backgroundColor: '#F2E8EA', color: '#B09A80' }
                      }
                    >
                      {job.status}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <button
                      onClick={() => deleteJob(job._id)}
                      className="px-3 py-1 rounded-lg text-xs font-medium transition-opacity hover:opacity-90"
                      style={{ backgroundColor: '#9A1A1A', color: 'white' }}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {jobs.length === 0 && (
          <p className="text-center py-10" style={{ color: '#B09A80' }}>No jobs found.</p>
        )}
      </div>
    </div>
  );
}