export default function JobCard({ job, onGenerate, onApply }) {
  const score = job.match_score || 0;
  const scoreColor = score >= 70 ? '#4ade80' : score >= 40 ? '#facc15' : '#f87171';

  function formatSalary(min, max) {
    const k = (n) => n ? `$${Math.round(n / 1000)}k` : null;
    if (min && max) return `${k(min)} – ${k(max)}`;
    if (min) return `${k(min)}+`;
    if (max) return `up to ${k(max)}`;
    return null;
  }

  const salary = formatSalary(job.salary_min, job.salary_max);

  return (
    <div className="job-card">
      <div className="job-card-header">
        <div style={{ flex: 1, minWidth: 0 }}>
          <p className="job-title">{job.title}</p>
          <p className="job-company">{job.company}</p>
          <p className="job-meta">
            {job.location || 'Location N/A'}
            {job.remote && <span className="badge-remote">Remote</span>}
            {salary && <span style={{ marginLeft: 6, color: '#4ade80' }}>{salary}</span>}
          </p>
        </div>
        <div className="score-badge" style={{ color: scoreColor, borderColor: scoreColor }}>
          {score}%
        </div>
      </div>

      {job.description && (
        <p className="job-desc">{job.description.slice(0, 120)}…</p>
      )}

      <div className="job-actions">
        <button className="btn-secondary" onClick={() => onGenerate(job)}>
          Generate Docs
        </button>
        <button className="btn-apply" onClick={() => onApply(job)}>
          Mark Applied
        </button>
        {job.apply_url && (
          <a
            href={job.apply_url}
            target="_blank"
            rel="noreferrer"
            className="btn-link"
          >
            Apply ↗
          </a>
        )}
      </div>
    </div>
  );
}
