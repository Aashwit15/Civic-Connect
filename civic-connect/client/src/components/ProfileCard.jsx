import { ShieldCheck, MapPin } from 'lucide-react';
import UserDetails from './UserDetails';

function ProfileCard({ name }) {
  return (
    <div>
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '8px',
          marginBottom: '6px',
        }}
      >
        <h2 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 700, color: '#0f172a' }}>
          My Profile
        </h2>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
              fontSize: '0.75rem',
              fontWeight: 600,
              color: '#0f766e',
              background: '#f0fdfa',
              border: '1px solid #99f6e4',
              padding: '3px 10px',
              borderRadius: '999px',
            }}
          >
            <ShieldCheck size={13} /> Verified Citizen
          </span>
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
              fontSize: '0.75rem',
              fontWeight: 600,
              color: '#475569',
              background: '#f8fafc',
              border: '1px solid #e2e8f0',
              padding: '3px 10px',
              borderRadius: '999px',
            }}
          >
            <MapPin size={13} color="#0d9488" /> Patiala Division
          </span>
        </div>
      </div>

      <UserDetails name={name} />
    </div>
  );
}

export default ProfileCard;