export default function RequestNotice({ loading = false, error = '', onRetry }) {
  if (loading) {
    return (
      <div role="status" aria-live="polite" style={{ padding: '12px 16px', marginBottom: '1rem', borderRadius: '8px', background: '#eff6ff', color: '#1d4ed8' }}>
        Loading the latest information...
      </div>
    );
  }

  if (!error) return null;

  return (
    <div role="alert" style={{ padding: '12px 16px', marginBottom: '1rem', borderRadius: '8px', background: '#fef2f2', color: '#b91c1c', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', flexWrap: 'wrap' }}>
      <span>{error}</span>
      {onRetry && (
        <button type="button" onClick={onRetry} style={{ border: '1px solid currentColor', borderRadius: '6px', padding: '6px 10px', background: 'white', color: 'inherit', cursor: 'pointer' }}>
          Try again
        </button>
      )}
    </div>
  );
}
