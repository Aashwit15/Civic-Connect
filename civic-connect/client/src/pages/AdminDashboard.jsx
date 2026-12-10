import { useState, useEffect, useMemo, useCallback } from 'react';
import API from '../api/axios';
import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';
import MapModal from '../components/MapModal';
import AdminComplaintMap from '../components/AdminComplaintMap';
import RequestNotice from '../components/RequestNotice';
import StatusBadge from '../components/StatusBadge';
import WeatherWidget from '../components/WeatherWidget';
import {
  Clock,
  RefreshCw,
  CheckCircle,
  Star,
  UserPlus,
  Trash2,
  Search,
  MapPin,
  AlertTriangle,
  Radio,
  ClipboardList,
  Layers,
} from 'lucide-react';

export default function AdminDashboard() {
  const [complaints, setComplaints] = useState([]);
  const [loadingDashboard, setLoadingDashboard] = useState(true);
  const [dashboardError, setDashboardError] = useState('');
  const [officers, setOfficers] = useState([]);
  const [users, setUsers] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [selectedOfficer, setSelectedOfficer] = useState({});
  const [activeTab, setActiveTab] = useState('dashboard');
  const [mapModal, setMapModal] = useState(null);

  // Search & Filter State (Stage 02: useState + useMemo)
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [onlyUnassigned, setOnlyUnassigned] = useState(false);

  // New Officer State
  const [showUserModal, setShowUserModal] = useState(false);
  const [newUserData, setNewUserData] = useState({
    name: '',
    email: '',
    password: '',
    department: 'Roads & Infrastructure',
    phone: '',
  });

  const fetchAdminData = useCallback(async () => {
    setLoadingDashboard(true);
    setDashboardError('');
    try {
      const [compRes, offRes, anaRes] = await Promise.all([
        API.get('/admin/complaints'),
        API.get('/admin/officers'),
        API.get('/admin/analytics'),
      ]);
      setComplaints(compRes.data);
      setOfficers(offRes.data);
      setAnalytics(anaRes.data);
    } catch (err) {
      setDashboardError(err.response?.data?.message || 'Could not load administrative data. Please try again.');
    } finally {
      setLoadingDashboard(false);
    }
  }, []);

  const fetchUsers = useCallback(async () => {
    try {
      const res = await API.get('/users');
      setUsers(res.data);
    } catch (err) {
      console.error(err);
    }
  }, []);

  useEffect(() => {
    fetchAdminData();
    fetchUsers();
  }, [fetchAdminData, fetchUsers]);

  const unassignedCount = useMemo(
    () => complaints.filter((c) => !c.assignedOfficer && c.status !== 'Resolved' && c.status !== 'Rejected').length,
    [complaints]
  );

  const filteredComplaints = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return complaints.filter((c) => {
      const matchesStatus = statusFilter === 'All' || c.status === statusFilter;
      if (!matchesStatus) return false;
      if (onlyUnassigned && c.assignedOfficer) return false;
      if (!q) return true;
      return (
        c.title?.toLowerCase().includes(q) ||
        c.citizen?.name?.toLowerCase().includes(q) ||
        c.category?.toLowerCase().includes(q) ||
        c.location?.address?.toLowerCase().includes(q) ||
        c.assignedOfficer?.name?.toLowerCase().includes(q)
      );
    });
  }, [complaints, searchQuery, statusFilter, onlyUnassigned]);

  const handleAssign = async (complaintId) => {
    const officerId =
      selectedOfficer[complaintId] ??
      complaints.find((item) => item._id === complaintId)?.assignedOfficer?._id;
    if (!officerId) {
      alert('Please select an officer first.');
      return;
    }
    try {
      await API.put(`/admin/assign/${complaintId}`, { officerId });
      alert('Officer assigned successfully!');
      fetchAdminData();
    } catch (err) {
      alert(err.response?.data?.message || 'Assignment failed');
    }
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    try {
      await API.post('/users', newUserData);
      alert('Officer account created successfully!');
      setShowUserModal(false);
      setNewUserData({
        name: '',
        email: '',
        password: '',
        department: 'Roads & Infrastructure',
        phone: '',
      });
      fetchUsers();
      fetchAdminData();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to create user');
    }
  };

  const handleToggleUser = async (targetUser) => {
    try {
      await API.put(`/users/${targetUser._id}`, { isActive: !targetUser.isActive });
      fetchUsers();
      fetchAdminData();
    } catch (err) {
      alert(err.response?.data?.message || 'Could not update account status');
    }
  };

  const handleDeleteUser = async (id) => {
    if (window.confirm('Delete user account?')) {
      try {
        await API.delete(`/users/${id}`);
        fetchUsers();
      } catch (err) {
        alert(err.response?.data?.message || 'Delete failed');
      }
    }
  };

  return (
    <div className="app-container">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />

      <div className="main-content">
        <Navbar
          title="GIS Administrative Portal"
          searchFilter={searchQuery}
          setSearchFilter={(val) => {
            setSearchQuery(val);
            if (activeTab !== 'complaints') setActiveTab('complaints');
          }}
        />

        <div className="dashboard-page">
          <RequestNotice loading={loadingDashboard} error={dashboardError} onRetry={fetchAdminData} />
          <div className="page-title-row">
            <div>
              <h1 className="page-title">
                {activeTab === 'dashboard' && 'GIS Overview & Analytics'}
                {activeTab === 'live' && 'Live GIS Monitoring'}
                {activeTab === 'complaints' && 'Complaints Management & Assignment'}
                {activeTab === 'reports' && 'System Analytics Reports'}
                {activeTab === 'abs' && 'ABS System Metrics'}
                {activeTab === 'calls' && 'Citizen Helpline Recordings'}
                {activeTab === 'users' && 'User Account Management'}
                {activeTab === 'settings' && 'System Settings'}
              </h1>
              <p className="page-subtitle">Patiala Municipal Corporation Division · Command & Dispatch</p>
            </div>
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              {activeTab !== 'live' && (
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setActiveTab('live')}
                  style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
                >
                  <Radio size={16} color="#0d9488" /> Live GIS Map
                </button>
              )}
              <button
                type="button"
                className="btn-primary"
                onClick={() => setShowUserModal(true)}
                style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
              >
                <UserPlus size={18} /> Add Officer
              </button>
            </div>
          </div>

          {/* Unassigned Dispatch Banner */}
          {unassignedCount > 0 && activeTab === 'dashboard' && (
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '12px',
                padding: '12px 16px',
                marginBottom: '1.25rem',
                background: '#fffbeb',
                border: '1px solid #fde68a',
                borderRadius: '10px',
                color: '#92400e',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.88rem', fontWeight: 600 }}>
                <AlertTriangle size={18} color="#d97706" />
                <span>
                  {unassignedCount} active complaint{unassignedCount > 1 ? 's' : ''} in Patiala awaiting field officer assignment.
                </span>
              </div>
              <button
                type="button"
                className="btn-primary"
                style={{ padding: '6px 14px', fontSize: '0.82rem' }}
                onClick={() => {
                  setOnlyUnassigned(true);
                  setStatusFilter('All');
                  setActiveTab('complaints');
                }}
              >
                Review & Assign Now
              </button>
            </div>
          )}

          {/* TAB 1: DASHBOARD */}
          {activeTab === 'dashboard' && (
            <>
              <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))' }}>
                <div className="stat-card">
                  <div className="stat-header">
                    <span style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#0f172a' }}>
                      <Layers size={16} color="#0d9488" /> Total Complaints
                    </span>
                  </div>
                  <div style={{ fontSize: '0.75rem', color: '#64748b' }}>All time</div>
                  <div className="stat-value">{analytics?.summary?.total ?? 0}</div>
                </div>

                <div className="stat-card">
                  <div className="stat-header">
                    <span style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#16a34a' }}>
                      <Clock size={18} /> Pending
                    </span>
                  </div>
                  <div style={{ fontSize: '0.75rem', color: '#64748b' }}>Awaiting dispatch</div>
                  <div className="stat-value">{analytics?.summary?.pending ?? 0}</div>
                </div>

                <div className="stat-card">
                  <div className="stat-header">
                    <span style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#2563eb' }}>
                      <RefreshCw size={18} /> In Progress
                    </span>
                  </div>
                  <div style={{ fontSize: '0.75rem', color: '#64748b' }}>Active field work</div>
                  <div className="stat-value">{analytics?.summary?.inProgress ?? 0}</div>
                </div>

                <div className="stat-card">
                  <div className="stat-header">
                    <span style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#d97706' }}>
                      <CheckCircle size={18} /> Solved
                    </span>
                  </div>
                  <div style={{ fontSize: '0.75rem', color: '#64748b' }}>Resolved issues</div>
                  <div className="stat-value">{analytics?.summary?.resolved ?? 0}</div>
                </div>

                <div className="stat-card" style={{ alignItems: 'center', textAlign: 'center' }}>
                  <div style={{ fontSize: '0.85rem', color: '#64748b', fontWeight: 600 }}>Service Level</div>
                  <div style={{ fontSize: '1.6rem', fontWeight: 800, color: '#0d9488', margin: '4px 0' }}>
                    {analytics?.summary?.serviceLevel ?? 0}%
                  </div>
                  <div style={{ fontSize: '0.75rem', color: '#64748b' }}>Resolved / all complaints</div>
                </div>

                <div className="stat-card" style={{ alignItems: 'center', textAlign: 'center' }}>
                  <div style={{ fontSize: '0.85rem', color: '#64748b', fontWeight: 600 }}>Feedback Rating</div>
                  <div
                    style={{
                      fontSize: '1.6rem',
                      fontWeight: 800,
                      color: '#0f172a',
                      margin: '4px 0',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px',
                    }}
                  >
                    {analytics?.summary?.feedbackRating ?? 0} <Star size={16} color="#eab308" fill="#eab308" />
                  </div>
                  <div style={{ fontSize: '0.75rem', color: '#64748b' }}>{analytics?.summary?.feedbackCount ?? 0} ratings</div>
                </div>
              </div>

              <div className="content-grid" style={{ marginBottom: '1.5rem' }}>
                <div className="card">
                  <h3 className="card-title">Total Complaints Trend</h3>
                  <div
                    style={{
                      minHeight: '200px',
                      width: '100%',
                      marginTop: '1rem',
                      display: 'flex',
                      alignItems: 'flex-end',
                      gap: '10px',
                      padding: '12px 4px',
                    }}
                  >
                    {(analytics?.monthlyTrend || []).map((item) => {
                      const max = Math.max(1, ...(analytics?.monthlyTrend || []).map((point) => point.count));
                      const label = new Date(item.year, item.month - 1, 1).toLocaleDateString(undefined, { month: 'short' });
                      return (
                        <div key={`${item.year}-${item.month}`} title={`${label}: ${item.count} complaints`} style={{ flex: 1, minWidth: 0, textAlign: 'center' }}>
                          <div style={{ height: `${Math.max(4, (item.count / max) * 140)}px`, background: '#0d9488', borderRadius: '5px 5px 0 0' }} />
                          <small style={{ color: '#64748b' }}>{label}</small>
                          <div style={{ fontSize: '0.75rem', fontWeight: 700 }}>{item.count}</div>
                        </div>
                      );
                    })}
                    {(!analytics?.monthlyTrend || analytics.monthlyTrend.length === 0) && (
                      <p style={{ color: '#64748b' }}>No complaint data recorded yet.</p>
                    )}
                  </div>

                  <div style={{ marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid #f1f5f9' }}>
                    <div style={{ fontSize: '0.82rem', fontWeight: 700, color: '#475569', marginBottom: '8px' }}>
                      Live Field Dispatch Weather · Patiala HQ
                    </div>
                    <WeatherWidget lat={30.3398} lng={76.3869} />
                  </div>
                </div>

                <div className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                  <div>
                    <h3 className="card-title">Complaints in Category</h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '1rem' }}>
                      {(analytics?.categoryBreakdown || []).map((item) => (
                        <div key={item.category}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', fontWeight: 600, marginBottom: '4px' }}>
                            <span>{item.category}</span>
                            <span>
                              {item.count} ({item.percentage}%)
                            </span>
                          </div>
                          <div className="progress-bar-bg">
                            <div className="progress-bar-fill" style={{ width: `${item.percentage}%`, background: '#0b3c86' }} />
                          </div>
                        </div>
                      ))}
                      {(!analytics?.categoryBreakdown || analytics.categoryBreakdown.length === 0) && (
                        <p style={{ color: '#64748b' }}>No category data recorded yet.</p>
                      )}
                    </div>
                  </div>

                  <div style={{ marginTop: '1.5rem', paddingTop: '1rem', borderTop: '1px solid #f1f5f9' }}>
                    <div style={{ fontSize: '0.82rem', fontWeight: 700, color: '#475569', marginBottom: '8px' }}>
                      Dispatch Quick Shortcuts
                    </div>
                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                      <button
                        type="button"
                        className="btn-secondary"
                        onClick={() => setActiveTab('complaints')}
                        style={{ flex: 1, justifyContent: 'center', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '5px' }}
                      >
                        <ClipboardList size={15} /> All Complaints ({complaints.length})
                      </button>
                      <button
                        type="button"
                        className="btn-secondary"
                        onClick={() => setActiveTab('reports')}
                        style={{ flex: 1, justifyContent: 'center', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '5px' }}
                      >
                        <CheckCircle size={15} /> Officer Workload ({officers.length})
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <div className="card">
                <h3 className="card-title">Recent Complaints & Officer Assignment</h3>
                <div style={{ overflowX: 'auto' }}>
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Date</th>
                        <th>Citizen</th>
                        <th>Category</th>
                        <th>Status</th>
                        <th>Assigned Officer</th>
                        <th>Assign Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {complaints.length === 0 ? (
                        <tr>
                          <td colSpan="6" style={{ textAlign: 'center', color: '#64748b' }}>
                            No complaints recorded yet.
                          </td>
                        </tr>
                      ) : (
                        complaints.slice(0, 10).map((c) => (
                          <tr key={c._id}>
                            <td>{new Date(c.createdAt).toLocaleDateString()}</td>
                            <td style={{ fontWeight: 600 }}>{c.citizen?.name || 'Unknown citizen'}</td>
                            <td>{c.category}</td>
                            <td>
                              <StatusBadge status={c.status} />
                            </td>
                            <td>{c.assignedOfficer ? `${c.assignedOfficer.name} (${c.assignedOfficer.department})` : 'Unassigned'}</td>
                            <td>
                              <div style={{ display: 'flex', gap: '6px' }}>
                                <select
                                  defaultValue={c.assignedOfficer?._id || ''}
                                  onChange={(e) => setSelectedOfficer({ ...selectedOfficer, [c._id]: e.target.value })}
                                  style={{ padding: '4px 8px', borderRadius: '4px', border: '1px solid #cbd5e1', fontSize: '0.85rem' }}
                                >
                                  <option value="">Select Officer</option>
                                  {officers.map((off) => (
                                    <option key={off._id} value={off._id}>
                                      {off.name} ({off.department})
                                    </option>
                                  ))}
                                </select>
                                <button onClick={() => handleAssign(c._id)} className="btn-primary" style={{ padding: '4px 10px', fontSize: '0.8rem' }}>
                                  Assign
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}

          {/* TAB 2: LIVE MONITORING */}
          {activeTab === 'live' && (
            <div className="card">
              <h3 className="card-title">Live GIS Map Monitoring (Patiala Division)</h3>
              <p style={{ color: '#64748b', fontSize: '0.85rem', marginBottom: '1rem' }}>
                Active incident pins across Patiala city
              </p>
              <AdminComplaintMap complaints={complaints} />
              <p style={{ color: '#64748b', fontSize: '0.82rem', marginTop: '8px' }}>
                {
                  complaints.filter(
                    (item) =>
                      Number.isFinite(Number(item.location?.latitude)) &&
                      Number.isFinite(Number(item.location?.longitude))
                  ).length
                }{' '}
                complaint location(s) plotted from MongoDB records.
              </p>
            </div>
          )}

          {/* TAB 3: COMPLAINTS */}
          {activeTab === 'complaints' && (
            <div className="card">
              <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '12px', marginBottom: '1rem' }}>
                <div>
                  <h3 className="card-title" style={{ margin: 0 }}>
                    All System Complaints ({filteredComplaints.length})
                  </h3>
                  <p style={{ color: '#64748b', fontSize: '0.82rem', margin: '2px 0 0' }}>
                    Filter by status, inspect GPS pins, or assign Patiala field officers
                  </p>
                </div>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', alignItems: 'center' }}>
                  {['All', 'Pending', 'In Progress', 'Resolved'].map((status) => (
                    <button
                      key={status}
                      type="button"
                      onClick={() => setStatusFilter(status)}
                      style={{
                        padding: '5px 12px',
                        borderRadius: '999px',
                        fontSize: '0.78rem',
                        fontWeight: 600,
                        cursor: 'pointer',
                        border: statusFilter === status ? '1px solid #0d9488' : '1px solid #cbd5e1',
                        background: statusFilter === status ? '#0d9488' : '#ffffff',
                        color: statusFilter === status ? '#ffffff' : '#475569',
                      }}
                    >
                      {status}
                    </button>
                  ))}

                  <button
                    type="button"
                    onClick={() => setOnlyUnassigned((prev) => !prev)}
                    style={{
                      padding: '5px 12px',
                      borderRadius: '999px',
                      fontSize: '0.78rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                      border: onlyUnassigned ? '1px solid #d97706' : '1px solid #cbd5e1',
                      background: onlyUnassigned ? '#fef3c7' : '#ffffff',
                      color: onlyUnassigned ? '#92400e' : '#475569',
                    }}
                  >
                    Unassigned ({unassignedCount})
                  </button>
                </div>
              </div>

              <div style={{ position: 'relative', marginBottom: '1rem' }}>
                <Search size={15} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#64748b' }} />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by title, citizen name, officer, or Patiala address..."
                  style={{ width: '100%', padding: '9px 12px 9px 34px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.85rem' }}
                />
              </div>

              <div style={{ overflowX: 'auto' }}>
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Title</th>
                      <th>Citizen</th>
                      <th>Category</th>
                      <th>Address & GIS</th>
                      <th>Status</th>
                      <th>Assign Officer</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredComplaints.length === 0 ? (
                      <tr>
                        <td colSpan="6" style={{ textAlign: 'center', color: '#64748b', padding: '1.5rem' }}>
                          No complaints match your search or status filter.
                        </td>
                      </tr>
                    ) : (
                      filteredComplaints.map((c) => (
                        <tr key={c._id}>
                          <td style={{ fontWeight: 600 }}>{c.title}</td>
                          <td>{c.citizen?.name}</td>
                          <td>{c.category}</td>
                          <td>
                            <div>{c.location?.address}</div>
                            {Number.isFinite(Number(c.location?.latitude)) && (
                              <button
                                type="button"
                                onClick={() =>
                                  setMapModal({
                                    lat: c.location.latitude,
                                    lng: c.location.longitude,
                                    address: c.location.address,
                                    title: c.title,
                                  })
                                }
                                style={{
                                  marginTop: '4px',
                                  background: 'none',
                                  border: 'none',
                                  color: '#0d9488',
                                  fontSize: '0.78rem',
                                  fontWeight: 600,
                                  cursor: 'pointer',
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: '3px',
                                  padding: 0,
                                }}
                              >
                                <MapPin size={12} /> View Pin
                              </button>
                            )}
                          </td>
                          <td>
                            <StatusBadge status={c.status} />
                          </td>
                          <td>
                            <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                              <select
                                defaultValue={c.assignedOfficer?._id || ''}
                                onChange={(e) => setSelectedOfficer({ ...selectedOfficer, [c._id]: e.target.value })}
                                style={{ padding: '4px 8px', borderRadius: '4px', border: '1px solid #cbd5e1', fontSize: '0.82rem' }}
                              >
                                <option value="">Unassigned</option>
                                {officers.map((off) => (
                                  <option key={off._id} value={off._id}>
                                    {off.name} ({off.department})
                                  </option>
                                ))}
                              </select>
                              <button
                                type="button"
                                onClick={() => handleAssign(c._id)}
                                className="btn-primary"
                                style={{ padding: '4px 10px', fontSize: '0.78rem' }}
                              >
                                Save
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 4: USERS MANAGEMENT */}
          {activeTab === 'users' && (
            <div className="card">
              <h3 className="card-title">Registered System Users</h3>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Department / Workload</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((u) => {
                    const assignedCount = complaints.filter((c) => c.assignedOfficer?._id === u._id).length;
                    return (
                      <tr key={u._id}>
                        <td style={{ fontWeight: 600 }}>{u.name}</td>
                        <td>{u.email}</td>
                        <td>
                          <span className="badge-pill badge-info" style={{ textTransform: 'uppercase' }}>
                            {u.role}
                          </span>
                        </td>
                        <td>
                          {u.role === 'officer'
                            ? `${u.department || 'General'} · ${assignedCount} assigned`
                            : u.department || 'Citizen Account'}
                        </td>
                        <td>
                          {u.role !== 'admin' && (
                            <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                              <button onClick={() => handleToggleUser(u)} className="btn-secondary" style={{ padding: '5px 8px', fontSize: '0.78rem' }}>
                                {u.isActive ? 'Deactivate' : 'Activate'}
                              </button>
                              <button
                                onClick={() => handleDeleteUser(u._id)}
                                disabled={u.role === 'citizen'}
                                title={
                                  u.role === 'citizen'
                                    ? 'Citizen accounts with complaint history are retained; deactivate instead.'
                                    : 'Delete officer'
                                }
                                style={{
                                  color: u.role === 'citizen' ? '#94a3b8' : '#ef4444',
                                  background: 'none',
                                  border: 'none',
                                  cursor: u.role === 'citizen' ? 'not-allowed' : 'pointer',
                                }}
                              >
                                <Trash2 size={16} />
                              </button>
                            </div>
                          )}
                          {u.role === 'admin' && <span style={{ color: '#64748b', fontSize: '0.8rem' }}>Protected</span>}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {/* TAB 5: REPORTS, ABS, CALLS & SETTINGS */}
          {activeTab === 'reports' && (
            <div className="card">
              <h3 className="card-title">Officer Workload & Performance</h3>
              <p style={{ color: '#64748b', marginBottom: '1rem' }}>Counts are calculated from assigned complaint records.</p>
              <div style={{ overflowX: 'auto' }}>
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Officer</th>
                      <th>Department</th>
                      <th>Assigned</th>
                      <th>Open workload</th>
                      <th>Resolved</th>
                      <th>Account</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(analytics?.officerWorkloads || []).map((officer) => (
                      <tr key={officer.id}>
                        <td>{officer.name}</td>
                        <td>{officer.department}</td>
                        <td>{officer.assigned}</td>
                        <td>{officer.pending}</td>
                        <td>{officer.resolved}</td>
                        <td>{officer.isActive ? 'Active' : 'Inactive'}</td>
                      </tr>
                    ))}
                    {(!analytics?.officerWorkloads || analytics.officerWorkloads.length === 0) && (
                      <tr>
                        <td colSpan="6">No officer workload data yet.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
              <p style={{ marginTop: '1rem', color: '#64748b' }}>
                Average resolution time: {analytics?.summary?.averageResolutionHours ?? 0} hours. Feedback average:{' '}
                {analytics?.summary?.feedbackRating ?? 0} / 5 ({analytics?.summary?.feedbackCount ?? 0} ratings).
              </p>
            </div>
          )}
          {['abs', 'calls', 'settings'].includes(activeTab) && (
            <div className="card">
              <h3 className="card-title" style={{ textTransform: 'capitalize' }}>
                {activeTab === 'abs' ? 'ABS System Metrics' : activeTab === 'calls' ? 'Citizen Helpline' : 'System Settings'}
              </h3>
              <p style={{ color: '#64748b' }}>
                This module is reserved for a future extension and is not represented as a live feature in this version.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Add Officer Modal */}
      {showUserModal && (
        <div className="modal-overlay" onClick={() => setShowUserModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h3>Register New Officer Account</h3>
            <form onSubmit={handleCreateUser} style={{ marginTop: '1rem' }}>
              <div style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', fontWeight: 600, fontSize: '0.85rem' }}>Full Name</label>
                <input
                  type="text"
                  required
                  value={newUserData.name}
                  onChange={(e) => setNewUserData({ ...newUserData, name: e.target.value })}
                  style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
                />
              </div>

              <div style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', fontWeight: 600, fontSize: '0.85rem' }}>Email Address</label>
                <input
                  type="email"
                  required
                  value={newUserData.email}
                  onChange={(e) => setNewUserData({ ...newUserData, email: e.target.value })}
                  style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
                />
              </div>

              <div style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', fontWeight: 600, fontSize: '0.85rem' }}>Password</label>
                <input
                  type="password"
                  required
                  value={newUserData.password}
                  onChange={(e) => setNewUserData({ ...newUserData, password: e.target.value })}
                  style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
                />
              </div>

              <div style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', fontWeight: 600, fontSize: '0.85rem' }}>Department</label>
                <select
                  value={newUserData.department}
                  onChange={(e) => setNewUserData({ ...newUserData, department: e.target.value })}
                  style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
                >
                  <option value="Roads & Infrastructure">Roads & Infrastructure</option>
                  <option value="Sanitation & Waste Management">Sanitation & Waste Management</option>
                  <option value="Water Supply & Sewage">Water Supply & Sewage</option>
                  <option value="Electricity & Lighting">Electricity & Lighting</option>
                  <option value="Parks & Recreation">Parks & Recreation</option>
                </select>
              </div>

              <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '1.5rem' }}>
                <button type="button" className="btn-secondary" onClick={() => setShowUserModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  Create Account
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {mapModal && (
        <MapModal
          lat={mapModal.lat}
          lng={mapModal.lng}
          address={mapModal.address}
          title={mapModal.title}
          onClose={() => setMapModal(null)}
        />
      )}
    </div>
  );
}