import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';

export default function RecruiterDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchMyJobs();
  }, []);

  const fetchMyJobs = async () => {
    try {
      setLoading(true);
      const res = await api.get('/jobs/my-jobs');
      setJobs(res.data.jobs || res.data);
    } catch (err) {
      setError('Failed to load your job listings.');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (jobId) => {
    if (!window.confirm('Delete this job post?')) return;
    try {
      await api.delete(`/jobs/${jobId}`);
      setJobs((prev) => prev.filter((j) => j._id !== jobId));
    } catch {
      alert('Failed to delete job.');
    }
  };

  if (loading) return <div>Loading your jobs...</div>;
  if (error) return <div>{error}</div>;

  return (
    <div>
      <div>
        <h1>Recruiter Dashboard</h1>
        {user?.status !== 'pending' && (
          <button onClick={() => navigate('/recruiter/jobs/create')}>
            + Post a New Job
          </button>
        )}
      </div>

      {user?.status === 'pending' && (
        <div>
          ⚠️ Your account is pending admin approval. You cannot post or manage
          jobs yet. Please wait for an admin to review your account.
        </div>
      )}

      {jobs.length === 0 && user?.status !== 'pending' ? (
        <div>
          <p>You haven't posted any jobs yet.</p>
          <button onClick={() => navigate('/recruiter/jobs/create')}>
            Post Your First Job
          </button>
        </div>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Title</th>
              <th>Company</th>
              <th>Category</th>
              <th>Status</th>
              <th>Applicants</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {jobs.map((job) => (
              <tr key={job._id}>
                <td>{job.title}</td>
                <td>{job.company}</td>
                <td>{job.category || '—'}</td>
                <td>{job.status}</td>
                <td>
                  <button onClick={() => navigate(`/recruiter/applicants/${job._id}`)}>
                    {job.applicantCount ?? 0} applicants
                  </button>
                </td>
                <td>
                  <button onClick={() => navigate(`/recruiter/jobs/${job._id}/edit`)}>
                    Edit
                  </button>
                  <button onClick={() => handleDelete(job._id)}>
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}