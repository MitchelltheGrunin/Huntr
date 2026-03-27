import { useState } from 'react';
import FileUpload from '../ui/FileUpload';
import Spinner from '../ui/Spinner';
import { buildProfile } from '../../lib/profileBuilder';

export default function ProfileView({ profile, onSave }) {
  const [resumeText, setResumeText] = useState('');
  const [linkedinData, setLinkedinData] = useState(null);
  const [scraping, setScraping] = useState(false);
  const [scrapeStatus, setScrapeStatus] = useState('');
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState('');

  const merged = (resumeText || linkedinData)
    ? buildProfile(resumeText, linkedinData || {})
    : profile;

  async function handleScrapeLinkedIn() {
    setScraping(true);
    setScrapeStatus('');
    setErr('');
    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      if (!tab?.url?.includes('linkedin.com/in/')) {
        setErr('Navigate to your LinkedIn profile page first (linkedin.com/in/yourname).');
        return;
      }
      chrome.tabs.sendMessage(tab.id, { action: 'SCRAPE_LINKEDIN' }, (response) => {
        if (chrome.runtime.lastError) {
          setErr('Could not connect to LinkedIn page. Try refreshing it.');
          setScraping(false);
          return;
        }
        if (response?.success) {
          setLinkedinData(response.data);
          setScrapeStatus(`Scraped: ${response.data.name || 'profile'} — ${response.data.experience?.length || 0} roles, ${response.data.skills?.length || 0} skills`);
        } else {
          setErr(response?.error || 'Scrape failed.');
        }
        setScraping(false);
      });
    } catch (e) {
      setErr(e.message);
      setScraping(false);
    }
  }

  async function handleSave() {
    if (!merged) return;
    setSaving(true);
    setErr('');
    try {
      await onSave(merged);
    } catch (e) {
      setErr(e.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="view-content">
      <h2 className="view-title">Your Profile</h2>

      <section className="section">
        <h3 className="section-title">Resume</h3>
        <FileUpload onFileParsed={(text) => setResumeText(text)} />
      </section>

      <section className="section">
        <h3 className="section-title">LinkedIn</h3>
        {scraping ? (
          <Spinner label="Scraping LinkedIn..." />
        ) : (
          <button className="btn-secondary" style={{ width: '100%' }} onClick={handleScrapeLinkedIn}>
            Scrape My LinkedIn Profile
          </button>
        )}
        {scrapeStatus && <p className="status-text success">{scrapeStatus}</p>}
      </section>

      {err && <p className="error-text">{err}</p>}

      {merged && (
        <section className="section">
          <h3 className="section-title">Preview</h3>
          {merged.full_name && <p className="preview-name">{merged.full_name}</p>}
          {merged.skills?.length > 0 && (
            <div className="skills-list">
              {merged.skills.slice(0, 10).map((s) => (
                <span key={s} className="skill-chip">{s}</span>
              ))}
              {merged.skills.length > 10 && <span className="skill-chip muted">+{merged.skills.length - 10} more</span>}
            </div>
          )}
          {merged.experience?.length > 0 && (
            <p className="preview-meta">{merged.experience.length} role(s) · {merged.education?.length || 0} education entry(ies)</p>
          )}
        </section>
      )}

      <button
        className="btn-primary"
        style={{ marginTop: 16 }}
        onClick={handleSave}
        disabled={saving || !merged}
      >
        {saving ? 'Saving…' : 'Save Profile'}
      </button>
    </div>
  );
}
