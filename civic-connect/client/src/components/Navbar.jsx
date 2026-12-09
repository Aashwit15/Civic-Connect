import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { Search, Bell, Settings, Moon } from 'lucide-react';

export default function Navbar({ searchFilter, setSearchFilter, title }) {
  const { user } = useContext(AuthContext);

  return (
    <header className="top-header">
      <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
        <div className="search-box">
          <Search size={18} color="#94a3b8" />
          <input
            type="text"
            placeholder="Search issues, location..."
            value={searchFilter || ''}
            onChange={(e) => setSearchFilter && setSearchFilter(e.target.value)}
          />
        </div>
      </div>

      <div className="header-actions">
        <Moon size={18} style={{ cursor: 'pointer', color: '#64748b' }} />
        <div style={{ position: 'relative' }}>
          <Bell size={18} style={{ cursor: 'pointer', color: '#64748b' }} />
          <span style={{ position: 'absolute', top: '-4px', right: '-4px', width: '8px', height: '8px', background: '#ef4444', borderRadius: '50%' }}></span>
        </div>
        <Settings size={18} style={{ cursor: 'pointer', color: '#64748b' }} />
        <div className="user-profile">
          <div className="avatar" style={{ background: user?.role === 'admin' ? '#0b3c86' : '#0d9488' }}>
            {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
          </div>
          <div>
            <div style={{ fontSize: '0.9rem', fontWeight: 600 }}>{user?.name || 'Divya Prasad'}</div>
            <div style={{ fontSize: '0.75rem', color: '#64748b', textTransform: 'capitalize' }}>
              {user?.role === 'admin' ? 'Admin' : user?.role} {user?.department ? `(${user.department})` : ''}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
