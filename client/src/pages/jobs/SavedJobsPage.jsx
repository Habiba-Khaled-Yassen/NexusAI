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

      <h1
        className="text-3xl font-bold mb-8"
        style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", color: '#3A0912' }}
      >
        Saved Jobs
      </h1>

      {jobs.length === 0 ? (
        <div
          className="rounded-2xl px-8 py-16 text-center"
          style={{ backgroundColor: '#F2E8EA', border: '1px solid #EDE0CF' }}
        >
          <p className="text-sm mb-3" style={{ color: '#6B5244' }}>
            You haven't saved any jobs yet.
          </p>
          <Link
            to="/jobs"
            className="text-sm font-medium hover:underline"
            style={{ color: '#560E1B' }}
          >
            Browse Jobs →
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {jobs.map(job => (
            <div key={job._id} className="flex flex-col">
              <JobCard job={job} />
              <button
                onClick={() => handleUnsave(job._id)}
                className="mt-2 w-full py-2 text-sm font-medium rounded-xl transition-opacity hover:opacity-80"
                style={{
                  backgroundColor: '#F2E8EA',
                  color: '#560E1B',
                  border: '1px solid #D0BBA0',
                }}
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
