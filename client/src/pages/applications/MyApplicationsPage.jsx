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
      <h1 className="text-2xl font-bold text-gray-900 mb-6">My Applications</h1>

      {applications.length === 0 ? (
        <div className="text-center py-20 text-gray-500">
          <p className="text-lg mb-3">You haven't applied to any jobs yet.</p>
          <Link to="/jobs" className="text-blue-600 underline text-sm">Browse Jobs</Link>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {applications.map(app => (
            <div key={app._id} className="bg-white rounded-xl shadow p-5 flex justify-between items-start gap-4">
              <div className="flex-1">
                <h2 className="font-semibold text-gray-900 text-lg">
                  <Link to={`/jobs/${app.job?._id}`} className="hover:text-blue-600 transition">
                    {app.job?.title || 'Job'}
                  </Link>
                </h2>
                <p className="text-gray-500 text-sm mt-0.5">{app.job?.company}</p>
                <p className="text-gray-400 text-xs mt-1">
                  {app.job?.location} · {app.job?.type}
                </p>
                {app.coverLetter && (
                  <p className="text-green-600 text-xs mt-2">✓ Cover letter submitted</p>
                )}
              </div>
              <div className="text-right shrink-0">
                <ApplicationStatusBadge status={app.status} />
                <p className="text-gray-400 text-xs mt-2">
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