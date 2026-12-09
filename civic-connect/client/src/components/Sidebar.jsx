import { useContext } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import {
  LayoutDashboard,
  FileText,
  Users,
  BarChart3,
  User,
  LogOut,
  MapPin,
  ShieldCheck,
  PlusCircle,
  HardHat,
  Radio,
  FileSpreadsheet,
  PhoneCall,
  Settings
} from 'lucide-react';

export default function Sidebar({ onOpenNewReport, activeTab, setActiveTab }) {
  const { user, logout } = useContext(AuthContext);
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logout();
    } catch {
      // The local session is cleared by AuthContext even if the request fails.
    } finally {
      navigate('/login');
    }
  };

  const isAdmin = user?.role === 'admin';

  return (
    <aside className={`sidebar ${isAdmin ? 'admin-sidebar' : ''}`}>
      <div className="sidebar-header">
        <div className="sidebar-logo">
          {isAdmin ? (
            <>
              <ShieldCheck size={28} color="#ffffff" />
              <span>GIS</span>
            </>
          ) : (
            <>
              <MapPin size={28} color="#0d9488" />
              <span>CivicFix</span>
            </>
          )}
        </div>
      </div>

      <nav className="sidebar-nav">
        {user?.role === 'citizen' && (
          <>
            {onOpenNewReport && (
              <div style={{ padding: '0 1rem 1rem 1rem' }}>
                <button
                  type="button"
                  onClick={onOpenNewReport}
                  className="btn-primary"
                  style={{ width: '100%', justifyContent: 'center', background: '#0d9488', padding: '12px' }}
                >
                  <PlusCircle size={18} />
                  <span>Report an Issue</span>
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={() => setActiveTab && setActiveTab('dashboard')}
              className={`nav-item ${activeTab === 'dashboard' ? 'active' : ''}`}
            >
              <LayoutDashboard size={20} />
              <span>Dashboard</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab && setActiveTab('reports')}
              className={`nav-item ${activeTab === 'reports' ? 'active' : ''}`}
            >
              <FileText size={20} />
              <span>My Reports</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab && setActiveTab('contractors')}
              className={`nav-item ${activeTab === 'contractors' ? 'active' : ''}`}
            >
              <HardHat size={20} />
              <span>Contractors</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab && setActiveTab('analytics')}
              className={`nav-item ${activeTab === 'analytics' ? 'active' : ''}`}
            >
              <BarChart3 size={20} />
              <span>Analytics</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab && setActiveTab('profile')}
              className={`nav-item ${activeTab === 'profile' ? 'active' : ''}`}
            >
              <User size={20} />
              <span>Profile</span>
            </button>
          </>
        )}

        {user?.role === 'officer' && (
          <>
            <Link to="/officer" className={`nav-item ${location.pathname === '/officer' ? 'active' : ''}`}>
              <LayoutDashboard size={20} />
              <span>Staff Dashboard</span>
            </Link>
          </>
        )}

        {user?.role === 'admin' && (
          <>
            <button
              type="button"
              onClick={() => setActiveTab && setActiveTab('dashboard')}
              className={`nav-item ${activeTab === 'dashboard' ? 'active' : ''}`}
            >
              <LayoutDashboard size={20} />
              <span>Dashboard</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab && setActiveTab('live')}
              className={`nav-item ${activeTab === 'live' ? 'active' : ''}`}
            >
              <Radio size={20} />
              <span>Live Monitoring</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab && setActiveTab('complaints')}
              className={`nav-item ${activeTab === 'complaints' ? 'active' : ''}`}
            >
              <FileText size={20} />
              <span>Complaints</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab && setActiveTab('reports')}
              className={`nav-item ${activeTab === 'reports' ? 'active' : ''}`}
            >
              <BarChart3 size={20} />
              <span>Reports</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab && setActiveTab('abs')}
              className={`nav-item ${activeTab === 'abs' ? 'active' : ''}`}
            >
              <FileSpreadsheet size={20} />
              <span>ABS Reports</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab && setActiveTab('calls')}
              className={`nav-item ${activeTab === 'calls' ? 'active' : ''}`}
            >
              <PhoneCall size={20} />
              <span>Call Recordings</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab && setActiveTab('users')}
              className={`nav-item ${activeTab === 'users' ? 'active' : ''}`}
            >
              <Users size={20} />
              <span>User Management</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab && setActiveTab('settings')}
              className={`nav-item ${activeTab === 'settings' ? 'active' : ''}`}
            >
              <Settings size={20} />
              <span>Settings</span>
            </button>
          </>
        )}
      </nav>

      <div style={{ padding: '1rem', borderTop: '1px solid rgba(226, 232, 240, 0.15)' }}>
        <button type="button" onClick={handleLogout} className="nav-item" style={{ width: '100%', color: isAdmin ? '#f87171' : '#ef4444' }}>
          <LogOut size={20} />
          <span>Log Out</span>
        </button>
      </div>
    </aside>
  );
}
