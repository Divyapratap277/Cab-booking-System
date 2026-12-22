interface Props {
  page: number;
  totalPages: number;
  onPrev: () => void;
  onNext: () => void;
  loading?: boolean;
}

export default function PaginationControls({ page, totalPages, onPrev, onNext, loading }: Props) {
  if (totalPages <= 1) return null;
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 10, marginTop: 16 }}>
      <button
        className="btn btn-outline btn-sm"
        onClick={onPrev}
        disabled={page === 0 || loading}
      >
        ← Prev
      </button>
      <span style={{ fontSize: 13, color: '#6b7280' }}>
        Page {page + 1} of {totalPages}
      </span>
      <button
        className="btn btn-outline btn-sm"
        onClick={onNext}
        disabled={page >= totalPages - 1 || loading}
      >
        Next →
      </button>
    </div>
  );
}
