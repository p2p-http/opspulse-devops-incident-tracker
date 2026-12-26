import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Layout({ children }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const name = user?.name || user?.email || 'User';

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white border-b border-gray-200 shadow-sm sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <span className="text-xl font-bold text-purple-600 tracking-tight">OpsPulse</span>
            </div>

            <div className="hidden sm:flex items-center gap-8">
              <Link
                to="/dashboard"
                className={location.pathname === '/dashboard' ? 'text-purple-600 font-medium' : 'text-gray-600 hover:text-purple-600 transition-colors'}
              >
                Dashboard
              </Link>
              <Link
                to="/incidents"
                className={location.pathname === '/incidents' ? 'text-purple-600 font-medium' : 'text-gray-600 hover:text-purple-600 transition-colors'}
              >
                Incidents
              </Link>
              <Link
                to="/incidents/new"
                className={location.pathname.startsWith('/incidents/new') ? 'text-purple-600 font-medium' : 'text-gray-600 hover:text-purple-600 transition-colors'}
              >
                New Incident
              </Link>
            </div>

            <div className="flex items-center gap-3">
              <div className="hidden md:block text-right">
                <p className="text-sm font-medium text-gray-900">{name}</p>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="text-sm text-red-600 font-medium hover:text-red-800 transition-colors"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        {children}
      </main>
    </div>
  );
}