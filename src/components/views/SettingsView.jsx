import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';

export default function SettingsView({ profile, onSave }) {
  const [titles, setTitles] = useState('');
  const [locations, setLocations] = useState('');
  const [salaryMin, setSalaryMin] = useState('');
  const [salaryMax, setSalaryMax] = useState('');
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    if (!profile) return;
    setTitles((profile.preferred_job_titles || []).join(', '));
    setLocations((profile.preferred_locations || []).join(', '));
    setSalaryMin(profile.salary_min ?? '');
    setSalaryMax(profile.salary_max ?? '');
  }, [profile]);

  async function handleSave() {
    setSaving(true);
    setMsg('');
    try {
      await onSave({
        preferred_job_titles: titles.split(',').map((s) => s.trim()).filter(Boolean),
        preferred_locations: locations.split(',').map((s) => s.trim()).filter(Boolean),
        salary_min: salaryMin ? Number(salaryMin) : null,
        salary_max: salaryMax ? Number(salaryMax) : null,
      });
      setMsg('Preferences saved.');
    } catch (e) {
      setMsg(e.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleSignOut() {
    await supabase.auth.signOut();
  }

  async function handleFetchJobs() {
    setMsg('Searching for jobs…');
    chrome.runtime.sendMessage({ action: 'FETCH_JOBS' }, (res) => {
      if (chrome.runtime.lastError) {
        setMsg('Background worker unavailable. Reload the extension.');
        return;
      }
      setMsg(res?.success ? `Done — ${res.count} job(s) saved.` : (res?.error || 'Fetch failed.'));
    });
  }

  return (
    <div className="view-content">
      <h2 className="view-title">Settings</h2>

      <section className="section">
        <h3 className="section-title">Job Preferences</h3>
        <label className="field-label">Job titles (comma-separated)</label>
        <input
          className="field-input"
          value={titles}
          onChange={(e) => setTitles(e.target.value)}
          placeholder="e.g. Software Engineer, Frontend Developer"
        />
        <label className="field-label" style={{ marginTop: 10 }}>Preferred locations</label>
        <input
          className="field-input"
          value={locations}
          onChange={(e) => setLocations(e.target.value)}
          placeholder="e.g. New York, Remote"
        />
        <div style={{ display: 'flex', gap: 10, marginTop: 10 }}>
          <div style={{ flex: 1 }}>
            <label className="field-label">Min salary ($)</label>
            <input
              className="field-input"
              type="number"
              value={salaryMin}
              onChange={(e) => setSalaryMin(e.target.value)}
              placeholder="60000"
            />
          </div>
          <div style={{ flex: 1 }}>
            <label className="field-label">Max salary ($)</label>
            <input
              className="field-input"
              type="number"
              value={salaryMax}
              onChange={(e) => setSalaryMax(e.target.value)}
              placeholder="120000"
            />
          </div>
        </div>
        <button className="btn-primary" style={{ marginTop: 12 }} onClick={handleSave} disabled={saving}>
          {saving ? 'Saving…' : 'Save Preferences'}
        </button>
      </section>

      <section className="section">
        <h3 className="section-title">Job Search</h3>
        <button className="btn-secondary" style={{ width: '100%' }} onClick={handleFetchJobs}>
          Run Job Search Now
        </button>
      </section>

      {msg && <p style={{ fontSize: 12, color: '#aaa', marginTop: 8 }}>{msg}</p>}

      <div style={{ marginTop: 'auto', paddingTop: 24 }}>
        <button
          className="btn-secondary"
          style={{ width: '100%', color: '#f87171', borderColor: '#7f1d1d' }}
          onClick={handleSignOut}
        >
          Sign Out
        </button>
      </div>
    </div>
  );
}
