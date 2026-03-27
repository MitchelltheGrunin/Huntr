export default function StatusBadge({ completeness = 0 }) {
  const color = completeness >= 70 ? '#4ade80' : completeness >= 40 ? '#facc15' : '#f87171';
  return (
    <div style={{ width: '100%' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
        <span style={{ fontSize: 12, color: '#aaa' }}>Profile completeness</span>
        <span style={{ fontSize: 12, color, fontWeight: 600 }}>{completeness}%</span>
      </div>
      <div style={{ height: 6, background: '#222', borderRadius: 4, overflow: 'hidden' }}>
        <div
          style={{
            height: '100%',
            width: `${completeness}%`,
            background: color,
            borderRadius: 4,
            transition: 'width 0.4s ease',
          }}
        />
      </div>
    </div>
  );
}
