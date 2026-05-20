import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import JobCard from '../components/JobCard';
import Spinner from '../components/Spinner';
import { useAuth } from '../context/AuthContext';

export default function HomePage() {
  const { user, isAuthenticated } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [recommended, setRecommended] = useState([]);
  const [loadingJobs, setLoadingJobs] = useState(true);
  const [loadingRec, setLoadingRec] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchJobs = async () => {
      try {
        const res = await api.get('/jobs', { params: { status: 'open', limit: 6 } });
        setJobs(res.data.jobs);
      } catch {
        setError('Failed to load jobs.');
      } finally {
        setLoadingJobs(false);
      }
    };
    fetchJobs();
  }, []);

  useEffect(() => {
    if (!isAuthenticated || user?.role !== 'jobSeeker') return;
    const fetchRecommended = async () => {
      setLoadingRec(true);
      try {
        const res = await api.get('/jobs/recommended');
        setRecommended(res.data.jobs.slice(0, 3));
      } catch {
        // silently fail
      } finally {
        setLoadingRec(false);
      }
    };
    fetchRecommended();
  }, [isAuthenticated, user]);

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      {/* Hero */}
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold text-gray-800 mb-3">
          Find Your Dream Job 🚀
        </h1>
        <p className="text-gray-500 mb-6">
          Browse hundreds of opportunities matched to your skills.
        </p>
        <Link
          to="/jobs"
          className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition"
        >
          Browse All Jobs
        </Link>
      </div>

      {/* Recommended for You */}
      {isAuthenticated && user?.role === 'jobSeeker' && (
        <div className="mb-12">
          <h2 className="text-xl font-bold text-gray-800 mb-4">
            ⭐ Recommended for You
          </h2>
          {loadingRec ? (
            <Spinner size="md" />
          ) : recommended.length === 0 ? (
            <p className="text-gray-500">
              No recommendations yet.{' '}
              <Link to="/profile" className="text-blue-600 hover:underline">
                Extract your skills
              </Link>{' '}
              to get personalized matches!
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {recommended.map((job) => (
                <JobCard key={job._id} job={job} />
              ))}
            </div>
          )}
          <Link
            to="/jobs/recommended"
            className="text-sm text-blue-600 hover:underline mt-4 block"
          >
            See all recommendations →
          </Link>
        </div>
      )}

      {/* Trending Jobs */}
      <div>
        <h2 className="text-xl font-bold text-gray-800 mb-4">🔥 Trending Jobs</h2>
        {loadingJobs ? (
          <Spinner size="lg" />
        ) : error ? (
          <p className="text-red-500">{error}</p>
        ) : jobs.length === 0 ? (
          <p className="text-gray-500">No jobs available right now.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {jobs.map((job) => (
              <JobCard key={job._id} job={job} />
            ))}
          </div>
        )}
        <Link
          to="/jobs"
          className="text-sm text-blue-600 hover:underline mt-6 block"
        >
          View all jobs →
        </Link>
      </div>
    </div>
  );
}