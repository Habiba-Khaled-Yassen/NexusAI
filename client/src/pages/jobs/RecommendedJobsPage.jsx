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
      <h1 className="text-2xl font-bold text-gray-800 mb-2">
        ⭐ Recommended Jobs
      </h1>
      <p className="text-gray-500 mb-8">
        Jobs ranked by how well they match your skills.
      </p>

      {loading ? (
        <Spinner size="lg" className="mt-10" />
      ) : error ? (
        <p className="text-red-500">{error}</p>
      ) : jobs.length === 0 ? (
        <div className="text-center mt-10">
          <p className="text-gray-500 mb-3">No recommendations yet.</p>
          <Link to="/profile" className="text-blue-600 hover:underline">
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