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
      <div
        className="text-center mb-14 py-14 px-6 rounded-3xl"
        style={{
          background: 'linear-gradient(135deg, #3A0912 0%, #560E1B 60%, #7A1828 100%)',
        }}
      >
        <h1
          className="text-4xl font-bold mb-3"
          style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", color: '#EDE0CF' }}
        >
          Find Your Dream Job
        </h1>
        <p className="mb-8 text-sm" style={{ color: '#D0BBA0' }}>
          Browse hundreds of opportunities matched to your skills.
        </p>
        <Link
          to="/jobs"
          className="inline-block px-7 py-3 rounded-xl text-sm font-medium transition-opacity hover:opacity-90"
          style={{ backgroundColor: '#D0BBA0', color: '#3A0912' }}
        >
          Browse All Jobs
        </Link>
      </div>

      {/* Recommended for You */}
      {isAuthenticated && user?.role === 'jobSeeker' && (
        <div className="mb-12">
          <h2
            className="text-xl font-bold mb-5"
            style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", color: '#3A0912' }}
          >
            Recommended for You
          </h2>
          {loadingRec ? (
            <Spinner size="md" />
          ) : recommended.length === 0 ? (
            <div
              className="rounded-2xl px-6 py-8 text-center"
              style={{ backgroundColor: '#F2E8EA', border: '1px solid #EDE0CF' }}
            >
              <p className="text-sm mb-2" style={{ color: '#6B5244' }}>
                No recommendations yet.
              </p>
              <Link to="/profile" className="text-sm font-medium hover:underline" style={{ color: '#560E1B' }}>
                Extract your skills to get personalized matches →
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {recommended.map((job) => (
                <JobCard key={job._id} job={job} />
              ))}
            </div>
          )}
          <Link
            to="/jobs/recommended"
            className="text-sm font-medium hover:underline mt-4 block"
            style={{ color: '#560E1B' }}
          >
            See all recommendations →
          </Link>
        </div>
      )}

      {/* Trending Jobs */}
      <div>
        <h2
          className="text-xl font-bold mb-5"
          style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", color: '#3A0912' }}
        >
          Trending Jobs
        </h2>
        {loadingJobs ? (
          <Spinner size="lg" />
        ) : error ? (
          <p className="text-red-500">{error}</p>
        ) : jobs.length === 0 ? (
          <p style={{ color: '#8A7060' }}>No jobs available right now.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {jobs.map((job) => (
              <JobCard key={job._id} job={job} />
            ))}
          </div>
        )}
        <Link
          to="/jobs"
          className="text-sm font-medium hover:underline mt-6 block"
          style={{ color: '#560E1B' }}
        >
          View all jobs →
        </Link>
      </div>
    </div>
  );
}
