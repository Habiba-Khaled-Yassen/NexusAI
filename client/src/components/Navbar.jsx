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

  const linkStyle = { color: '#EDE0CF' };
  const linkHoverClass = 'transition-colors hover:text-white';

  return (
    <nav className="bg-white border-b shadow-sm sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
        <Link
          to="/"
          className="text-xl font-bold"
          style={{ color: '#D0BBA0', fontFamily: 'Cormorant Garamond, serif' }}
        >
          GIU Nexus
        </Link>

        <div className="flex items-center gap-4 text-sm">
          <Link to="/jobs" className={linkHoverClass} style={linkStyle}>Jobs</Link>

          {!isAuthenticated && (
            <>
              <Link to="/login" className={linkHoverClass} style={linkStyle}>Login</Link>
              <Link
                to="/register"
                className="px-4 py-1.5 rounded-lg font-medium transition-opacity hover:opacity-90"
                style={{ backgroundColor: '#3A0912', color: '#D0BBA0' }}
              >
                Register
              </Link>
            </>
          )}

          {isAuthenticated && user?.role === 'jobSeeker' && (
            <>
              <Link to="/profile" className={linkHoverClass} style={linkStyle}>Profile</Link>
              <Link to="/applications/my" className={linkHoverClass} style={linkStyle}>My Applications</Link>
              <Link to="/jobs/saved" className={linkHoverClass} style={linkStyle}>Saved</Link>
            </>
          )}

          {isAuthenticated && user?.role === 'recruiter' && (
            <>
              <Link to="/recruiter/dashboard" className={linkHoverClass} style={linkStyle}>Dashboard</Link>
              <Link to="/recruiter/jobs/create" className={linkHoverClass} style={linkStyle}>Post Job</Link>
            </>
          )}

          {isAuthenticated && user?.role === 'admin' && (
            <>
              <Link to="/admin/dashboard" className={linkHoverClass} style={linkStyle}>Dashboard</Link>
              <Link to="/admin/recruiters" className={linkHoverClass} style={linkStyle}>Recruiters</Link>
              <Link to="/admin/jobs" className={linkHoverClass} style={linkStyle}>Manage Jobs</Link>
              <Link to="/admin/users" className={linkHoverClass} style={linkStyle}>Users</Link>
            </>
          )}

          {isAuthenticated && (
            <button
              onClick={handleLogout}
              className="font-medium transition-colors hover:text-white"
              style={{ color: '#F2A0A8' }}
            >
              Logout
            </button>
          )}
        </div>
      </div>
    </nav>
  );
}
