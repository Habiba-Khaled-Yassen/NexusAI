import { Link } from 'react-router-dom';
import SaveJobButton from './SaveJobButton';
import { useAuth } from '../context/AuthContext';

const categoryColors = {
  Frontend:           'bg-green-100 text-green-700',
  Backend:            'bg-blue-100 text-blue-700',
  'AI/ML':            'bg-purple-100 text-purple-700',
  DevOps:             'bg-teal-100 text-teal-700',
  'Data Engineering': 'bg-orange-100 text-orange-700',
  Other:              'bg-gray-100 text-gray-600',
};

export default function JobCard({ job }) {
  const { user } = useAuth();
  const color = categoryColors[job.category] || categoryColors.Other;

  return (
    <div
      className="rounded-2xl p-5 flex flex-col gap-3 transition-shadow hover:shadow-md"
      style={{
        backgroundColor: '#FFFFFF',
        border: '1px solid #EDE0CF',
        boxShadow: '0 2px 12px rgba(86,14,27,0.07)',
      }}
    >
      <div className="flex justify-between items-start">
        <div>
          <h2
            className="text-lg font-semibold leading-snug"
            style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", color: '#3A0912' }}
          >
            {job.title}
          </h2>
          <p className="text-sm mt-0.5" style={{ color: '#8A7060' }}>
            {job.company} — {job.location}
          </p>
        </div>
        {user?.role === 'jobSeeker' && <SaveJobButton job={job} />}
      </div>

      <div className="flex gap-2 flex-wrap">
        <span className={`text-xs font-medium px-2 py-1 rounded-full ${color}`}>
          {job.category || 'Other'}
        </span>
        <span
          className="text-xs font-medium px-2 py-1 rounded-full"
          style={{ backgroundColor: '#F2E8EA', color: '#560E1B' }}
        >
          {job.type}
        </span>
        {job.status === 'closed' && (
          <span className="text-xs font-medium px-2 py-1 rounded-full bg-red-100 text-red-600">
            Closed
          </span>
        )}
      </div>

      {job.score !== undefined && (
        <p className="text-xs font-medium" style={{ color: '#7A1828' }}>
          Match: {Math.round(job.score * 100)}%
        </p>
      )}

      <Link
        to={`/jobs/${job._id}`}
        className="mt-auto text-sm font-medium hover:underline"
        style={{ color: '#560E1B' }}
      >
        View Details →
      </Link>
    </div>
  );
}