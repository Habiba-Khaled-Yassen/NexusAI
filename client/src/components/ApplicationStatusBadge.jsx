const statusStyles = {
  pending: 'bg-yellow-100 text-yellow-700',
  shortlisted: 'bg-green-100 text-green-700',
  rejected: 'bg-red-100 text-red-700',
};

export default function ApplicationStatusBadge({ status }) {
  const style = statusStyles[status] || 'bg-gray-100 text-gray-700';
  return (
    <span className={`text-xs font-medium px-2 py-1 rounded-full ${style}`}>
      {status}
    </span>
  );
}