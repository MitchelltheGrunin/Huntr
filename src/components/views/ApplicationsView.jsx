import Spinner from '../ui/Spinner';

export default function ApplicationsView({ applications, loading }) {
  function formatDate(iso) {
    if (!iso) return '';
    return new Date(iso).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
  }

  return (
    <div className="view-content">
      <h2 className="view-title">
        Applications
        {applications.length > 0 && (
          <span className="count-badge">{applications.length}</span>
        )}
      </h2>

      {loading ? (
        <Spinner label="Loading applications…" />
      ) : applications.length === 0 ? (
        <div className="empty-state">
          <p>No applications yet.</p>
          <p style={{ fontSize: 12, color: '#555', marginTop: 4 }}>
            Mark a job as applied from the Jobs tab to track it here.
          </p>
        </div>
      ) : (
        <div className="application-list">
          {applications.map((app) => (
            <div key={app.id} className="application-row">
              <div style={{ flex: 1, minWidth: 0 }}>
                <p className="app-title">{app.title}</p>
                <p className="app-company">{app.company}</p>
              </div>
              <div style={{ textAlign: 'right', flexShrink: 0 }}>
                <p className="app-date">{formatDate(app.applied_at)}</p>
                <span className="badge-applied">{app.status}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
