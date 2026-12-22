interface StatCardProps {
  value: string | number;
  label: string;
  delta?: string;
  deltaType?: 'positive' | 'negative' | 'neutral';
}

export default function StatCard({ value, label, delta, deltaType = 'positive' }: StatCardProps) {
  return (
    <div className="stat-card">
      <div className="stat-value">{value}</div>
      <div className="stat-label">{label}</div>
      {delta && <div className={`stat-delta ${deltaType}`}>{delta}</div>}
    </div>
  );
}
