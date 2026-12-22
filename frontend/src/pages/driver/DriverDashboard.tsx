import { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, useMap } from 'react-leaflet';
import L from 'leaflet';
import { useDriverStore } from '../../store/driverStore';
import { useSse } from '../../hooks/useSse';
import { getMyProfile, setAvailability, updateLocation, acceptRide, getWallet } from '../../api/driver.api';
import type { PointDto } from '../../types/ride.types';
import AppShell from '../../components/layout/AppShell';
import PlaceName from '../../components/ui/PlaceName';
import { DRIVER_NAV } from '../../config/driverNav';

// ── Leaflet setup ─────────────────────────────────────────────────────────────
delete (L.Icon.Default.prototype as unknown as Record<string, unknown>)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl:       'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl:     'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

const pickupIcon = L.divIcon({
  html: `<div style="width:14px;height:14px;border-radius:50%;background:#22c55e;border:3px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,.35)"></div>`,
  className: '',
  iconSize: [14, 14],
  iconAnchor: [7, 7],
});

const dropoffIcon = L.divIcon({
  html: `<div style="width:14px;height:14px;border-radius:50%;background:#ef4444;border:3px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,.35)"></div>`,
  className: '',
  iconSize: [14, 14],
  iconAnchor: [7, 7],
});

// ── Fit map to both markers when a request arrives ────────────────────────────
function MapFitBounds({
  pickup,
  dropoff,
}: {
  pickup: [number, number] | null;
  dropoff: [number, number] | null;
}) {
  const map = useMap();
  useEffect(() => {
    if (pickup && dropoff) {
      map.fitBounds([pickup, dropoff], { padding: [48, 48] });
    } else if (pickup) {
      map.setView(pickup, 13);
    }
  }, [pickup, dropoff, map]);
  return null;
}

// ── Small helpers ─────────────────────────────────────────────────────────────
function VehicleTypeBadge({ type }: { type: string }) {
  const bg: Record<string, string> = { MINI: '#dbeafe', SEDAN: '#fef3c7', SUV: '#dcfce7' };
  return (
    <span style={{
      background: bg[type] ?? '#f3f4f6', color: '#374151',
      padding: '3px 10px', borderRadius: 9999, fontSize: 12, fontWeight: 600,
    }}>
      {type}
    </span>
  );
}

function initials(name: string) {
  return name.split(' ').slice(0, 2).map((w) => w[0]?.toUpperCase() ?? '').join('');
}

