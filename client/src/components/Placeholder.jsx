// Temporary placeholder — teammates will replace their own pages
export default function Placeholder({ pageName }) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-center p-8">
        <div className="text-4xl mb-3">🚧</div>
        <h2 className="text-xl font-semibold text-gray-700">{pageName}</h2>
        <p className="text-gray-400 text-sm mt-1">Under construction by another team member</p>
      </div>
    </div>
  );
}