import { useRef, useState } from 'react';
import { parseResume } from '../../lib/resumeParser';
import Spinner from './Spinner';

export default function FileUpload({ onFileParsed }) {
  const inputRef = useRef(null);
  const [dragging, setDragging] = useState(false);
  const [parsing, setParsing] = useState(false);
  const [fileName, setFileName] = useState('');
  const [err, setErr] = useState('');

  async function handleFile(file) {
    if (!file) return;
    setErr('');
    setFileName(file.name);
    setParsing(true);
    try {
      const text = await parseResume(file);
      onFileParsed(text, file.name);
    } catch (e) {
      setErr(e.message);
    } finally {
      setParsing(false);
    }
  }

  function onDrop(e) {
    e.preventDefault();
    setDragging(false);
    handleFile(e.dataTransfer.files[0]);
  }

  return (
    <div>
      <div
        className={`file-drop${dragging ? ' dragging' : ''}`}
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
      >
        {parsing ? (
          <Spinner label="Parsing resume..." />
        ) : (
          <>
            <span style={{ fontSize: 24 }}>📄</span>
            <span style={{ fontSize: 13, color: '#aaa', marginTop: 4 }}>
              {fileName || 'Drop PDF or DOCX, or click to browse'}
            </span>
          </>
        )}
      </div>
      {err && <p style={{ fontSize: 12, color: '#f87171', marginTop: 6 }}>{err}</p>}
      <input
        ref={inputRef}
        type="file"
        accept=".pdf,.docx"
        style={{ display: 'none' }}
        onChange={(e) => handleFile(e.target.files[0])}
      />
    </div>
  );
}
