import { useState, useEffect, useContext, useMemo } from 'react';
import API, { API_ORIGIN } from '../api/axios';
import { AuthContext } from '../context/AuthContext';
import StatusBadge from '../components/StatusBadge';
import { validateImageFiles } from '../utils/validateImageFiles';
import RequestNotice from '../components/RequestNotice';
import MapModal from '../components/MapModal';
import { MapPin } from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';

export default function OfficerDashboard() {
  const { user, logout } = useContext(AuthContext);
  const [complaints, setComplaints] = useState([]);
  const [loadingComplaints, setLoadingComplaints] = useState(true);
  const [complaintError, setComplaintError] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [mapModal, setMapModal] = useState(null);
  const navigate = useNavigate();

  const [updatingId, setUpdatingId] = useState(null);
  const [newStatus, setNewStatus] = useState('');
  const [remarkText, setRemarkText] = useState('');
  const [proofFiles, setProofFiles] = useState([]);

  useEffect(() => {
    fetchOfficerComplaints();
  }, []);

  const fetchOfficerComplaints = async () => {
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
  };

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

  // Memoized calculations avoid repeating the same work on unrelated UI renders.
  const { total, pendingCount, inProgressCount, resolvedCount } = useMemo(() => ({
    total: complaints.length,
    pendingCount: complaints.filter((item) => item.status === 'Pending').length,
    inProgressCount: complaints.filter((item) => item.status === 'In Progress').length,
    resolvedCount: complaints.filter((item) => item.status === 'Resolved').length,
  }), [complaints]);

  const filteredComplaints = useMemo(() => {
    if (statusFilter === 'All') return complaints;
    return complaints.filter((item) => item.status === statusFilter);
  }, [complaints, statusFilter]);

  return (
    <div style={{ minHeight: '100vh', background: '#f4f6f9' }}>
      {/* Top Header matching Screenshot 2 */}
      <div style={{ background: '#1a42b8', color: 'white', padding: '0.75rem 2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2 style={{ fontSize: '1.25rem', fontWeight: 700 }}>Complaint Management</h2>
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px', fontSize: '0.9rem' }}>
          <Link to="/" style={{ color: 'white', textDecoration: 'none' }}>Home</Link>
          <Link to="/officer" style={{ color: 'white', textDecoration: 'none' }}>Dashboard</Link>
          <Link to="/officer" style={{ color: 'white', textDecoration: 'none' }}>Staff Portal</Link>
          <span style={{ fontWeight: 600 }}>{user?.department || 'Department Staff'}</span>
          <button onClick={handleLogout} style={{ background: '#ef4444', color: 'white', border: 'none', padding: '4px 12px', borderRadius: '4px', cursor: 'pointer', fontWeight: 600 }}>
            Logout
          </button>
        </div>
      </div>

      {/* Sub Header matching Screenshot 2 */}
      <div style={{ background: '#1e3a8a', color: 'white', padding: '1rem 2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '1.4rem', fontWeight: 700 }}>
            <span>📊</span> Staff Dashboard
          </div>
          <div style={{ fontSize: '0.85rem', color: '#93c5fd', marginTop: '2px' }}>{user?.department || 'Public Works Department'}</div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
          <span style={{ fontSize: '0.9rem' }}>{user?.department || 'Department Staff'}</span>
        </div>
      </div>

      <div style={{ padding: '2rem', maxWidth: '1200px', margin: '0 auto' }}>
        <RequestNotice loading={loadingComplaints} error={complaintError} onRetry={fetchOfficerComplaints} />
        {/* Metric Cards matching Screenshot 2 */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1.25rem', marginBottom: '1.5rem' }}>
          <div style={{ background: 'white', padding: '1.25rem', borderRadius: '8px', border: '1px solid #e2e8f0', textAlign: 'center' }}>
            <div style={{ fontSize: '2rem', fontWeight: 800, color: '#2563eb' }}>{total}</div>
            <div style={{ color: '#64748b', fontSize: '0.9rem', fontWeight: 600 }}>Total</div>
          </div>
          <div style={{ background: 'white', padding: '1.25rem', borderRadius: '8px', border: '1px solid #e2e8f0', textAlign: 'center' }}>
            <div style={{ fontSize: '2rem', fontWeight: 800, color: '#d97706' }}>{pendingCount}</div>
            <div style={{ color: '#64748b', fontSize: '0.9rem', fontWeight: 600 }}>Pending</div>
          </div>
          <div style={{ background: 'white', padding: '1.25rem', borderRadius: '8px', border: '1px solid #e2e8f0', textAlign: 'center' }}>
            <div style={{ fontSize: '2rem', fontWeight: 800, color: '#8b5cf6' }}>{inProgressCount}</div>
            <div style={{ color: '#64748b', fontSize: '0.9rem', fontWeight: 600 }}>In Progress</div>
          </div>
          <div style={{ background: 'white', padding: '1.25rem', borderRadius: '8px', border: '1px solid #e2e8f0', textAlign: 'center' }}>
            <div style={{ fontSize: '2rem', fontWeight: 800, color: '#10b981' }}>{resolvedCount}</div>
            <div style={{ color: '#64748b', fontSize: '0.9rem', fontWeight: 600 }}>Resolved</div>
          </div>
        </div>

        {/* Filter bar matching Screenshot 2 */}
        <div style={{ background: 'white', padding: '1rem', borderRadius: '8px', border: '1px solid #e2e8f0', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '15px' }}>
          <label style={{ fontWeight: 600, fontSize: '0.9rem' }}>Filter by Status:</label>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            style={{ padding: '6px 12px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
          >
            <option value="All">All</option>
            <option value="Pending">Pending</option>
            <option value="In Progress">In Progress</option>
            <option value="Resolved">Resolved</option>
            <option value="Rejected">Rejected</option>
          </select>
        </div>

        {/* Complaint Cards matching Screenshot 2 design */}
        <div>
          {filteredComplaints.length === 0 ? (
            <div style={{ background: 'white', padding: '2rem', borderRadius: '8px', textAlign: 'center', color: '#64748b' }}>
              No complaints assigned matching this status filter.
            </div>
          ) : (
            filteredComplaints.map((c) => (
              <div key={c._id} style={{ background: 'white', padding: '1.5rem', borderRadius: '8px', border: '1px solid #e2e8f0', marginBottom: '1rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                  <h3 style={{ fontSize: '1.2rem', fontWeight: 700, color: '#0f172a' }}>{c.title}</h3>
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
                    {c.proofOfWork.map((image, index) => <a key={image} href={`${API_ORIGIN}${image}`} target="_blank" rel="noreferrer"><img src={`${API_ORIGIN}${image}`} crossOrigin="use-credentials" alt={`Proof of work ${index + 1}`} style={{ width: 64, height: 64, objectFit: 'cover', borderRadius: 6 }} /></a>)}
                  </div>
                )}

                <div style={{ fontSize: '0.85rem', color: '#475569', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <MapPin size={16} color="#ef4444" />
                  <strong>Location:</strong>
                  <button
                    onClick={() => setMapModal({ lat: c.location.latitude, lng: c.location.longitude, address: c.location.address, title: c.title })}
                    style={{ color: '#2563eb', background: 'none', border: 'none', textDecoration: 'underline', cursor: 'pointer' }}
                  >
                    View on Map →
                  </button>
                </div>

                {/* Buttons matching Screenshot 2 */}
                <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
                  {c.status === 'Pending' && (
                    <>
                      <button
                        onClick={() => handleStatusUpdate(c._id, 'In Progress')}
                        style={{ background: '#e2e8f0', color: '#1e293b', border: '1px solid #cbd5e1', padding: '6px 14px', borderRadius: '4px', cursor: 'pointer', fontWeight: 600 }}
                      >
                        Start Working
                      </button>
                      <button
                        onClick={() => handleStatusUpdate(c._id, 'Rejected')}
                        style={{ background: '#e2e8f0', color: '#1e293b', border: '1px solid #cbd5e1', padding: '6px 14px', borderRadius: '4px', cursor: 'pointer', fontWeight: 600 }}
                      >
                        Reject
                      </button>
                    </>
                  )}

                  {c.status === 'In Progress' && (
                    <button
                      onClick={() => {
                        setUpdatingId(c._id);
                        setNewStatus('Resolved');
                      }}
                      style={{ background: '#e2e8f0', color: '#1e293b', border: '1px solid #cbd5e1', padding: '6px 14px', borderRadius: '4px', cursor: 'pointer', fontWeight: 600 }}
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
                        <button onClick={() => handleStatusUpdate(c._id)} className="btn-primary">Submit Resolution</button>
                        <button onClick={() => setUpdatingId(null)} className="btn-secondary">Cancel</button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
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
