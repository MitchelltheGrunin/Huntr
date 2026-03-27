import { useState } from 'react';
import JobCard from '../ui/JobCard';
import Spinner from '../ui/Spinner';

export default function JobsView({ jobs, loading, onGenerate, onApply, onRefresh }) {
  const [refreshing, setRefreshing] = useState(false);
  const [refreshMsg, setRefreshMsg] = useState('');
  const [remoteOnly, setRemoteOnly] = useState(false);
  const [minSalary, setMinSalary] = useState(0);

  async function handleRefresh() {
    setRefreshing(true);
    setRefreshMsg('');
    try {
      const count = await onRefresh();
      setRefreshMsg(`Found ${count} job${count !== 1 ? 's' : ''}.`);
    } catch (e) {
      setRefreshMsg(e.message);
    } finally {
      setRefreshing(false);
    }
  }

  const filtered = jobs.filter((j) => {
    if (remoteOnly && !j.remote) return false;
    if (minSalary > 0 && j.salary_max && j.salary_max < minSalary) return false;
    return true;
  });

  return (
    <div className="view-content">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2 className="view-title" style={{ margin: 0 }}>Job Matches</h2>
        <button
          className="btn-secondary"
          style={{ padding: '6px 12px', fontSize: 12 }}
          onClick={handleRefresh}
          disabled={refreshing}
        >
          {refreshing ? '…' : 'Refresh'}
        </button>
      </div>

      {refreshMsg && (
        <p style={{ fontSize: 12, color: '#aaa', marginTop: 4 }}>{refreshMsg}</p>
      )}

      <div className="filter-bar">
        <label className="filter-toggle">
          <input
            type="checkbox"
            checked={remoteOnly}
            onChange={(e) => setRemoteOnly(e.target.checked)}
          />
          Remote only
        </label>
        <label className="filter-salary">
          Min salary: {minSalary > 0 ? `$${(minSalary / 1000).toFixed(0)}k` : 'any'}
          <input
            type="range"
            min={0}
            max={200000}
            step={10000}
            value={minSalary}
            onChange={(e) => setMinSalary(Number(e.target.value))}
          />
        </label>
      </div>

      {loading ? (
        <Spinner label="Loading jobs…" />
      ) : filtered.length === 0 ? (
        <div className="empty-state">
          <p>No jobs yet.</p>
          <p style={{ fontSize: 12, color: '#555', marginTop: 4 }}>
            Set your preferences in Settings, then tap Refresh.
          </p>
        </div>
      ) : (
        <div className="job-list">
          {filtered.map((job) => (
            <JobCard
              key={job.id}
              job={job}
              onGenerate={onGenerate}
              onApply={onApply}
            />
          ))}
        </div>
      )}
    </div>
  );
}
