import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    toast.success('Logged out.');
    navigate('/login');
  };

  return (
    <nav className="bg-white border-b shadow-sm sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
        <Link to="/" className="text-xl font-bold text-blue-600">GIU Nexus</Link>
        <div className="flex items-center gap-4 text-sm">
          <Link to="/jobs" className="text-gray-600 hover:text-blue-600">Jobs</Link>
          {!isAuthenticated && (
            <>
              <Link to="/login" className="text-gray-600 hover:text-blue-600">Login</Link>
              <Link to="/register" className="bg-blue-600 text-white px-4 py-1.5 rounded-lg hover:bg-blue-700">
                Register
              </Link>
            </>
          )}
          {isAuthenticated && user?.role === 'jobSeeker' && (
            <>
              <Link to="/profile" className="text-gray-600 hover:text-blue-600">Profile</Link>
              <Link to="/applications/my" className="text-gray-600 hover:text-blue-600">My Applications</Link>
              <Link to="/jobs/saved" className="text-gray-600 hover:text-blue-600">Saved</Link>
            </>
          )}
          {isAuthenticated && user?.role === 'recruiter' && (
            <>
              <Link to="/recruiter/dashboard" className="text-gray-600 hover:text-blue-600">Dashboard</Link>
              <Link to="/recruiter/jobs/create" className="text-gray-600 hover:text-blue-600">Post Job</Link>
            </>
          )}
          {isAuthenticated && user?.role === 'admin' && (
            <>
              <Link to="/admin/dashboard" className="text-gray-600 hover:text-blue-600">Dashboard</Link>
              <Link to="/admin/recruiters" className="text-gray-600 hover:text-blue-600">Recruiters</Link>
              <Link to="/admin/jobs" className="text-gray-600 hover:text-blue-600">Manage Jobs</Link>
              <Link to="/admin/users" className="text-gray-600 hover:text-blue-600">Users</Link>
            </>
          )}
          {isAuthenticated && (
            <button
              onClick={handleLogout}
              className="text-red-500 hover:text-red-700 font-medium"
            >
              Logout
            </button>
          )}
        </div>
      </div>
    </nav>
  );
}