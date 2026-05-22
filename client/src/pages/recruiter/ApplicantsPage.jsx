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

  useEffect(() => { fetchApplicants(); }, [jobId]);

  const fetchApplicants = async () => {
    try {
      setLoading(true);
      const res = await api.get(`/jobs/${jobId}/applicants`);
      const data = res.data;
      setApplicants(data.applications || []);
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
      await api.patch(`/applications/${applicationId}/status`, { status: newStatus });
      setApplicants((prev) =>
        prev.map((a) => a._id === applicationId ? { ...a, status: newStatus } : a)
      );
    } catch {
      alert('Failed to update status.');
    } finally {
      setUpdatingId(null);
    }
  };

  if (loading) return (
    <div className="flex items-center justify-center min-h-[300px]">
      <div className="w-8 h-8 border-4 border-gray-200 border-t-blue-600 rounded-full animate-spin" />
    </div>
  );

  if (error) return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <div className="bg-red-100 text-red-700 px-4 py-3 rounded-xl">{error}</div>
    </div>
  );

  return (
    <div className="max-w-5xl mx-auto px-4 py-10">

      {/* Header */}
      <div className="flex items-center gap-4 mb-8 pb-5 border-b border-gray-200">
        <button
          onClick={() => navigate('/recruiter/dashboard')}
          className="text-gray-400 hover:text-gray-700 transition text-sm flex items-center gap-1"
        >
          ← Back
        </button>
        <div>
          <h1 className="text-3xl font-bold text-gray-800">
            Applicants {jobTitle ? `— ${jobTitle}` : ''}
          </h1>
          <p className="text-gray-400 text-sm mt-1">{applicants.length} applicant{applicants.length !== 1 ? 's' : ''}</p>
        </div>
      </div>

      {/* Empty State */}
      {applicants.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-2xl border border-gray-200 shadow-sm">
          <div className="w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-4" style={{backgroundColor: '#F2E8EA'}}>
            <svg className="w-7 h-7" viewBox="0 0 24 24" fill="none" stroke="#560E1B" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" />
            </svg>
          </div>
          <p className="text-gray-500 text-lg">No applicants yet for this job</p>
          <p className="text-gray-400 text-sm mt-2">Check back later!</p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
          <table className="w-full text-sm text-left">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-4">#</th>
                <th className="px-6 py-4">Name</th>
                <th className="px-6 py-4">Email</th>
                <th className="px-6 py-4">Skills</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Update Status</th>
              </tr>
            </thead>
            <tbody>
              {applicants.map((applicant, index) => {
                const appId = applicant._id;
                return (
                  <tr key={appId} className="border-b border-gray-100 last:border-0 hover:bg-gray-50 transition">
                    <td className="px-6 py-4 text-gray-400">{index + 1}</td>
                    <td className="px-6 py-4 font-medium text-gray-800">{applicant.user?.name}</td>
                    <td className="px-6 py-4 text-gray-500">{applicant.user?.email}</td>
                    <td className="px-6 py-4">
                      <div className="flex flex-wrap gap-1">
                        {applicant.user?.skills?.length > 0
                          ? applicant.user.skills.map((s, i) => (
                              <span key={i} className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full">
                                {s}
                              </span>
                            ))
                          : <span className="text-gray-400">—</span>
                        }
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${
                        applicant.status === 'shortlisted' ? 'bg-green-100 text-green-700'
                        : applicant.status === 'rejected' ? 'bg-red-100 text-red-600'
                        : 'bg-yellow-100 text-yellow-700'
                      }`}>
                        {applicant.status}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <select
                        value={applicant.status}
                        disabled={updatingId === appId}
                        onChange={(e) => handleStatusChange(appId, e.target.value)}
                        className="border border-gray-200 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
                      >
                        {STATUSES.map((s) => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                      {updatingId === appId && (
                        <span className="text-xs text-gray-400 ml-2">Saving...</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}