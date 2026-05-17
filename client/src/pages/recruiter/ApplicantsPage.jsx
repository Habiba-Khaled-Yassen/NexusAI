import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../services/api';

const STATUSES = ['pending', 'shortlisted', 'rejected'];

export default function ApplicantsPage() {
  const { jobId } = useParams();
  const navigate = useNavigate();
  const [applicants, setApplicants] = useState([]);
  const [jobTitle, setJobTitle] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);

  useEffect(() => {
    fetchApplicants();
  }, [jobId]);

  const fetchApplicants = async () => {
    try {
      setLoading(true);
      const res = await api.get(`/jobs/${jobId}/applicants`);
      const data = res.data;
      setApplicants(data.applicants || data);
      setJobTitle(data.jobTitle || '');
    } catch {
      setError('Failed to load applicants.');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (applicationId, newStatus) => {
    setUpdatingId(applicationId);
    try {
      await api.patch(`/applications/${applicationId}/status`, {
        status: newStatus,
      });
      setApplicants((prev) =>
        prev.map((a) =>
          a.applicationId === applicationId || a._id === applicationId
            ? { ...a, status: newStatus }
            : a
        )
      );
    } catch {
      alert('Failed to update status.');
    } finally {
      setUpdatingId(null);
    }
  };

  if (loading) return <div>Loading applicants...</div>;
  if (error) return <div>{error}</div>;

  return (
    <div>
      <div>
        <button onClick={() => navigate('/recruiter/dashboard')}>
          ← Back to Dashboard
        </button>
        <h1>Applicants {jobTitle ? `— ${jobTitle}` : ''}</h1>
      </div>

      {applicants.length === 0 ? (
        <div>No applicants yet for this job.</div>
      ) : (
        <table>
          <thead>
            <tr>
              <th>#</th>
              <th>Name</th>
              <th>Email</th>
              <th>Skills</th>
              <th>Status</th>
              <th>Update Status</th>
            </tr>
          </thead>
          <tbody>
            {applicants.map((applicant, index) => {
              const appId = applicant.applicationId || applicant._id;
              return (
                <tr key={appId}>
                  <td>{index + 1}</td>
                  <td>{applicant.name}</td>
                  <td>{applicant.email}</td>
                  <td>
                    {applicant.skills?.length > 0
                      ? applicant.skills.join(', ')
                      : '—'}
                  </td>
                  <td>{applicant.status}</td>
                  <td>
                    <select
                      value={applicant.status}
                      disabled={updatingId === appId}
                      onChange={(e) =>
                        handleStatusChange(appId, e.target.value)
                      }
                    >
                      {STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                    {updatingId === appId && <span> Saving...</span>}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </div>
  );
}