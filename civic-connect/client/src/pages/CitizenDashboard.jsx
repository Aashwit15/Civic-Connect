import ProfileSection from '../components/ProfileSection';
import { useState, useEffect, useContext, useMemo, useCallback } from 'react';
import API, { API_ORIGIN } from '../api/axios';
import { AuthContext } from '../context/AuthContext';
import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';
import MapPicker from '../components/MapPicker';
import MapModal from '../components/MapModal';
import WeatherWidget from '../components/WeatherWidget';
import StatusBadge from '../components/StatusBadge';
import { validateImageFiles } from '../utils/validateImageFiles';
import RequestNotice from '../components/RequestNotice';
import {
  Plus,
  MapPin,
  Trash2,
  Edit,
  CheckCircle2,
  Clock,
  RefreshCw,
  FileText,
  Search,
  BarChart3,
  Navigation,
} from 'lucide-react';

const PATIALA_LANDMARKS = [
  { label: 'Rajindra Hospital Gate', address: 'Mall Road, opposite Rajindra Hospital Main Gate, Patiala', lat: 30.3282, lng: 76.3849 },
  { label: 'New Bus Stand', address: 'Patiala New Bus Stand, Rajpura Road, Patiala', lat: 30.3412, lng: 76.4021 },
  { label: 'Baradari Gardens', address: 'Baradari Gardens, near Sherawala Gate, Patiala', lat: 30.3356, lng: 76.3944 },
  { label: 'Fountain Chowk', address: 'Fountain Chowk, near Polo Ground Entrance, Patiala', lat: 30.3324, lng: 76.3892 },
  { label: 'Model Town Phase 1', address: 'Phase 1, Model Town, near Main Market Park, Patiala', lat: 30.3445, lng: 76.3788 },
];

