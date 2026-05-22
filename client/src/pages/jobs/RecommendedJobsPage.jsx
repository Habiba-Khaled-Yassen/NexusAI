import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import JobCard from '../../components/JobCard';
import Spinner from '../../components/Spinner';

export default function RecommendedJobsPage() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchRecommended = async () => {
      try {
        const res = await api.get('/jobs/recommended');
        setJobs(res.data.jobs);
      } catch {
        setError('Failed to load recommendations.');
      } finally {
        setLoading(false);
      }
    };
    fetchRecommended();
  }, []);

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">

      {/* Page header */}
      <div className="mb-8">
        <h1
          className="text-3xl font-bold mb-1"
          style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", color: '#3A0912' }}
        >
          Recommended Jobs
        </h1>
        <p className="text-sm" style={{ color: '#8A7060' }}>
          Jobs ranked by how well they match your skills.
        </p>
      </div>

      {loading ? (
        <Spinner size="lg" className="mt-10" />
      ) : error ? (
        <p className="text-red-500">{error}</p>
      ) : jobs.length === 0 ? (
        <div
          className="rounded-2xl px-8 py-12 text-center"
          style={{ backgroundColor: '#F2E8EA', border: '1px solid #EDE0CF' }}
        >
          <p className="text-sm mb-3" style={{ color: '#6B5244' }}>
            No recommendations yet.
          </p>
          <Link
            to="/profile"
            className="text-sm font-medium hover:underline"
            style={{ color: '#560E1B' }}
          >
            Go to your profile and extract skills first →
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {jobs.map((job) => (
            <JobCard key={job._id} job={job} />
          ))}
        </div>
      )}
    </div>
  );
}
