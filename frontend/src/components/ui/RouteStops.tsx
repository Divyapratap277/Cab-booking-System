interface RouteStopsProps {
  pickup: string;
  dropoff: string;
}

export default function RouteStops({ pickup, dropoff }: RouteStopsProps) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <span className="route-dot-green" />
        <span style={{ fontSize: 14, color: '#111111', fontWeight: 500 }}>{pickup}</span>
      </div>
      <div style={{ paddingLeft: 4 }}>
        <div className="route-line" />
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <span className="route-dot-red" />
        <span style={{ fontSize: 14, color: '#111111', fontWeight: 500 }}>{dropoff}</span>
      </div>
    </div>
  );
}
