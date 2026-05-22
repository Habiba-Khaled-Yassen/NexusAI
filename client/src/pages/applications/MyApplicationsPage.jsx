import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import ApplicationStatusBadge from '../../components/ApplicationStatusBadge';
import Spinner from '../../components/Spinner';
import toast from 'react-hot-toast';

export default function MyApplicationsPage() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/applications/my')
      .then(res => {
        const data = res.data.applications || res.data.data || res.data;
        setApplications(Array.isArray(data) ? data : []);
      })
      .catch(() => toast.error('Failed to load applications.'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex justify-center mt-20"><Spinner /></div>;

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <h1 className="text-2xl font-bold mb-6" style={{ color: 'var(--burgundy-deep)' }}>My Applications</h1>

      {applications.length === 0 ? (
        <div className="text-center py-20" style={{ color: 'var(--text-muted)' }}>
          <p className="text-lg mb-3">You haven't applied to any jobs yet.</p>
          <Link to="/jobs" className="underline text-sm" style={{ color: 'var(--burgundy)' }}>Browse Jobs</Link>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {applications.map(app => (
            <div key={app._id} className="bg-white rounded-xl p-5 flex justify-between items-start gap-4"
              style={{ border: '1px solid var(--beige-light)', boxShadow: '0 2px 12px rgba(86,14,27,0.07)' }}>
              <div className="flex-1">
                <h2 className="font-semibold text-lg">
                  <Link
                    to={`/jobs/${app.job?._id}`}
                    className="transition"
                    style={{ color: 'var(--burgundy-deep)' }}
                    onMouseEnter={e => e.target.style.color = 'var(--burgundy)'}
                    onMouseLeave={e => e.target.style.color = 'var(--burgundy-deep)'}
                  >
                    {app.job?.title || 'Job'}
                  </Link>
                </h2>
                <p className="text-sm mt-0.5" style={{ color: 'var(--text-mid)' }}>{app.job?.company}</p>
                <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>
                  {app.job?.location} · {app.job?.type}
                </p>
                {app.coverLetter && (
                  <p className="text-xs mt-2" style={{ color: '#1A6B3A' }}>✓ Cover letter submitted</p>
                )}
              </div>
              <div className="text-right shrink-0">
                <ApplicationStatusBadge status={app.status} />
                <p className="text-xs mt-2" style={{ color: 'var(--text-muted)' }}>
                  Applied {app.createdAt ? new Date(app.createdAt).toLocaleDateString() : 'Recently'}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}