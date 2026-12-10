import { useState, useEffect, useContext, useMemo, useCallback } from 'react';
import API, { API_ORIGIN } from '../api/axios';
import { AuthContext } from '../context/AuthContext';
import StatusBadge from '../components/StatusBadge';
import WeatherWidget from '../components/WeatherWidget';
import AdminComplaintMap from '../components/AdminComplaintMap';
import { validateImageFiles } from '../utils/validateImageFiles';
import RequestNotice from '../components/RequestNotice';
import MapModal from '../components/MapModal';
import {
  MapPin,
  Search,
  CheckCircle2,
  Clock,
  RefreshCw,
  FileText,
  Radio,
  LayoutDashboard,
  ShieldCheck,
  LogOut,
} from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';

export default function OfficerDashboard() {
  const { user, logout } = useContext(AuthContext);
  const [complaints, setComplaints] = useState([]);
  const [loadingComplaints, setLoadingComplaints] = useState(true);
  const [complaintError, setComplaintError] = useState('');
  const [activeView, setActiveView] = useState('tasks'); // 'dashboard' | 'tasks' | 'map'
  const [statusFilter, setStatusFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [mapModal, setMapModal] = useState(null);
  const navigate = useNavigate();

  const [updatingId, setUpdatingId] = useState(null);
  const [newStatus, setNewStatus] = useState('');
  const [remarkText, setRemarkText] = useState('');
  const [proofFiles, setProofFiles] = useState([]);

  const fetchOfficerComplaints = useCallback(async () => {
    setLoadingComplaints(true);
    setComplaintError('');
    try {
      const res = await API.get('/complaints/officer');
      setComplaints(res.data);
    } catch (err) {
      setComplaintError(err.response?.data?.message || 'Could not load assigned complaints. Please try again.');
    } finally {
      setLoadingComplaints(false);
    }
  }, []);

  useEffect(() => {
    fetchOfficerComplaints();
  }, [fetchOfficerComplaints]);

  const handleLogout = async () => {
    try {
      await logout();
    } catch {
      // Navigate away even if the logout request cannot reach the server.
    } finally {
      navigate('/login');
    }
  };

  const handleProofSelection = (event) => {
    const result = validateImageFiles(event.target.files);
    if (result.error) {
      alert(result.error);
      event.target.value = '';
      setProofFiles([]);
      return;
    }
    setProofFiles(result.files);
  };

  const handleStatusUpdate = async (id, statusOverride) => {
    const targetStatus = statusOverride || newStatus;
    const data = new FormData();
    if (targetStatus) data.append('status', targetStatus);
    if (remarkText) data.append('remark', remarkText);

    for (let i = 0; i < proofFiles.length; i++) {
      data.append('proofOfWork', proofFiles[i]);
    }

    try {
      await API.put(`/complaints/officer/${id}`, data, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      alert(`Complaint status updated to ${targetStatus}`);
      setUpdatingId(null);
      setRemarkText('');
      setProofFiles([]);
      fetchOfficerComplaints();
    } catch (err) {
      alert(err.response?.data?.message || 'Update failed');
    }
  };

  const { total, pendingCount, inProgressCount, resolvedCount, completionRate } = useMemo(() => {
    const tot = complaints.length;
    const pending = complaints.filter((item) => item.status === 'Pending').length;
    const progress = complaints.filter((item) => item.status === 'In Progress').length;
    const resolved = complaints.filter((item) => item.status === 'Resolved').length;
    return {
      total: tot,
      pendingCount: pending,
      inProgressCount: progress,
      resolvedCount: resolved,
      completionRate: tot > 0 ? Math.round((resolved / tot) * 100) : 0,
    };
  }, [complaints]);

  const filteredComplaints = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return complaints.filter((item) => {
      const matchesStatus = statusFilter === 'All' || item.status === statusFilter;
      if (!matchesStatus) return false;
      if (!q) return true;
      return (
        item.title?.toLowerCase().includes(q) ||
        item.description?.toLowerCase().includes(q) ||
        item.category?.toLowerCase().includes(q) ||
        item.location?.address?.toLowerCase().includes(q)
      );
    });
  }, [complaints, statusFilter, searchQuery]);

  const navBtnStyle = (isActive) => ({
    background: isActive ? 'rgba(255, 255, 255, 0.2)' : 'transparent',
    color: 'white',
    border: isActive ? '1px solid rgba(255, 255, 255, 0.35)' : '1px solid transparent',
    padding: '6px 12px',
    borderRadius: '6px',
    cursor: 'pointer',
    fontWeight: 600,
    fontSize: '0.88rem',
    display: 'inline-flex',
    alignItems: 'center',
    gap: '6px',
  });

  return (
    <div style={{ minHeight: '100vh', background: '#f4f6f9' }}>
      {/* Top Navigation Bar */}
      <div
        style={{
          background: '#1a42b8',
          color: 'white',
          padding: '0.75rem 2rem',
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '12px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <ShieldCheck size={22} />
          <h2 style={{ fontSize: '1.2rem', fontWeight: 700, margin: 0 }}>CivicConnect · Officer Portal</h2>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          <Link to="/" style={{ ...navBtnStyle(false), textDecoration: 'none' }}>
            Home
          </Link>
          <button type="button" onClick={() => setActiveView('dashboard')} style={navBtnStyle(activeView === 'dashboard')}>
            <LayoutDashboard size={15} /> Dashboard
          </button>
          <button type="button" onClick={() => setActiveView('tasks')} style={navBtnStyle(activeView === 'tasks')}>
            <FileText size={15} /> Assigned Tasks ({total})
          </button>
          <button type="button" onClick={() => setActiveView('map')} style={navBtnStyle(activeView === 'map')}>
            <Radio size={15} /> Field Map
          </button>
          <button
            type="button"
            onClick={handleLogout}
            style={{
              background: '#ef4444',
              color: 'white',
              border: 'none',
              padding: '6px 12px',
              borderRadius: '6px',
              cursor: 'pointer',
              fontWeight: 600,
              fontSize: '0.85rem',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '5px',
              marginLeft: '6px',
            }}
          >
            <LogOut size={14} /> Logout
          </button>
        </div>
      </div>

      {/* Sub Header */}
      <div
        style={{
          background: '#1e3a8a',
          color: 'white',
          padding: '1rem 2rem',
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '10px',
        }}
      >
        <div>
          <div style={{ fontSize: '1.35rem', fontWeight: 700 }}>
            {activeView === 'dashboard' && 'Department Overview & Field Metrics'}
            {activeView === 'tasks' && 'Assigned Complaints & Field Resolution'}
            {activeView === 'map' && 'Patiala Field GIS Map'}
          </div>
          <div style={{ fontSize: '0.85rem', color: '#93c5fd', marginTop: '2px' }}>
            {user?.name || 'Field Officer'} · {user?.department || 'Public Works Department'} · Patiala Division
          </div>
        </div>
        <button
          type="button"
          onClick={fetchOfficerComplaints}
          style={{
            background: 'rgba(255,255,255,0.14)',
            color: 'white',
            border: '1px solid rgba(255,255,255,0.3)',
            padding: '6px 12px',
            borderRadius: '6px',
            cursor: 'pointer',
            fontSize: '0.82rem',
            fontWeight: 600,
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
          }}
        >
          <RefreshCw size={14} /> Refresh Queue
        </button>
      </div>

      <div style={{ padding: '2rem', maxWidth: '1200px', margin: '0 auto' }}>
        <RequestNotice loading={loadingComplaints} error={complaintError} onRetry={fetchOfficerComplaints} />

        {/* Metric Cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.25rem', marginBottom: '1.5rem' }}>
          <div
            onClick={() => {
              setStatusFilter('All');
              setActiveView('tasks');
            }}
            style={{ background: 'white', padding: '1.25rem', borderRadius: '10px', border: '1px solid #e2e8f0', textAlign: 'center', cursor: 'pointer' }}
          >
            <div style={{ fontSize: '2rem', fontWeight: 800, color: '#2563eb' }}>{total}</div>
            <div style={{ color: '#64748b', fontSize: '0.9rem', fontWeight: 600 }}>Total Assigned</div>
          </div>
          <div
            onClick={() => {
              setStatusFilter('Pending');
              setActiveView('tasks');
            }}
            style={{ background: 'white', padding: '1.25rem', borderRadius: '10px', border: '1px solid #e2e8f0', textAlign: 'center', cursor: 'pointer' }}
          >
            <div style={{ fontSize: '2rem', fontWeight: 800, color: '#d97706' }}>{pendingCount}</div>
            <div style={{ color: '#64748b', fontSize: '0.9rem', fontWeight: 600 }}>Pending Action</div>
          </div>
          <div
            onClick={() => {
              setStatusFilter('In Progress');
              setActiveView('tasks');
            }}
            style={{ background: 'white', padding: '1.25rem', borderRadius: '10px', border: '1px solid #e2e8f0', textAlign: 'center', cursor: 'pointer' }}
          >
            <div style={{ fontSize: '2rem', fontWeight: 800, color: '#7c3aed' }}>{inProgressCount}</div>
            <div style={{ color: '#64748b', fontSize: '0.9rem', fontWeight: 600 }}>In Progress</div>
          </div>
          <div
            onClick={() => {
              setStatusFilter('Resolved');
              setActiveView('tasks');
            }}
            style={{ background: 'white', padding: '1.25rem', borderRadius: '10px', border: '1px solid #e2e8f0', textAlign: 'center', cursor: 'pointer' }}
          >
            <div style={{ fontSize: '2rem', fontWeight: 800, color: '#10b981' }}>{resolvedCount}</div>
            <div style={{ color: '#64748b', fontSize: '0.9rem', fontWeight: 600 }}>Resolved</div>
          </div>
        </div>

        {/* VIEW 1: OFFICER DASHBOARD OVERVIEW */}
        {activeView === 'dashboard' && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.5rem' }}>
            <div style={{ background: 'white', padding: '1.5rem', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '0.5rem' }}>Department Resolution Progress</h3>
              <p style={{ color: '#64748b', fontSize: '0.85rem', marginBottom: '1.25rem' }}>
                Completion rate across complaints assigned to {user?.department || 'your department'}
              </p>

              <div style={{ marginBottom: '1.25rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', fontWeight: 600, marginBottom: '6px' }}>
                  <span>Resolved Rate</span>
                  <span>{completionRate}%</span>
                </div>
                <div className="progress-bar-bg">
                  <div className="progress-bar-fill" style={{ width: `${completionRate}%`, background: '#10b981' }} />
                </div>
              </div>

              <div style={{ marginTop: '1.5rem', paddingTop: '1rem', borderTop: '1px solid #f1f5f9' }}>
                <div style={{ fontSize: '0.82rem', fontWeight: 700, color: '#475569', marginBottom: '8px' }}>
                  Patiala Field Weather Conditions
                </div>
                <WeatherWidget lat={30.3398} lng={76.3869} />
              </div>
            </div>

            <div style={{ background: 'white', padding: '1.5rem', borderRadius: '10px', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div>
                <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '0.5rem' }}>Priority Queue & Shortcuts</h3>
                <p style={{ color: '#64748b', fontSize: '0.85rem', marginBottom: '1rem' }}>
                  Jump straight to pending field dispatches or inspect pins on the Patiala map.
                </p>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  <button
                    type="button"
                    className="btn-primary"
                    onClick={() => {
                      setStatusFilter('Pending');
                      setActiveView('tasks');
                    }}
                    style={{ width: '100%', justifyContent: 'center', padding: '11px' }}
                  >
                    <Clock size={16} /> View Pending Tasks ({pendingCount})
                  </button>
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={() => {
                      setStatusFilter('In Progress');
                      setActiveView('tasks');
                    }}
                    style={{ width: '100%', justifyContent: 'center', padding: '10px', display: 'flex', alignItems: 'center', gap: '6px' }}
                  >
                    <CheckCircle2 size={16} /> Complete In-Progress Work ({inProgressCount})
                  </button>
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={() => setActiveView('map')}
                    style={{ width: '100%', justifyContent: 'center', padding: '10px', display: 'flex', alignItems: 'center', gap: '6px' }}
                  >
                    <MapPin size={16} /> Open Assigned GIS Map
                  </button>
                </div>
              </div>

              <div style={{ marginTop: '1.5rem', padding: '10px 12px', background: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '0.8rem', color: '#475569' }}>
                Upload photo proof of work when marking any complaint <strong>Resolved</strong> so citizens and admins can verify completion.
              </div>
            </div>
          </div>
        )}

        {/* VIEW 2: ASSIGNED TASKS */}
        {activeView === 'tasks' && (
          <>
            <div
              style={{
                background: 'white',
                padding: '1rem 1.25rem',
                borderRadius: '10px',
                border: '1px solid #e2e8f0',
                marginBottom: '1.5rem',
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '12px',
              }}
            >
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                {['All', 'Pending', 'In Progress', 'Resolved', 'Rejected'].map((status) => (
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
                      border: statusFilter === status ? '1px solid #1a42b8' : '1px solid #cbd5e1',
                      background: statusFilter === status ? '#1a42b8' : '#ffffff',
                      color: statusFilter === status ? '#ffffff' : '#475569',
                    }}
                  >
                    {status}
                  </button>
                ))}
              </div>

              <div style={{ position: 'relative', minWidth: '250px', flex: '1 1 260px', maxWidth: '380px' }}>
                <Search size={15} style={{ position: 'absolute', left: '11px', top: '50%', transform: 'translateY(-50%)', color: '#64748b' }} />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search assigned title, category, or address..."
                  style={{ width: '100%', padding: '8px 12px 8px 32px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.85rem' }}
                />
              </div>
            </div>

            <div>
              {filteredComplaints.length === 0 ? (
                <div style={{ background: 'white', padding: '2.5rem', borderRadius: '10px', border: '1px solid #e2e8f0', textAlign: 'center', color: '#64748b' }}>
                  No complaints assigned matching this status or search filter.
                </div>
              ) : (
                filteredComplaints.map((c) => (
                  <div key={c._id} style={{ background: 'white', padding: '1.5rem', borderRadius: '10px', border: '1px solid #e2e8f0', marginBottom: '1rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
                      <div>
                        <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: '#0f172a', margin: 0 }}>{c.title}</h3>
                        <span style={{ fontSize: '0.78rem', color: '#64748b', fontWeight: 600 }}>Category: {c.category}</span>
                      </div>
                      <StatusBadge status={c.status} />
                    </div>

                    <p style={{ color: '#334155', fontSize: '0.95rem', margin: '8px 0' }}>{c.description}</p>

                    {c.statusHistory?.length > 0 && (
                      <div style={{ margin: '10px 0', padding: '10px', background: '#f8fafc', borderRadius: '8px' }}>
                        <strong style={{ fontSize: '0.82rem' }}>Activity history</strong>
                        {c.statusHistory.map((entry, index) => (
                          <div key={`${entry._id || entry.timestamp}-${index}`} style={{ fontSize: '0.78rem', color: '#475569', marginTop: '5px' }}>
                            {entry.status} — {entry.timestamp ? new Date(entry.timestamp).toLocaleString() : ''}
                            {entry.remark ? ` · ${entry.remark}` : ''}
                          </div>
                        ))}
                      </div>
                    )}

                    {c.proofOfWork?.length > 0 && (
                      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', margin: '10px 0' }}>
                        {c.proofOfWork.map((image, index) => (
                          <a key={image} href={`${API_ORIGIN}${image}`} target="_blank" rel="noreferrer">
                            <img
                              src={`${API_ORIGIN}${image}`}
                              crossOrigin="use-credentials"
                              alt={`Proof of work ${index + 1}`}
                              style={{ width: 64, height: 64, objectFit: 'cover', borderRadius: 6 }}
                            />
                          </a>
                        ))}
                      </div>
                    )}

                    <div style={{ fontSize: '0.85rem', color: '#475569', marginBottom: '12px', display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px' }}>
                      <MapPin size={16} color="#ef4444" />
                      <strong>Location:</strong>
                      <span>{c.location?.address}</span>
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
                          style={{ color: '#2563eb', background: 'none', border: 'none', textDecoration: 'underline', cursor: 'pointer', fontWeight: 600 }}
                        >
                          View on Map →
                        </button>
                      )}
                    </div>

                    <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
                      {c.status === 'Pending' && (
                        <>
                          <button
                            type="button"
                            onClick={() => handleStatusUpdate(c._id, 'In Progress')}
                            className="btn-primary"
                            style={{ padding: '6px 14px', fontSize: '0.85rem' }}
                          >
                            Start Working
                          </button>
                          <button
                            type="button"
                            onClick={() => handleStatusUpdate(c._id, 'Rejected')}
                            className="btn-secondary"
                            style={{ padding: '6px 14px', fontSize: '0.85rem' }}
                          >
                            Reject
                          </button>
                        </>
                      )}

                      {c.status === 'In Progress' && (
                        <button
                          type="button"
                          onClick={() => {
                            setUpdatingId(c._id);
                            setNewStatus('Resolved');
                          }}
                          className="btn-primary"
                          style={{ padding: '6px 14px', fontSize: '0.85rem' }}
                        >
                          Mark Resolved
                        </button>
                      )}

                      {updatingId === c._id && (
                        <div style={{ width: '100%', background: '#f8fafc', padding: '1rem', borderRadius: '8px', border: '1px solid #cbd5e1', marginTop: '10px' }}>
                          <h4 style={{ fontSize: '0.9rem', marginBottom: '8px' }}>Add Remarks & Upload Proof of Work</h4>
                          <textarea
                            placeholder="Enter resolution details..."
                            value={remarkText}
                            onChange={(e) => setRemarkText(e.target.value)}
                            style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1', marginBottom: '10px' }}
                          />
                          <input
                            type="file"
                            multiple
                            accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                            onChange={handleProofSelection}
                            style={{ marginBottom: '10px' }}
                          />
                          <div style={{ display: 'flex', gap: '10px' }}>
                            <button type="button" onClick={() => handleStatusUpdate(c._id)} className="btn-primary">
                              Submit Resolution
                            </button>
                            <button type="button" onClick={() => setUpdatingId(null)} className="btn-secondary">
                              Cancel
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </>
        )}

        {/* VIEW 3: FIELD GIS MAP */}
        {activeView === 'map' && (
          <div style={{ background: 'white', padding: '1.5rem', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '4px' }}>Assigned Complaints GIS Map (Patiala)</h3>
            <p style={{ color: '#64748b', fontSize: '0.85rem', marginBottom: '1rem' }}>
              Interactive OpenStreetMap view of all civic incidents assigned to your department.
            </p>
            <AdminComplaintMap complaints={complaints} />
          </div>
        )}
      </div>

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