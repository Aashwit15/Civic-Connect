import { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { MapPin } from 'lucide-react';

export default function Register() {
  const [formData, setFormData] = useState({ name: '', email: '', password: '', phone: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { register } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await register(formData);
      navigate('/citizen');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const fieldStyle = { width: '100%', padding: '10px 12px', borderRadius: '6px', border: '1px solid #cbd5e1' };
  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexWrap: 'wrap', background: '#f8fafc' }}>
      <div style={{ flex: '1 1 320px', background: '#0f172a', color: 'white', padding: '3rem', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: '#0d9488', fontSize: '2rem', fontWeight: 'bold', marginBottom: '1.5rem' }}>
          <MapPin size={36} /> CivicConnect
        </div>
        <h1 style={{ fontSize: '2.5rem', fontWeight: '800', lineHeight: 1.2, marginBottom: '1rem' }}>Join the Civic Action Network</h1>
        <p style={{ color: '#94a3b8', fontSize: '1.1rem', maxWidth: '500px' }}>Create a citizen account to report public infrastructure issues and track municipal services in Patiala.</p>
      </div>
      <div style={{ flex: '1 1 360px', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem' }}>
        <div style={{ width: '100%', maxWidth: '450px', background: 'white', padding: '2.5rem', borderRadius: '12px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)', border: '1px solid #e2e8f0' }}>
          <h2 style={{ fontSize: '1.5rem', fontWeight: '700', marginBottom: '0.5rem', color: '#0f172a' }}>Create Citizen Account</h2>
          <p style={{ color: '#64748b', fontSize: '0.9rem', marginBottom: '1.5rem' }}>Officer and administrator accounts are created by an administrator.</p>
          {error && <div role="alert" style={{ padding: '10px', background: '#fee2e2', color: '#b91c1c', borderRadius: '6px', fontSize: '0.85rem', marginBottom: '1rem' }}>{error}</div>}
          <form onSubmit={handleSubmit}>
            <div style={{ marginBottom: '1rem' }}>
              <label>Full Name</label>
              <input style={fieldStyle} type="text" minLength="2" maxLength="80" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} required />
            </div>
            <div style={{ marginBottom: '1rem' }}>
              <label>Email Address</label>
              <input style={fieldStyle} type="email" maxLength="160" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} required />
            </div>
            <div style={{ marginBottom: '1rem' }}>
              <label>Password</label>
              <input style={fieldStyle} type="password" minLength="8" autoComplete="new-password" value={formData.password} onChange={(e) => setFormData({ ...formData, password: e.target.value })} required />
              <small style={{ color: '#64748b' }}>At least 8 characters, including a letter and a number.</small>
            </div>
            <div style={{ marginBottom: '1.5rem' }}>
              <label>Phone Number (optional)</label>
              <input style={fieldStyle} type="tel" maxLength="25" value={formData.phone} onChange={(e) => setFormData({ ...formData, phone: e.target.value })} />
            </div>
            <button disabled={submitting} type="submit" className="btn-primary" style={{ width: '100%', justifyContent: 'center', padding: '12px', opacity: submitting ? 0.7 : 1 }}>
              {submitting ? 'Creating account...' : 'Register as Citizen'}
            </button>
          </form>
          <p style={{ marginTop: '1.5rem', textAlign: 'center', fontSize: '0.9rem', color: '#64748b' }}>
            Already have an account? <Link to="/login" style={{ color: '#0d9488', fontWeight: 600 }}>Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
