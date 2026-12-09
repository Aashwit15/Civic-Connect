const STATUS_STYLES = {
  Pending: { background: '#fef3c7', color: '#92400e' },
  'In Progress': { background: '#ede9fe', color: '#6d28d9' },
  Resolved: { background: '#d1fae5', color: '#047857' },
  Rejected: { background: '#fee2e2', color: '#b91c1c' },
};

export default function StatusBadge({ status }) {
  const style = STATUS_STYLES[status] || { background: '#e2e8f0', color: '#334155' };

  return (
    <span
      role="status"
      aria-label={`Complaint status: ${status}`}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        padding: '4px 16px',
        borderRadius: '16px',
        fontSize: '0.75rem',
        fontWeight: 800,
        background: style.background,
        color: style.color,
        textTransform: 'uppercase',
        whiteSpace: 'nowrap',
      }}
    >
      {status}
    </span>
  );
}
