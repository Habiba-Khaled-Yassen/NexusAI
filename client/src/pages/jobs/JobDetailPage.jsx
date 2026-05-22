import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../services/api';
import Spinner from '../../components/Spinner';
import ApplicationStatusBadge from '../../components/ApplicationStatusBadge';
import SaveJobButton from '../../components/SaveJobButton';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

const categoryColors = {
  Frontend:           'bg-green-100 text-green-700',
  Backend:            'bg-blue-100 text-blue-700',
  'AI/ML':            'bg-purple-100 text-purple-700',
  DevOps:             'bg-teal-100 text-teal-700',
  'Data Engineering': 'bg-orange-100 text-orange-700',
  Other:              'bg-gray-100 text-gray-600',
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
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    const fetchJob = async () => {
      try {
        const res = await api.get(`/jobs/${id}`);
        setJob(res.data.job);
      } catch {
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
        const existing = res.data.applications.find((app) => app.job?._id === id);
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

  const handleGenerateCoverLetter = async () => {
    setGenerating(true);
    try {
      const { data } = await api.post(`/jobs/${id}/cover-letter`);
      setCoverLetter(data.coverLetter);
    } catch {
      toast.error('Could not generate cover letter. Please try again.');
    } finally {
      setGenerating(false);
    }
  };

  if (loading) return <Spinner size="lg" className="mt-20" />;
  if (error) return <p className="text-center text-red-500 mt-20">{error}</p>;

  const color = categoryColors[job.category] || categoryColors.Other;

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">

      <button
        onClick={() => navigate(-1)}
        className="text-sm font-medium hover:underline mb-6 block"
        style={{ color: '#560E1B' }}
      >
        ← Back
      </button>

      <div
        className="rounded-2xl p-8"
        style={{
          backgroundColor: '#FFFFFF',
          border: '1px solid #EDE0CF',
          boxShadow: '0 4px 20px rgba(86,14,27,0.08)',
        }}
      >
        {/* Header */}
        <div className="flex justify-between items-start mb-5">
          <div>
            <h1
              className="text-2xl font-bold leading-snug"
              style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", color: '#3A0912' }}
            >
              {job.title}
            </h1>
            <p className="text-sm mt-1" style={{ color: '#8A7060' }}>
              {job.company} — {job.location}
            </p>
          </div>
          <SaveJobButton job={job} />
        </div>

        {/* Badges */}
        <div className="flex gap-2 flex-wrap mb-7">
          <span className={`text-xs font-medium px-3 py-1 rounded-full ${color}`}>
            {job.category || 'Other'}
          </span>
          <span
            className="text-xs font-medium px-3 py-1 rounded-full"
            style={{ backgroundColor: '#F2E8EA', color: '#560E1B' }}
          >
            {job.type}
          </span>
          {job.salary && (
            <span
              className="text-xs font-medium px-3 py-1 rounded-full"
              style={{ backgroundColor: '#EDE0CF', color: '#3A0912' }}
            >
              ${job.salary}/mo
            </span>
          )}
        </div>

        {/* Divider */}
        <hr style={{ borderColor: '#EDE0CF', marginBottom: '24px' }} />

        {/* Description */}
        <h2
          className="font-semibold text-sm uppercase tracking-wide mb-2"
          style={{ color: '#560E1B' }}
        >
          Description
        </h2>
        <p className="text-sm leading-relaxed mb-7" style={{ color: '#4A3428' }}>
          {job.description}
        </p>

        {/* Requirements */}
        <h2
          className="font-semibold text-sm uppercase tracking-wide mb-2"
          style={{ color: '#560E1B' }}
        >
          Requirements
        </h2>
        <ul className="list-disc list-inside text-sm mb-7 space-y-1" style={{ color: '#4A3428' }}>
          {job.requirements.map((req, i) => <li key={i}>{req}</li>)}
        </ul>

        {/* Apply Section */}
        {user?.role === 'jobSeeker' && (
          <div className="mt-6 pt-6" style={{ borderTop: '1px solid #EDE0CF' }}>
            {appStatus ? (
              <div className="flex items-center gap-2">
                <span className="text-sm" style={{ color: '#6B5244' }}>Your application:</span>
                <ApplicationStatusBadge status={appStatus} />
              </div>
            ) : (
              <button
                onClick={() => setShowModal(true)}
                className="px-7 py-2.5 rounded-xl text-sm font-medium transition-opacity hover:opacity-90"
                style={{ backgroundColor: '#560E1B', color: '#EDE0CF' }}
              >
                Apply Now
              </button>
            )}
            {applySuccess && (
              <p className="text-sm mt-2" style={{ color: '#1A6B3A' }}>
                Application submitted!
              </p>
            )}

            {/* ── Bonus: AI Cover Letter ── */}
            <div className="mt-6">
              <button
                onClick={handleGenerateCoverLetter}
                disabled={generating}
                className="w-full border-2 border-blue-600 text-blue-600 hover:bg-blue-50 font-semibold rounded-lg py-2.5 text-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {generating ? 'Generating...' : 'Generate Cover Letter Suggestion'}
              </button>

              {coverLetter && (
                <div className="mt-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    AI-generated draft — edit before using
                  </label>
                  <textarea
                    value={coverLetter}
                    onChange={(e) => setCoverLetter(e.target.value)}
                    rows={10}
                    className="w-full border border-gray-200 rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-y"
                  />
                </div>
              )}
            </div>

          </div>
        )}
      </div>

      {/* Apply Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
          <div
            className="rounded-2xl p-7 w-full max-w-md"
            style={{
              backgroundColor: '#FAF5EE',
              border: '1px solid #EDE0CF',
              boxShadow: '0 8px 32px rgba(86,14,27,0.18)',
            }}
          >
            <h2
              className="text-lg font-semibold mb-5"
              style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", color: '#3A0912' }}
            >
              Apply to {job.title}
            </h2>
            <textarea
              rows={4}
              placeholder="Cover letter (optional)..."
              value={coverLetter}
              onChange={(e) => setCoverLetter(e.target.value)}
              className="w-full text-sm mb-4"
              style={{
                border: '1px solid #D0BBA0',
                borderRadius: '10px',
                padding: '10px 12px',
                backgroundColor: '#FFFFFF',
                color: '#1A0E0A',
                outline: 'none',
                resize: 'vertical',
              }}
            />
            {applyError && <p className="text-red-500 text-sm mb-3">{applyError}</p>}
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setShowModal(false)}
                className="text-sm hover:underline"
                style={{ color: '#8A7060' }}
              >
                Cancel
              </button>
              <button
                onClick={handleApply}
                disabled={applying}
                className="px-5 py-2 rounded-xl text-sm font-medium transition-opacity hover:opacity-90 disabled:opacity-60"
                style={{ backgroundColor: '#560E1B', color: '#EDE0CF' }}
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