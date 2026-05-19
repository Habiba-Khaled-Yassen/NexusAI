import { Link } from 'react-router-dom';
import SaveJobButton from './SaveJobButton';

const categoryColors = {
  Frontend: 'bg-green-100 text-green-700',
  Backend: 'bg-blue-100 text-blue-700',
  'AI/ML': 'bg-purple-100 text-purple-700',
  DevOps: 'bg-teal-100 text-teal-700',
  'Data Engineering': 'bg-orange-100 text-orange-700',
  Other: 'bg-gray-100 text-gray-700',
};

export default function JobCard({ job }) {
  const color = categoryColors[job.category] || categoryColors.Other;

  return (
    <div className="bg-white rounded-xl shadow p-5 flex flex-col gap-3 hover:shadow-md transition">
      <div className="flex justify-between items-start">
        <div>
          <h2 className="text-lg font-semibold text-gray-800">{job.title}</h2>
          <p className="text-sm text-gray-500">{job.company} — {job.location}</p>
        </div>
        <SaveJobButton job={job} />
      </div>

      <div className="flex gap-2 flex-wrap">
        <span className={`text-xs font-medium px-2 py-1 rounded-full ${color}`}>
          {job.category || 'Other'}
        </span>
        <span className="text-xs font-medium px-2 py-1 rounded-full bg-gray-100 text-gray-600">
          {job.type}
        </span>
        {job.status === 'closed' && (
          <span className="text-xs font-medium px-2 py-1 rounded-full bg-red-100 text-red-600">
            Closed
          </span>
        )}
      </div>

      {job.score !== undefined && (
        <p className="text-xs text-indigo-600 font-medium">
          Match: {Math.round(job.score * 100)}%
        </p>
      )}

      <Link
        to={`/jobs/${job._id}`}
        className="mt-auto text-sm text-blue-600 hover:underline font-medium"
      >
        View Details →
      </Link>
    </div>
  );
}