import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import JobCard from '../../components/JobCard';
import Spinner from '../../components/Spinner';
import toast from 'react-hot-toast';

export default function SavedJobsPage() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/jobs/saved')
      .then(res => {
        const data = res.data.jobs || res.data.data || res.data;
        setJobs(Array.isArray(data) ? data : []);
      })
      .catch(() => toast.error('Failed to load saved jobs.'))
      .finally(() => setLoading(false));
  }, []);

  const handleUnsave = async (jobId) => {
    try {
      await api.post(`/jobs/${jobId}/save`);
      setJobs(prev => prev.filter(j => j._id !== jobId));
      toast.success('Job removed from saved.');
    } catch {
      toast.error('Failed to unsave job.');
    }
  };

  if (loading) return <div className="flex justify-center mt-20"><Spinner /></div>;

  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      <h1 className="text-2xl font-bold mb-6" style={{ color: 'var(--burgundy-deep)' }}>Saved Jobs</h1>

      {jobs.length === 0 ? (
        <div className="text-center py-20" style={{ color: 'var(--text-muted)' }}>
          <p className="text-lg mb-3">You haven't saved any jobs yet.</p>
          <Link to="/jobs" className="underline text-sm" style={{ color: 'var(--burgundy)' }}>Browse Jobs</Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {jobs.map(job => (
            <div key={job._id} className="flex flex-col">
              <JobCard job={job} />
              <button
                onClick={() => handleUnsave(job._id)}
                className="mt-2 w-full py-2 text-sm rounded-lg transition font-medium"
                style={{ background: 'var(--burgundy-soft)', color: 'var(--burgundy)', border: '1px solid rgba(86,14,27,0.2)' }}
              >
                ✕ Unsave
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}