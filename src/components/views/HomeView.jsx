import StatusBadge from '../ui/StatusBadge';

function computeCompleteness(profile) {
  if (!profile) return 0;
  let score = 0;
  if (profile.full_name) score += 20;
  if (profile.skills?.length) score += 20;
  if (profile.experience?.length) score += 25;
  if (profile.education?.length) score += 15;
  if (profile.preferred_job_titles?.length) score += 10;
  if (profile.salary_min || profile.salary_max) score += 10;
  return score;
}

export default function HomeView({ profile, jobCount, onNavigate }) {
  const completeness = computeCompleteness(profile);

  return (
    <div className="view-content">
      <h2 className="view-title">Welcome to Artemis</h2>
      <p className="view-subtitle">Your AI-powered job hunt companion.</p>

      <div style={{ marginTop: 20 }}>
        <StatusBadge completeness={completeness} />
      </div>

      <div className="stat-row" style={{ marginTop: 20 }}>
        <div className="stat-card">
          <span className="stat-number">{jobCount}</span>
          <span className="stat-label">Jobs Available</span>
        </div>
      </div>

      <div style={{ marginTop: 24, display: 'flex', flexDirection: 'column', gap: 10 }}>
        <button className="btn-primary" onClick={() => onNavigate('profile')}>
          {profile ? 'Update Profile' : 'Set Up Profile'}
        </button>
        <button className="btn-secondary" onClick={() => onNavigate('jobs')}>
          Browse Jobs
        </button>
      </div>
    </div>
  );
}
