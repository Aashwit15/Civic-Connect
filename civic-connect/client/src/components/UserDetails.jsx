function UserDetails({ name }) {
  return (
    <div style={{ marginTop: '4px' }}>
      <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 700, color: '#0f172a' }}>
        Welcome, {name}!
      </h3>
      <p style={{ margin: '4px 0 0', fontSize: '0.84rem', color: '#64748b' }}>
        Track your filed civic complaints, monitor resolution progress, and submit location-pinned reports across Patiala.
      </p>
    </div>
  );
}

export default UserDetails;