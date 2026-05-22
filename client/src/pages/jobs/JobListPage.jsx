import { useState, useEffect } from 'react';
import api from '../../services/api';
import JobCard from '../../components/JobCard';
import Spinner from '../../components/Spinner';

export default function JobListPage() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState({
    keyword: '', location: '', type: '', status: '', page: 1,
  });

  useEffect(() => {
    const fetchJobs = async () => {
      setLoading(true);
      try {
        const params = {};
        if (filters.keyword) params.keyword = filters.keyword;
        if (filters.location) params.location = filters.location;
        if (filters.type) params.type = filters.type;
        if (filters.status) params.status = filters.status;
        params.page = filters.page;
        params.limit = 10;

        const res = await api.get('/jobs', { params });
        setJobs(res.data.jobs);
      } catch (err) {
        setError('Failed to load jobs.');
      } finally {
        setLoading(false);
      }
    };
    fetchJobs();
  }, [filters]);

  const handleChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value, page: 1 });
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Browse Jobs</h1>

      {/* Filters */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-8">
        <input
          name="keyword"
          placeholder="Keyword..."
          value={filters.keyword}
          onChange={handleChange}
          className="border rounded-lg px-3 py-2 text-sm"
        />
        <input
          name="location"
          placeholder="Location..."
          value={filters.location}
          onChange={handleChange}
          className="border rounded-lg px-3 py-2 text-sm"
        />
        <select
          name="type"
          value={filters.type}
          onChange={handleChange}
          className="border rounded-lg px-3 py-2 text-sm"
        >
          <option value="">All Types</option>
          <option value="full-time">Full-time</option>
          <option value="part-time">Part-time</option>
          <option value="internship">Internship</option>
        </select>
        <select
          name="status"
          value={filters.status}
          onChange={handleChange}
          className="border rounded-lg px-3 py-2 text-sm"
        >
          <option value="">All Status</option>
          <option value="open">Open</option>
          <option value="closed">Closed</option>
        </select>
      </div>

      {/* Results */}
      {loading ? (
        <Spinner size="lg" className="mt-10" />
      ) : error ? (
        <p className="text-red-500">{error}</p>
      ) : jobs.length === 0 ? (
        <p className="text-gray-500">No jobs found.</p>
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