function FeedbackForm({ complaintId, onSubmitted }) {
  const [rating, setRating] = useState('5');
  const [comment, setComment] = useState('');
  const [saving, setSaving] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      await API.post(`/complaints/citizen/${complaintId}/feedback`, { rating: Number(rating), comment });
      onSubmitted();
    } catch (error) {
      alert(error.response?.data?.message || 'Feedback could not be saved.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} style={{ margin: '10px 0', padding: '12px', background: '#fffbeb', border: '1px solid #fde68a', borderRadius: '8px' }}>
      <strong style={{ fontSize: '0.85rem', color: '#92400e' }}>Rate this resolution</strong>
      <div style={{ display: 'flex', gap: '8px', marginTop: '8px', flexWrap: 'wrap' }}>
        <select
          value={rating}
          onChange={(event) => setRating(event.target.value)}
          aria-label="Rating"
          style={{ padding: '6px 10px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
        >
          {[5, 4, 3, 2, 1].map((value) => (
            <option key={value} value={value}>
              {value} star{value > 1 ? 's' : ''}
            </option>
          ))}
        </select>
        <input
          value={comment}
          onChange={(event) => setComment(event.target.value)}
          maxLength="1000"
          placeholder="Optional feedback on resolution quality"
          style={{ flex: 1, minWidth: '160px', padding: '6px 10px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
        />
        <button className="btn-primary" disabled={saving}>
          {saving ? 'Saving...' : 'Submit feedback'}
        </button>
      </div>
    </form>
  );
}

export default function CitizenDashboard() {
  const { user, updateProfile } = useContext(AuthContext);
  const [complaints, setComplaints] = useState([]);
  const [loadingComplaints, setLoadingComplaints] = useState(true);
  const [complaintError, setComplaintError] = useState('');
  const [searchFilter, setSearchFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [mapModal, setMapModal] = useState(null);
  const [activeTab, setActiveTab] = useState('dashboard');

  // Profile Form state
  const [profileName, setProfileName] = useState(user?.name || '');
  const [profilePhone, setProfilePhone] = useState(user?.phone || '');
  const [profileCity, setProfileCity] = useState(user?.city || 'Patiala');
  const [profileMsg, setProfileMsg] = useState('');

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'Roads',
    address: '',
    latitude: null,
    longitude: null,
  });
  const [files, setFiles] = useState([]);
  const [submitting, setSubmitting] = useState(false);

  const fetchComplaints = useCallback(async () => {
    setLoadingComplaints(true);
    setComplaintError('');
    try {
      const res = await API.get('/complaints/citizen');
      setComplaints(res.data);
    } catch (err) {
      setComplaintError(err.response?.data?.message || 'Could not load your complaints. Check your connection and try again.');
    } finally {
      setLoadingComplaints(false);
    }
  }, []);

  useEffect(() => {
    fetchComplaints();
  }, [fetchComplaints]);

  const handleImageSelection = (event) => {
    const result = validateImageFiles(event.target.files);
    if (result.error) {
      alert(result.error);
      event.target.value = '';
      setFiles([]);
      return;
    }
    setFiles(result.files);
  };

  const handleOpenCreate = () => {
    setEditingId(null);
    setFormData({
      title: '',
      description: '',
      category: 'Roads',
      address: '',
      latitude: null,
      longitude: null,
    });
    setShowModal(true);
  };

  const handleEdit = (c) => {
    setEditingId(c._id);
    setFormData({
      title: c.title,
      description: c.description,
      category: c.category,
      address: c.location.address,
      latitude: c.location.latitude,
      longitude: c.location.longitude,
    });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (
      !formData.address.trim() ||
      formData.latitude === null ||
      formData.longitude === null ||
      !Number.isFinite(Number(formData.latitude)) ||
      !Number.isFinite(Number(formData.longitude))
    ) {
      alert('Enter the address and select the exact complaint location on the map.');
      return;
    }
    setSubmitting(true);

    const data = new FormData();
    data.append('title', formData.title);
    data.append('description', formData.description);
    data.append('category', formData.category);
    data.append('address', formData.address);
    data.append('latitude', formData.latitude);
    data.append('longitude', formData.longitude);

    for (let i = 0; i < files.length; i++) {
      data.append('images', files[i]);
    }

    try {
      if (editingId) {
        await API.put(`/complaints/citizen/${editingId}`, data, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
      } else {
        await API.post('/complaints/citizen', data, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
      }
      setShowModal(false);
      setFiles([]);
      fetchComplaints();
    } catch (err) {
      alert(err.response?.data?.message || 'Action failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this complaint?')) {
      try {
        await API.delete(`/complaints/citizen/${id}`);
        fetchComplaints();
      } catch (err) {
        alert(err.response?.data?.message || 'Delete failed');
      }
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    try {
      await updateProfile({ name: profileName, phone: profilePhone, city: profileCity });
      setProfileMsg('Profile updated successfully!');
      setTimeout(() => setProfileMsg(''), 3000);
    } catch (err) {
      alert('Failed to update profile');
    }
  };

  const dashboardStats = useMemo(() => {
    const now = new Date();
    return {
      totalCount: complaints.length,
      thisMonthCount: complaints.filter((item) => {
        const created = new Date(item.createdAt);
        return created.getFullYear() === now.getFullYear() && created.getMonth() === now.getMonth();
      }).length,
      inProgressCount: complaints.filter((item) => item.status === 'In Progress').length,
      pendingCount: complaints.filter((item) => item.status === 'Pending').length,
      completedCount: complaints.filter((item) => item.status === 'Resolved').length,
    };
  }, [complaints]);

  const { totalCount, thisMonthCount, inProgressCount, pendingCount, completedCount } = dashboardStats;

  const filteredComplaints = useMemo(() => {
    const query = searchFilter.trim().toLowerCase();
    return complaints.filter((complaint) => {
      const matchesStatus = statusFilter === 'All' || complaint.status === statusFilter;
      if (!matchesStatus) return false;
      if (!query) return true;
      return (
        (complaint.title || '').toLowerCase().includes(query) ||
        (complaint.location?.address || '').toLowerCase().includes(query) ||
        (complaint.category || '').toLowerCase().includes(query)
      );
    });
  }, [complaints, searchFilter, statusFilter]);

  return (
    <div className="app-container">
      <Sidebar onOpenNewReport={handleOpenCreate} activeTab={activeTab} setActiveTab={setActiveTab} />

      <div className="main-content">
        <Navbar
          searchFilter={searchFilter}
          setSearchFilter={(val) => {
            setSearchFilter(val);
            if (activeTab !== 'reports') setActiveTab('reports');
          }}
        />

        <div className="dashboard-page">
          <RequestNotice loading={loadingComplaints} error={complaintError} onRetry={fetchComplaints} />
          <div className="page-title-row">
            <div>
              <h1 className="page-title">
                {activeTab === 'dashboard' && 'Dashboard Overview'}
                {activeTab === 'reports' && 'My Reports'}
                {activeTab === 'contractors' && 'Registered Public Contractors'}
                {activeTab === 'analytics' && 'Reporting Analytics'}
                {activeTab === 'profile' && 'My Profile'}
              </h1>
              <p className="page-subtitle">
                {activeTab === 'dashboard' && 'Patiala Municipal Citizen Portal · Live civic reports & metrics'}
                {activeTab === 'reports' && 'Manage, search, and track your reported civic issues'}
                {activeTab === 'contractors' && 'Directory of verified municipal contractors in Patiala'}
                {activeTab === 'analytics' && 'Personal activity statistics and resolution timelines'}
                {activeTab === 'profile' && 'Manage your account settings and contact details'}
              </p>
            </div>
            <button className="btn-primary" onClick={handleOpenCreate}>
              <Plus size={18} /> New Report
            </button>
          </div>

          <div className="card" style={{ marginBottom: '1.25rem' }}>
            <ProfileSection name={user?.name || 'Citizen'} />
          </div>

          {/* Stat Cards Row */}
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-header">
                <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <FileText size={16} color="#0d9488" /> Total Reports
                </span>
                <span className="badge-pill badge-success">All time</span>
              </div>
              <div className="stat-value">{totalCount}</div>
            </div>
            <div className="stat-card">
              <div className="stat-header">
                <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <RefreshCw size={16} color="#2563eb" /> In Progress
                </span>
                <span className="badge-pill badge-info">Current</span>
              </div>
              <div className="stat-value">{inProgressCount}</div>
            </div>
            <div className="stat-card">
              <div className="stat-header">
                <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Clock size={16} color="#d97706" /> Pending Approval
                </span>
                <span className="badge-pill badge-danger">Queued</span>
              </div>
              <div className="stat-value">{pendingCount}</div>
            </div>
            <div className="stat-card">
              <div className="stat-header">
                <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <CheckCircle2 size={16} color="#16a34a" /> Completed
                </span>
                <span className="badge-pill badge-success">Resolved</span>
              </div>
              <div className="stat-value">{completedCount}</div>
            </div>
          </div>

          {/* TAB 1: DASHBOARD */}
          {activeTab === 'dashboard' && (
            <div className="content-grid">
              <div className="card">
                <h3 className="card-title">Activity & Status Rates</h3>
                <p style={{ color: '#64748b', fontSize: '0.85rem', marginBottom: '1.5rem' }}>
                  Resolution progress across your filed reports in Patiala
                </p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', fontWeight: 600, marginBottom: '4px' }}>
                      <span>Resolution Completion Rate</span>
                      <span>{totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0}%</span>
                    </div>
                    <div className="progress-bar-bg">
                      <div
                        className="progress-bar-fill"
                        style={{ width: `${totalCount > 0 ? (completedCount / totalCount) * 100 : 0}%`, background: '#10b981' }}
                      />
                    </div>
                  </div>
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', fontWeight: 600, marginBottom: '4px' }}>
                      <span>In Progress Rate</span>
                      <span>{totalCount > 0 ? Math.round((inProgressCount / totalCount) * 100) : 0}%</span>
                    </div>
                    <div className="progress-bar-bg">
                      <div
                        className="progress-bar-fill"
                        style={{ width: `${totalCount > 0 ? (inProgressCount / totalCount) * 100 : 0}%`, background: '#3b82f6' }}
                      />
                    </div>
                  </div>
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', fontWeight: 600, marginBottom: '4px' }}>
                      <span>Pending Verification</span>
                      <span>{totalCount > 0 ? Math.round((pendingCount / totalCount) * 100) : 0}%</span>
                    </div>
                    <div className="progress-bar-bg">
                      <div
                        className="progress-bar-fill"
                        style={{ width: `${totalCount > 0 ? (pendingCount / totalCount) * 100 : 0}%`, background: '#f59e0b' }}
                      />
                    </div>
                  </div>
                </div>

                <div style={{ marginTop: '1.75rem', paddingTop: '1rem', borderTop: '1px solid #f1f5f9' }}>
                  <div style={{ fontSize: '0.82rem', fontWeight: 700, color: '#475569', marginBottom: '8px' }}>
                    Live Field Conditions · Patiala Division
                  </div>
                  <WeatherWidget lat={30.3398} lng={76.3869} />
                </div>
              </div>

              <div className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <div>
                  <h3 className="card-title">Quick Action Center</h3>
                  <p style={{ color: '#64748b', fontSize: '0.85rem', marginBottom: '1.25rem' }}>
                    Report a civic issue with GPS pinning or inspect your active submissions.
                  </p>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    <button
                      className="btn-primary"
                      onClick={handleOpenCreate}
                      style={{ width: '100%', justifyContent: 'center', padding: '12px' }}
                    >
                      <Plus size={18} /> Report a New Civic Issue
                    </button>
                    <button
                      type="button"
                      className="btn-secondary"
                      onClick={() => setActiveTab('reports')}
                      style={{ width: '100%', justifyContent: 'center', padding: '10px', display: 'flex', alignItems: 'center', gap: '6px' }}
                    >
                      <FileText size={16} /> Track My Reports ({totalCount})
                    </button>
                    <button
                      type="button"
                      className="btn-secondary"
                      onClick={() => setActiveTab('analytics')}
                      style={{ width: '100%', justifyContent: 'center', padding: '10px', display: 'flex', alignItems: 'center', gap: '6px' }}
                    >
                      <BarChart3 size={16} /> View Personal Analytics
                    </button>
                  </div>
                </div>

                <div style={{ marginTop: '1.5rem', padding: '12px', background: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '0.8rem', color: '#475569' }}>
                  <strong>Tip:</strong> Pending reports can be edited or removed before a field officer starts work.
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: MY REPORTS */}
          {activeTab === 'reports' && (
            <div className="content-grid">
              <div>
                <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '10px', marginBottom: '1rem' }}>
                  <div>
                    <h2 style={{ fontSize: '1.2rem', fontWeight: 700, margin: 0 }}>Your Reports ({filteredComplaints.length})</h2>
                    <p style={{ color: '#64748b', fontSize: '0.85rem', margin: '2px 0 0' }}>Filter by status or search Patiala locations</p>
                  </div>

                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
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
                  </div>
                </div>

                <div style={{ position: 'relative', marginBottom: '1rem' }}>
                  <Search size={15} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#64748b' }} />
                  <input
                    type="text"
                    value={searchFilter}
                    onChange={(e) => setSearchFilter(e.target.value)}
                    placeholder="Search your complaints by title, category, or Patiala address..."
                    style={{ width: '100%', padding: '9px 12px 9px 34px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.85rem', background: '#ffffff' }}
                  />
                </div>

                {filteredComplaints.length === 0 ? (
                  <div className="card" style={{ textAlign: 'center', color: '#64748b', padding: '3rem' }}>
                    {complaints.length === 0
                      ? 'No issues filed yet. Click "+ New Report" to submit your first civic complaint.'
                      : 'No reports match your current search or status filter.'}
                  </div>
                ) : (
                  filteredComplaints.map((c) => (
                    <div key={c._id} className="complaint-card">
                      <div className="complaint-header">
                        <div>
                          <div className="complaint-title">{c.title}</div>
                          <div style={{ fontSize: '0.85rem', color: '#64748b', marginTop: '2px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                            <MapPin size={14} /> {c.location.address}
                          </div>
                        </div>
                        <StatusBadge status={c.status} />
                      </div>

                      <p style={{ fontSize: '0.9rem', color: '#334155', margin: '10px 0' }}>{c.description}</p>
                      {c.statusHistory?.length > 0 && (
                        <div style={{ margin: '12px 0', padding: '10px 12px', background: '#f8fafc', borderRadius: '8px' }}>
                          <strong style={{ fontSize: '0.82rem' }}>Status timeline</strong>
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '8px' }}>
                            {c.statusHistory.map((entry, index) => (
                              <span key={`${entry._id || entry.timestamp}-${index}`} style={{ fontSize: '0.75rem', padding: '5px 8px', borderRadius: '6px', background: 'white', border: '1px solid #e2e8f0' }}>
                                {entry.status} · {entry.timestamp ? new Date(entry.timestamp).toLocaleString() : ''}
                                {entry.remark ? ` · ${entry.remark}` : ''}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                      {c.status === 'Resolved' && !c.feedback?.rating && (
                        <FeedbackForm complaintId={c._id} onSubmitted={fetchComplaints} />
                      )}
                      {c.feedback?.rating && (
                        <div style={{ fontSize: '0.85rem', color: '#64748b', margin: '8px 0' }}>
                          Your feedback: {'★'.repeat(c.feedback.rating)}{'☆'.repeat(5 - c.feedback.rating)}
                        </div>
                      )}
                      {c.remarks?.length > 0 && (
                        <div style={{ margin: '10px 0', padding: '10px', background: '#f8fafc', borderRadius: '8px' }}>
                          <strong style={{ fontSize: '0.82rem' }}>Officer remarks</strong>
                          {c.remarks.map((remark, index) => (
                            <p key={`${remark._id || remark.createdAt}-${index}`} style={{ fontSize: '0.8rem', color: '#475569', marginTop: '5px' }}>
                              {remark.authorName || 'Officer'}: {remark.text}
                            </p>
                          ))}
                        </div>
                      )}
                      {c.proofOfWork?.length > 0 && (
                        <div style={{ margin: '10px 0' }}>
                          <strong style={{ fontSize: '0.82rem' }}>Proof of work</strong>
                          <div style={{ display: 'flex', gap: '8px', marginTop: '6px', flexWrap: 'wrap' }}>
                            {c.proofOfWork.map((image, index) => (
                              <a key={image} href={`${API_ORIGIN}${image}`} target="_blank" rel="noreferrer">
                                <img src={`${API_ORIGIN}${image}`} crossOrigin="use-credentials" alt={`Work proof ${index + 1}`} style={{ width: 64, height: 64, borderRadius: 6, objectFit: 'cover' }} />
                              </a>
                            ))}
                          </div>
                        </div>
                      )}

                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', fontWeight: 600, color: '#64748b' }}>
                        <span>Resolution Progress</span>
                        <span>{`${c.progress ?? 0}%`}</span>
                      </div>
                      <div className="progress-bar-bg">
                        <div className="progress-bar-fill" style={{ width: `${c.progress ?? 0}%` }} />
                      </div>

                      {c.images && c.images.length > 0 && (
                        <div style={{ display: 'flex', gap: '8px', margin: '10px 0' }}>
                          {c.images.map((img, i) => (
                            <img key={i} src={`${API_ORIGIN}${img}`} alt="Issue" style={{ width: '64px', height: '64px', borderRadius: '6px', objectFit: 'cover' }} />
                          ))}
                        </div>
                      )}

                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '12px', borderTop: '1px solid #f1f5f9', paddingTop: '10px' }}>
                        <button
                          type="button"
                          onClick={() => setMapModal({ lat: c.location.latitude, lng: c.location.longitude, address: c.location.address, title: c.title })}
                          style={{ background: 'none', border: 'none', color: '#0d9488', fontSize: '0.85rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px', fontWeight: 600 }}
                        >
                          <MapPin size={14} /> View Location Pin
                        </button>

                        <div style={{ display: 'flex', gap: '10px' }}>
                          {c.status === 'Pending' && (
                            <>
                              <button type="button" onClick={() => handleEdit(c)} title="Edit complaint" style={{ background: 'none', border: 'none', color: '#2563eb', cursor: 'pointer' }}>
                                <Edit size={16} />
                              </button>
                              <button type="button" onClick={() => handleDelete(c._id)} title="Delete complaint" style={{ background: 'none', border: 'none', color: '#dc2626', cursor: 'pointer' }}>
                                <Trash2 size={16} />
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>

              <div>
                <div className="card">
                  <h3 className="card-title">Report Statistics</h3>
                  <p style={{ color: '#64748b', fontSize: '0.85rem', marginBottom: '1rem' }}>Your reporting activity overview</p>

                  <div style={{ marginBottom: '1rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', fontWeight: 600, marginBottom: '4px' }}>
                      <span>This Month</span>
                      <span>{thisMonthCount} reports</span>
                    </div>
                    <div className="progress-bar-bg">
                      <div className="progress-bar-fill" style={{ width: `${totalCount ? (thisMonthCount / totalCount) * 100 : 0}%`, background: '#2563eb' }} />
                    </div>
                  </div>

                  <div style={{ marginBottom: '1rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', fontWeight: 600, marginBottom: '4px' }}>
                      <span>Resolved</span>
                      <span>{completedCount} reports</span>
                    </div>
                    <div className="progress-bar-bg">
                      <div className="progress-bar-fill" style={{ width: `${totalCount ? (completedCount / totalCount) * 100 : 0}%`, background: '#10b981' }} />
                    </div>
                  </div>
                  <div style={{ color: '#64748b', fontSize: '0.85rem' }}>
                    All figures above are calculated from your complaints stored in the database.
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: CONTRACTORS */}
          {activeTab === 'contractors' && (
            <div className="card">
              <h3 className="card-title">Municipal Contractor Directory</h3>
              <p style={{ color: '#64748b', marginTop: '8px' }}>
                Contractor records are not yet connected to the CivicConnect database. This section is reserved for an administrator-managed directory; no sample contractor or licence information is presented as verified data.
              </p>
            </div>
          )}

          {/* TAB 4: ANALYTICS */}
          {activeTab === 'analytics' && (
            <div className="content-grid">
              <div className="card">
                <h3 className="card-title">Your Complaint Breakdown</h3>
                <p style={{ color: '#64748b', fontSize: '0.85rem', marginBottom: '1rem' }}>Calculated from your own submitted complaints.</p>
                {['Pending', 'In Progress', 'Resolved', 'Rejected'].map((status) => {
                  const count = complaints.filter((item) => item.status === status).length;
                  return (
                    <div key={status} style={{ marginBottom: '12px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '4px' }}>
                        <strong>{status}</strong>
                        <span>{count}</span>
                      </div>
                      <div className="progress-bar-bg">
                        <div className="progress-bar-fill" style={{ width: `${totalCount ? (count / totalCount) * 100 : 0}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="card">
                <h3 className="card-title">Your Civic Activity</h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '12px', marginTop: '1rem' }}>
                  <div><strong style={{ fontSize: '1.8rem' }}>{totalCount}</strong><p style={{ color: '#64748b' }}>Total reports</p></div>
                  <div><strong style={{ fontSize: '1.8rem' }}>{completedCount}</strong><p style={{ color: '#64748b' }}>Resolved</p></div>
                  <div><strong style={{ fontSize: '1.8rem' }}>{pendingCount}</strong><p style={{ color: '#64748b' }}>Pending</p></div>
                  <div><strong style={{ fontSize: '1.8rem' }}>{inProgressCount}</strong><p style={{ color: '#64748b' }}>In progress</p></div>
                </div>
                <p style={{ color: '#64748b', fontSize: '0.8rem', marginTop: '1rem' }}>Only records linked to your account are included.</p>
              </div>
            </div>
          )}

          {/* TAB 5: PROFILE */}
          {activeTab === 'profile' && (
            <div className="card" style={{ maxWidth: '600px' }}>
              <h3 className="card-title">Account & Profile Settings</h3>
              {profileMsg && <div style={{ padding: '10px', background: '#dcfce7', color: '#15803d', borderRadius: '6px', marginBottom: '1rem' }}>{profileMsg}</div>}

              <form onSubmit={handleSaveProfile}>
                <div style={{ marginBottom: '1rem' }}>
                  <label style={{ display: 'block', fontWeight: 600, fontSize: '0.85rem', marginBottom: '4px' }}>Full Name</label>
                  <input
                    type="text"
                    value={profileName}
                    onChange={(e) => setProfileName(e.target.value)}
                    required
                    style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
                  />
                </div>
                <div style={{ marginBottom: '1rem' }}>
                  <label style={{ display: 'block', fontWeight: 600, fontSize: '0.85rem', marginBottom: '4px' }}>Email Address (Read-Only)</label>
                  <input
                    type="email"
                    value={user?.email || ''}
                    disabled
                    style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', background: '#f1f5f9' }}
                  />
                </div>
                <div style={{ marginBottom: '1rem' }}>
                  <label style={{ display: 'block', fontWeight: 600, fontSize: '0.85rem', marginBottom: '4px' }}>Phone Number</label>
                  <input
                    type="text"
                    value={profilePhone}
                    onChange={(e) => setProfilePhone(e.target.value)}
                    style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
                  />
                </div>
                <div style={{ marginBottom: '1.5rem' }}>
                  <label style={{ display: 'block', fontWeight: 600, fontSize: '0.85rem', marginBottom: '4px' }}>City Location</label>
                  <input
                    type="text"
                    value={profileCity}
                    onChange={(e) => setProfileCity(e.target.value)}
                    style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
                  />
                </div>
                <button type="submit" className="btn-primary">Save Changes</button>
              </form>
            </div>
          )}
        </div>
      </div>

      {/* New Report Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h2 style={{ marginBottom: '1rem' }}>{editingId ? 'Edit Complaint' : 'File a New Issue Report'}</h2>
            <form onSubmit={handleSubmit}>
              <div style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', fontWeight: 600, fontSize: '0.85rem', marginBottom: '4px' }}>Report Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Severe Potholes near Rajindra Hospital Gate"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
                />
              </div>

              <div style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', fontWeight: 600, fontSize: '0.85rem', marginBottom: '4px' }}>Category</label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
                >
                  <option value="Roads">Roads & Infrastructure</option>
                  <option value="Waste Management">Waste Management</option>
                  <option value="Water Supply">Water Supply</option>
                  <option value="Electricity">Electricity</option>
                  <option value="Public Parks">Public Parks</option>
                  <option value="Amenities Petitions">Amenities Petitions</option>
                  <option value="Borewell & Watersupply">Borewell & Watersupply</option>
                  <option value="Bus Stand Maintenance">Bus Stand Maintenance</option>
                  <option value="Canal Cleaning">Canal Cleaning</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', fontWeight: 600, fontSize: '0.85rem', marginBottom: '4px' }}>Description</label>
                <textarea
                  required
                  rows="3"
                  placeholder="Provide complete details about the issue..."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
                />
              </div>

              <div style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', fontWeight: 600, fontSize: '0.85rem', marginBottom: '4px' }}>Quick-Fill Patiala Landmark</label>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '8px' }}>
                  {PATIALA_LANDMARKS.map((lm) => (
                    <button
                      key={lm.label}
                      type="button"
                      onClick={() =>
                        setFormData({
                          ...formData,
                          address: lm.address,
                          latitude: lm.lat,
                          longitude: lm.lng,
                        })
                      }
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px',
                        padding: '4px 10px',
                        borderRadius: '999px',
                        fontSize: '0.75rem',
                        fontWeight: 600,
                        border: '1px solid #cbd5e1',
                        background: formData.address === lm.address ? '#0d9488' : '#f8fafc',
                        color: formData.address === lm.address ? '#ffffff' : '#334155',
                        cursor: 'pointer',
                      }}
                    >
                      <Navigation size={11} /> {lm.label}
                    </button>
                  ))}
                </div>

                <label style={{ display: 'block', fontWeight: 600, fontSize: '0.85rem', marginBottom: '4px' }}>Address / Landmark</label>
                <input
                  type="text"
                  required
                  placeholder="Mall Road, opposite Rajindra Hospital Main Gate, Patiala"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
                />
              </div>

              <div style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', fontWeight: 600, fontSize: '0.85rem', marginBottom: '4px' }}>Select the actual complaint location on the map</label>
                <MapPicker
                  location={{ latitude: formData.latitude, longitude: formData.longitude }}
                  onLocationSelect={(pos) => setFormData({ ...formData, latitude: pos.lat, longitude: pos.lng })}
                />
              </div>

              {Number.isFinite(formData.latitude) && Number.isFinite(formData.longitude) && <WeatherWidget lat={formData.latitude} lng={formData.longitude} />}

              <div style={{ marginBottom: '1.5rem' }}>
                <label style={{ display: 'block', fontWeight: 600, fontSize: '0.85rem', marginBottom: '4px' }}>Upload Issue Photos (Multer Integration)</label>
                <input
                  type="file"
                  multiple
                  accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                  onChange={handleImageSelection}
                />
              </div>

              <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                <button type="button" className="btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn-primary" disabled={submitting}>
                  {submitting ? 'Submitting...' : 'Submit Report'}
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