// ── Page ──────────────────────────────────────────────────────────────────────
export default function DriverDashboard() {
  const navigate = useNavigate();
  const { profile, incomingRequest, setProfile, clearIncomingRequest } = useDriverStore();

  // Start as false — will be set to real DB value after loadData() completes.
  // This prevents SSE from opening with a stale/old token before the fresh profile loads.
  const [available, setAvailable]         = useState(false);
  const [profileLoaded, setProfileLoaded] = useState(false);
  const [walletBalance, setWalletBalance] = useState<number | null>(null);
  const [toggling, setToggling]           = useState(false);
  const [accepting, setAccepting]         = useState(false);
  const [error, setError]                 = useState('');
  // Cached geolocation — obtained once and reused for toggle + updateLocation
  const [driverLocation, setDriverLocation] = useState<PointDto | null>(null);

  // SSE only runs once profile is loaded from API and driver is marked online in DB
  useSse(profileLoaded && available);

  // Get browser geolocation and return a PointDto, or null if denied/unavailable
  const getLocation = useCallback((): Promise<PointDto | null> => {
    return new Promise((resolve) => {
      if (!navigator.geolocation) { resolve(null); return; }
      navigator.geolocation.getCurrentPosition(
        (pos) => resolve({
          type: 'Point',
          coordinates: [pos.coords.longitude, pos.coords.latitude], // [lng, lat] — GeoJSON order
        }),
        () => resolve(null),
        { timeout: 8000 },
      );
    });
  }, []);

  // Load profile + wallet on mount, then push initial location to backend
  const loadData = useCallback(async () => {
    try {
      const [p, w] = await Promise.all([getMyProfile(), getWallet()]);
      setProfile(p);
      setAvailable(p.available);
      setWalletBalance(w.balance);
      setProfileLoaded(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load profile');
    }

    // Push initial location regardless of availability state
    const loc = await getLocation();
    if (loc) {
      setDriverLocation(loc);
      try { await updateLocation(loc); } catch { /* non-fatal */ }
    }
  }, [setProfile, getLocation]);

  useEffect(() => { loadData(); }, [loadData]);

  // ── Handlers ────────────────────────────────────────────────────────────────
  const handleToggle = async () => {
    setToggling(true);
    setError('');
    try {
      if (!available) {
        // Going online — location is required by backend
        let loc = driverLocation;
        if (!loc) {
          loc = await getLocation();
          if (loc) setDriverLocation(loc);
        }
        if (!loc) {
          setError('Location access is required to go online. Please allow location in your browser.');
          setToggling(false);
          return;
        }
        const updated = await setAvailability({ available: true, location: loc });
        setAvailable(updated.available);
        setProfile(updated);
      } else {
        // Going offline — no location needed
        const updated = await setAvailability({ available: false });
        setAvailable(updated.available);
        setProfile(updated);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update status');
    } finally {
      setToggling(false);
    }
  };

  const handleAccept = async () => {
    if (!incomingRequest?.id) return;
    setAccepting(true);
    setError('');
    try {
      await acceptRide(incomingRequest.id);
      clearIncomingRequest();
      navigate('/driver/ride');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to accept ride');
      setAccepting(false);
    }
  };

  // ── Derived map coords ([lat, lng] for Leaflet) ──────────────────────────────
  const pickupCoords: [number, number] | null = incomingRequest
    ? [incomingRequest.pickUpLocation.coordinates[1], incomingRequest.pickUpLocation.coordinates[0]]
    : null;
  const dropoffCoords: [number, number] | null = incomingRequest
    ? [incomingRequest.dropOffLocation.coordinates[1], incomingRequest.dropOffLocation.coordinates[0]]
    : null;

  const mapCenter: [number, number] = pickupCoords ?? [20.5937, 78.9629];

  // ── Render ───────────────────────────────────────────────────────────────────
  return (
    <AppShell
      brand="Cab Booking System"
      navItems={DRIVER_NAV}
      pageTitle="Driver Dashboard"
      topbarRight={
        <button
          className={`status-pill ${available ? 'online' : 'offline'}`}
          onClick={handleToggle}
          disabled={toggling}
        >
          <span className="pip" />
          {toggling ? 'Updating…' : available ? 'Online' : 'Offline'}
        </button>
      }
    >
      {error && (
        <div style={{ background: '#fee2e2', color: '#991b1b', fontSize: 13, padding: '10px 14px', borderRadius: 8, marginBottom: 16 }}>
          {error}
        </div>
      )}

      {/* ── Stats row ────────────────────────────────────────────────────────── */}
      <div className="stats-grid" style={{ marginBottom: 24 }}>

        <div className="stat-card">
          <div className="stat-label">Status</div>
          <div style={{ marginTop: 6 }}>
            <span className={`badge ${available ? 'badge-green' : 'badge-gray'}`}>
              {available ? 'Online' : 'Offline'}
            </span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-label">Wallet Balance</div>
          <div className="stat-value">
            {walletBalance != null ? `₹${walletBalance.toFixed(2)}` : '—'}
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-label">Your Rating</div>
          <div className="stat-value">
            {profile?.rating != null ? `${profile.rating.toFixed(1)} ★` : '—'}
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-label">Vehicle</div>
          <div style={{ marginTop: 6 }}>
            {profile?.vehicleDto ? (
              <>
                <div style={{ fontWeight: 600, fontSize: 14, color: '#111' }}>
                  {profile.vehicleDto.model}
                </div>
                <div style={{ fontSize: 12, color: '#6b7280', marginTop: 2, display: 'flex', alignItems: 'center', gap: 6 }}>
                  {profile.vehicleDto.vehicleId}
                  <VehicleTypeBadge type={profile.vehicleDto.vehicleType} />
                </div>
              </>
            ) : (
              <span style={{ fontSize: 13, color: '#9ca3af' }}>Not onboarded</span>
            )}
          </div>
        </div>
      </div>

      {/* ── Main two-column ──────────────────────────────────────────────────── */}
      <div className="two-col" style={{ alignItems: 'flex-start' }}>

        {/* Left panel */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

          {/* Offline state */}
          {!available && (
            <div className="card" style={{ textAlign: 'center', padding: '40px 24px' }}>
              <div style={{
                width: 60, height: 60, borderRadius: '50%',
                background: '#f3f4f6', display: 'flex', alignItems: 'center',
                justifyContent: 'center', margin: '0 auto 16px',
              }}>
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="2">
                  <path d="M18.364 5.636a9 9 0 1 1-12.728 0M12 2v10" />
                </svg>
              </div>
              <p style={{ fontWeight: 600, fontSize: 15, color: '#111', margin: '0 0 6px' }}>You are offline</p>
              <p style={{ fontSize: 13, color: '#6b7280', margin: '0 0 20px' }}>
                Go online to start receiving ride requests.
              </p>
              <button className="btn btn-primary" onClick={handleToggle} disabled={toggling}>
                {toggling ? 'Going online…' : 'Go Online'}
              </button>
            </div>
          )}

          {available && !incomingRequest && (
            <div className="card" style={{ textAlign: 'center', padding: '40px 24px' }}>
              <div style={{
                width: 60, height: 60, borderRadius: '50%',
                background: '#f0fdf4', display: 'flex', alignItems: 'center',
                justifyContent: 'center', margin: '0 auto 16px',
              }}>
                <div style={{
                  width: 20, height: 20, borderRadius: '50%', background: '#22c55e',
                  animation: 'driverPulse 1.8s ease-in-out infinite',
                }} />
              </div>
              <p style={{ fontWeight: 600, fontSize: 15, color: '#111', margin: '0 0 6px' }}>
                Waiting for a ride request
              </p>
              <p style={{ fontSize: 13, color: '#6b7280', margin: 0 }}>
                You will be notified as soon as a ride is assigned nearby.
              </p>
              <style>{`@keyframes driverPulse{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.5;transform:scale(1.25)}}`}</style>
            </div>
          )}

          {available && incomingRequest && (
            <div className="card" style={{ border: '2px solid #111', padding: '20px 22px' }}>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
                <div style={{ fontWeight: 700, fontSize: 16, color: '#111' }}>New Ride Request</div>
                <VehicleTypeBadge type={incomingRequest.vehicleType} />
              </div>

              <div style={{
                display: 'flex', alignItems: 'center', gap: 10,
                marginBottom: 16, paddingBottom: 16, borderBottom: '1px solid #f3f4f6',
              }}>
                <div className="avatar" style={{ width: 40, height: 40, fontSize: 14, flexShrink: 0 }}>
                  {initials(incomingRequest.rider?.user?.name ?? 'R')}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 600, fontSize: 14, color: '#111' }}>
                    {incomingRequest.rider?.user?.name ?? 'Rider'}
                  </div>
                  <div style={{ fontSize: 12, color: '#6b7280' }}>
                    {incomingRequest.rider?.rating != null
                      ? `${incomingRequest.rider.rating.toFixed(1)} ★`
                      : 'No rating yet'}
                  </div>
                </div>
                <div style={{ textAlign: 'right', flexShrink: 0 }}>
                  <div style={{ fontWeight: 700, fontSize: 20, color: '#111' }}>
                    {incomingRequest.fare != null ? `₹${incomingRequest.fare.toFixed(0)}` : '—'}
                  </div>
                  <div style={{ fontSize: 11, color: '#6b7280' }}>{incomingRequest.paymentMethod}</div>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 20 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div className="route-dot-green" style={{ flexShrink: 0 }} />
                  <span style={{ fontSize: 13, color: '#374151' }}>
                    {pickupCoords
                      ? <PlaceName lat={pickupCoords[0]} lng={pickupCoords[1]} fallback="Loading…" />
                      : '—'}
                  </span>
                </div>
                <div className="route-line" style={{ marginLeft: 4 }} />
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div className="route-dot-red" style={{ flexShrink: 0 }} />
                  <span style={{ fontSize: 13, color: '#374151' }}>
                    {dropoffCoords
                      ? <PlaceName lat={dropoffCoords[0]} lng={dropoffCoords[1]} fallback="Loading…" />
                      : '—'}
                  </span>
                </div>
              </div>

              <div style={{ display: 'flex', gap: 10 }}>
                <button
                  className="btn btn-primary"
                  style={{ flex: 1 }}
                  onClick={handleAccept}
                  disabled={accepting}
                >
                  {accepting ? 'Accepting…' : 'Accept Ride'}
                </button>
                <button
                  className="btn btn-ghost"
                  style={{ flex: 1 }}
                  onClick={clearIncomingRequest}
                  disabled={accepting}
                >
                  Ignore
                </button>
              </div>
            </div>
          )}

          {profile && (
            <div className="card">
              <div style={{ fontWeight: 600, fontSize: 14, color: '#111', marginBottom: 12 }}>
                Your Profile
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {[
                  { label: 'Name',     value: profile.user?.name },
                  { label: 'Email',    value: profile.user?.email },
                  ...(profile.vehicleDto ? [
                    { label: 'Vehicle ID', value: profile.vehicleDto.vehicleId },
                    { label: 'Model',      value: profile.vehicleDto.model },
                    { label: 'Type',       value: profile.vehicleDto.vehicleType },
                    { label: 'Capacity',   value: `${profile.vehicleDto.capacity} seats` },
                  ] : []),
                ].map(({ label, value }) => (
                  <div key={label} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
                    <span style={{ color: '#6b7280' }}>{label}</span>
                    <span style={{ fontWeight: 500, color: '#111' }}>{value ?? '—'}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <div style={{ height: 440 }}>
            <MapContainer
              center={mapCenter}
              zoom={pickupCoords ? 13 : 5}
              style={{ height: '100%', width: '100%' }}
              key={pickupCoords ? `${pickupCoords[0].toFixed(4)}-${pickupCoords[1].toFixed(4)}` : 'idle'}
            >
              <TileLayer
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
              />
              <MapFitBounds pickup={pickupCoords} dropoff={dropoffCoords} />
              {pickupCoords  && <Marker position={pickupCoords}  icon={pickupIcon}  />}
              {dropoffCoords && <Marker position={dropoffCoords} icon={dropoffIcon} />}
            </MapContainer>
          </div>
          {!incomingRequest && (
            <div style={{
              padding: '11px 16px', borderTop: '1px solid #e5e7eb',
              fontSize: 12, color: '#9ca3af', textAlign: 'center',
            }}>
              Map will show pickup &amp; dropoff when a request arrives
            </div>
          )}
        </div>

      </div>
    </AppShell>
  );
}
