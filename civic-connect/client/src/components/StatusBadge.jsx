const STATUS_STYLES = {
  Pending: { background: '#fef3c7', color: '#92400e', border: '#fde68a', dot: '#f59e0b' },
  'In Progress': { background: '#ede9fe', color: '#6d28d9', border: '#ddd6fe', dot: '#7c3aed' },
  Resolved: { background: '#d1fae5', color: '#047857', border: '#a7f3d0', dot: '#10b981' },
  Rejected: { background: '#fee2e2', color: '#b91c1c', border: '#fecaca', dot: '#ef4444' },
};

export default function StatusBadge({ status }) {
  const style = STATUS_STYLES[status] || {
    background: '#e2e8f0',
    color: '#334155',
    border: '#cbd5e1',
    dot: '#64748b',
  };

  return (
    <span
      role="status"
      aria-label={`Complaint status: ${status}`}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '6px',
        padding: '4px 14px',
        borderRadius: '999px',
        fontSize: '0.73rem',
        fontWeight: 800,
        letterSpacing: '0.03em',
        background: style.background,
        color: style.color,
        border: `1px solid ${style.border}`,
        textTransform: 'uppercase',
        whiteSpace: 'nowrap',
      }}
    >
      <span
        style={{
          width: '6px',
          height: '6px',
          borderRadius: '50%',
          backgroundColor: style.dot,
          flexShrink: 0,
        }}
      />
      {status}
    </span>
  );
}