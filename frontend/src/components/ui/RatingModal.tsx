import { useState } from 'react';

interface Props {
  title: string;
  subtitle?: string;
  onSubmit: (rating: number) => Promise<void>;
}

export default function RatingModal({ title, subtitle, onSubmit }: Props) {
  const [selected, setSelected] = useState(0);
  const [hovered, setHovered]   = useState(0);
  const [loading, setLoading]   = useState(false);
  const [done, setDone]         = useState(false);

  const handleSubmit = async () => {
    if (!selected) return;
    setLoading(true);
    try {
      await onSubmit(selected);
      setDone(true);
    } finally {
      setLoading(false);
    }
  };

  if (done) {
    return (
      <div className="card" style={{ textAlign: 'center', padding: '36px 24px' }}>
        <div style={{ fontSize: 40, marginBottom: 12 }}>🎉</div>
        <p style={{ fontWeight: 600, fontSize: 16, color: '#111', margin: '0 0 4px' }}>Thanks for your feedback!</p>
        <p style={{ fontSize: 13, color: '#6b7280', margin: 0 }}>Your rating has been submitted.</p>
      </div>
    );
  }

  return (
    <div className="card" style={{ textAlign: 'center', padding: '32px 24px' }}>
      <p style={{ fontWeight: 700, fontSize: 17, color: '#111', margin: '0 0 4px' }}>{title}</p>
      {subtitle && <p style={{ fontSize: 13, color: '#6b7280', margin: '0 0 24px' }}>{subtitle}</p>}

      <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginBottom: 24 }}>
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            onClick={() => setSelected(star)}
            onMouseEnter={() => setHovered(star)}
            onMouseLeave={() => setHovered(0)}
            style={{
              fontSize: 32,
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              color: star <= (hovered || selected) ? '#f59e0b' : '#d1d5db',
              transition: 'color 0.1s',
              padding: '0 2px',
            }}
          >
            ★
          </button>
        ))}
      </div>

      <button
        className="btn btn-primary btn-full"
        onClick={handleSubmit}
        disabled={!selected || loading}
      >
        {loading ? 'Submitting…' : `Submit Rating${selected ? ` (${selected}★)` : ''}`}
      </button>
    </div>
  );
}
