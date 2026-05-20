import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../services/api';
import Spinner from '../../components/Spinner';
import ApplicationStatusBadge from '../../components/ApplicationStatusBadge';
import SaveJobButton from '../../components/SaveJobButton';
import { useAuth } from '../../context/AuthContext';

const categoryColors = {
  Frontend: 'bg-green-100 text-green-700',
  Backend: 'bg-blue-100 text-blue-700',
  'AI/ML': 'bg-purple-100 text-purple-700',
  DevOps: 'bg-teal-100 text-teal-700',
  'Data Engineering': 'bg-orange-100 text-orange-700',
  Other: 'bg-gray-100 text-gray-700',
};

export default function JobDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [applying, setApplying] = useState(false);
  const [coverLetter, setCoverLetter] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [appStatus, setAppStatus] = useState(null);
  const [applyError, setApplyError] = useState('');
  const [applySuccess, setApplySuccess] = useState(false);

  useEffect(() => {
    const fetchJob = async () => {
      try {
        const res = await api.get(`/jobs/${id}`);
        setJob(res.data.job);
      } catch (err) {
        setError('Job not found.');
      } finally {
        setLoading(false);
      }
    };
    fetchJob();
  }, [id]);

  useEffect(() => {
    const checkApplication = async () => {
      if (!user || user.role !== 'jobSeeker') return;
      try {
        const res = await api.get('/applications/my');
        const existing = res.data.applications.find(
          (app) => app.job?._id === id
        );
        if (existing) setAppStatus(existing.status);
      } catch {}
    };
    checkApplication();
  }, [id, user]);

  const handleApply = async () => {
    setApplying(true);
    setApplyError('');
    try {
      await api.post(`/jobs/${id}/apply`, { coverLetter });
      setApplySuccess(true);
      setAppStatus('pending');
      setShowModal(false);
    } catch (err) {
      setApplyError(err.response?.data?.message || 'Failed to apply.');
    } finally {
      setApplying(false);
    }
  };

  if (loading) return <Spinner size="lg" className="mt-20" />;
  if (error) return <p className="text-center text-red-500 mt-20">{error}</p>;

  const color = categoryColors[job.category] || categoryColors.Other;

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <button onClick={() => navigate(-1)} className="text-sm text-blue-600 hover:underline mb-6 block">
        ← Back
      </button>

      <div className="bg-white rounded-xl shadow p-8">
        <div className="flex justify-between items-start mb-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">{job.title}</h1>
            <p className="text-gray-500">{job.company} — {job.location}</p>
          </div>
          <SaveJobButton job={job} />
        </div>

        <div className="flex gap-2 flex-wrap mb-6">
          <span className={`text-xs font-medium px-2 py-1 rounded-full ${color}`}>
            {job.category || 'Other'}
          </span>
          <span className="text-xs font-medium px-2 py-1 rounded-full bg-gray-100 text-gray-600">
            {job.type}
          </span>
          {job.salary && (
            <span className="text-xs font-medium px-2 py-1 rounded-full bg-gray-100 text-gray-600">
              ${job.salary}/mo
            </span>
          )}
        </div>

        <h2 className="font-semibold text-gray-700 mb-2">Description</h2>
        <p className="text-gray-600 mb-6">{job.description}</p>

        <h2 className="font-semibold text-gray-700 mb-2">Requirements</h2>
        <ul className="list-disc list-inside text-gray-600 mb-6">
          {job.requirements.map((req, i) => <li key={i}>{req}</li>)}
        </ul>

        {/* Apply Section */}
        {user?.role === 'jobSeeker' && (
          <div className="mt-6">
            {appStatus ? (
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-600">Your application:</span>
                <ApplicationStatusBadge status={appStatus} />
              </div>
            ) : (
              <button
                onClick={() => setShowModal(true)}
                className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition"
              >
                Apply Now
              </button>
            )}
            {applySuccess && <p className="text-green-600 mt-2 text-sm">Application submitted!</p>}
          </div>
        )}
      </div>

      {/* Apply Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md shadow-lg">
            <h2 className="text-lg font-semibold mb-4">Apply to {job.title}</h2>
            <textarea
              rows={4}
              placeholder="Cover letter (optional)..."
              value={coverLetter}
              onChange={(e) => setCoverLetter(e.target.value)}
              className="w-full border rounded-lg px-3 py-2 text-sm mb-4"
            />
            {applyError && <p className="text-red-500 text-sm mb-3">{applyError}</p>}
            <div className="flex gap-3 justify-end">
              <button onClick={() => setShowModal(false)} className="text-sm text-gray-500 hover:underline">
                Cancel
              </button>
              <button
                onClick={handleApply}
                disabled={applying}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-blue-700 transition"
              >
                {applying ? 'Submitting...' : 'Submit'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}