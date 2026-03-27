import Spinner from '../ui/Spinner';

export default function GenerateView({ profile, selectedJob, generating, result, error, onGenerate, onBack }) {
  function copyToClipboard() {
    navigator.clipboard.writeText(result).catch(() => {});
  }

  if (!selectedJob) {
    return (
      <div className="view-content">
        <h2 className="view-title">Generate Docs</h2>
        <p style={{ color: '#aaa', fontSize: 14 }}>
          Select a job from the Jobs tab to generate a tailored resume or cover letter.
        </p>
        <button className="btn-secondary" style={{ marginTop: 16 }} onClick={onBack}>
          Go to Jobs
        </button>
      </div>
    );
  }

  return (
    <div className="view-content">
      <button className="btn-link" onClick={onBack} style={{ marginBottom: 12, fontSize: 12 }}>
        ← Back to Jobs
      </button>

      <div className="job-summary">
        <p className="job-title">{selectedJob.title}</p>
        <p className="job-company">{selectedJob.company} · {selectedJob.location}</p>
      </div>

      {!profile ? (
        <p className="error-text">Complete your profile before generating documents.</p>
      ) : generating ? (
        <Spinner label="Artemis is writing…" />
      ) : result ? (
        <div style={{ marginTop: 16 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
            <span style={{ fontSize: 13, color: '#aaa' }}>Generated document</span>
            <button className="btn-secondary" style={{ padding: '4px 10px', fontSize: 12 }} onClick={copyToClipboard}>
              Copy
            </button>
          </div>
          <textarea
            className="result-textarea"
            readOnly
            value={result}
          />
          <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
            <button className="btn-primary" onClick={() => onGenerate('resume', selectedJob)}>
              Regenerate Resume
            </button>
            <button className="btn-secondary" onClick={() => onGenerate('cover_letter', selectedJob)}>
              Cover Letter
            </button>
          </div>
        </div>
      ) : (
        <div style={{ marginTop: 16, display: 'flex', flexDirection: 'column', gap: 10 }}>
          {error && <p className="error-text">{error}</p>}
          <button className="btn-primary" onClick={() => onGenerate('resume', selectedJob)}>
            Generate Resume
          </button>
          <button className="btn-secondary" onClick={() => onGenerate('cover_letter', selectedJob)}>
            Generate Cover Letter
          </button>
        </div>
      )}
    </div>
  );
}
