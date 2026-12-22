import { useEffect, useState, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapContainer, TileLayer, Marker } from 'react-leaflet';
import L from 'leaflet';
import AppShell from '../../components/layout/AppShell';
import RideStatusBadge from '../../components/ui/RideStatusBadge';
import RatingModal from '../../components/ui/RatingModal';
import PlaceName from '../../components/ui/PlaceName';
import { RIDER_NAV } from '../../config/riderNav';
import { getCurrentRide, cancelRide, rateDriver, getAllMyRides } from '../../api/rider.api';
import { useRideStore } from '../../store/rideStore';
import type { RideDto } from '../../types/ride.types';

delete (L.Icon.Default.prototype as unknown as Record<string, unknown>)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl:       'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl:     'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

const POLL_MS = 5000;
const MAX_SEARCH_RETRIES = 24; 
const MAX_ENDED_RETRIES = 3;

function SearchingSpinner() {
  return (
    <div style={{ display: 'flex', justifyContent: 'center', gap: 8, padding: '28px 0' }}>
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          style={{
            width: 10, height: 10, borderRadius: '50%', background: '#111',
            animation: `bounce 1.2s ease-in-out ${i * 0.2}s infinite`,
          }}
        />
      ))}
      <style>{`@keyframes bounce{0%,80%,100%{transform:scale(0.6);opacity:.4}40%{transform:scale(1);opacity:1}}`}</style>
    </div>
  );
}

export default function RiderActiveRidePage() {
  const navigate = useNavigate();
  const { setCurrentRide, clearCurrentRide } = useRideStore();

  type PageState = 'loading' | 'searching' | 'active' | 'ended' | 'none';

  const [ride, setRide]           = useState<RideDto | null>(null);
  const [pageState, setPageState] = useState<PageState>('loading');
  const [cancelling, setCancelling] = useState(false);
  const [error, setError]           = useState('');

  const emptyRetries  = useRef(0);
  const hadActiveRide = useRef(false); // true once we received a CONFIRMED/ONGOING ride this session
  const intervalRef   = useRef<ReturnType<typeof setInterval> | null>(null);

  const stopPolling = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  const fetchRide = useCallback(async () => {
    try {
      const r = await getCurrentRide();
      emptyRetries.current = 0;
      hadActiveRide.current = true;
      setRide(r);
      setCurrentRide(r);
      setPageState('active');
    } catch {
      emptyRetries.current += 1;

      // Which limit applies depends on whether we ever had a live ride this session.
      // - hadActiveRide=true  → ride was CONFIRMED/ONGOING and now returns 404
      //   meaning the driver ended/cancelled it; give up quickly and check last ride.
      // - hadActiveRide=false → still waiting for a driver to accept (PENDING);
      //   keep searching much longer before giving up.
      const limit = hadActiveRide.current ? MAX_ENDED_RETRIES : MAX_SEARCH_RETRIES;

      if (emptyRetries.current >= limit) {
        stopPolling();

        if (hadActiveRide.current) {
          // Ride ended under us — fetch the latest ride to show summary + rating modal.
          try {
            const page = await getAllMyRides(0, 1);
            const latest = page.content[0];
            if (latest && (latest.rideStatus === 'ENDED' || latest.rideStatus === 'CANCELLED')) {
              setRide(latest);
              setCurrentRide(latest);
              setPageState('ended');
              return;
            }
          } catch { /* ignore */ }
        }

        setPageState('none');
      } else {
        setPageState('searching');
      }
    }
  }, [setCurrentRide, stopPolling]);

  useEffect(() => {
    fetchRide();
    intervalRef.current = setInterval(fetchRide, POLL_MS);
    return () => stopPolling();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // run once on mount — fetchRide/stopPolling are stable refs

  // Stop polling once we land in a terminal state
  useEffect(() => {
    if (pageState === 'ended' || pageState === 'none') {
      stopPolling();
    }
  }, [pageState, stopPolling]);

  const handleCancel = async () => {
    if (!ride) return;
    setCancelling(true); setError('');
    try {
      const cancelled = await cancelRide(ride.id);
      setRide(cancelled);
      setCurrentRide(cancelled);
      setPageState('ended');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Cancel failed');
    } finally {
      setCancelling(false);
    }
  };

  const handleRate = async (rating: number) => {
    if (!ride) return;
    await rateDriver({ rideId: ride.id, rating });
    // Clear the store after rating so next booking starts fresh.
    // RatingModal shows its "Thanks!" screen before calling this,
    // so we delay slightly to let the user see it.
    setTimeout(() => { clearCurrentRide(); navigate('/rider/dashboard'); }, 1500);
  };

  // ── Loading ─────────────────────────────────────────────────────────────────
  if (pageState === 'loading') {
    return (
      <AppShell brand="Cab Booking System" role="RIDER" navItems={RIDER_NAV} pageTitle="Active Ride">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 300 }}>
          <p style={{ color: '#6b7280', fontSize: 15 }}>Loading…</p>
        </div>
      </AppShell>
    );
  }

  // ── Searching — ride is PENDING, waiting for driver ─────────────────────────
  if (pageState === 'searching') {
    return (
      <AppShell brand="Cab Booking System" role="RIDER" navItems={RIDER_NAV} pageTitle="Active Ride">
        <div className="card" style={{ maxWidth: 480, margin: '40px auto', textAlign: 'center', padding: '40px 32px' }}>
          <div style={{
            width: 64, height: 64, borderRadius: '50%',
            background: '#f0fdf4', display: 'flex', alignItems: 'center',
            justifyContent: 'center', margin: '0 auto 20px',
          }}>
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#22c55e" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 17H3a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2h1l3-4h8l3 4h1a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2h-2" />
              <circle cx="7.5" cy="17.5" r="2.5" /><circle cx="16.5" cy="17.5" r="2.5" />
            </svg>
          </div>
          <h3 style={{ margin: '0 0 8px', fontWeight: 700, fontSize: 18, color: '#111' }}>
            Looking for a driver
          </h3>
          <p style={{ fontSize: 13, color: '#6b7280', margin: '0 0 4px' }}>
            Your ride request is live. A nearby driver will accept shortly.
          </p>
          <p style={{ fontSize: 12, color: '#9ca3af', margin: '0 0 4px' }}>
            Checking every 5 seconds…
          </p>
          <SearchingSpinner />
          <button
            className="btn btn-ghost btn-full"
            style={{ marginTop: 8 }}
            onClick={() => navigate('/rider/dashboard')}
          >
            Back to Dashboard
          </button>
        </div>
      </AppShell>
    );
  }

  // ── No active ride ──────────────────────────────────────────────────────────
  if (pageState === 'none') {
    return (
      <AppShell brand="Cab Booking System" role="RIDER" navItems={RIDER_NAV} pageTitle="Active Ride">
        <div className="card" style={{ textAlign: 'center', padding: '48px 24px', maxWidth: 440, margin: '40px auto' }}>
          <div style={{
            width: 56, height: 56, borderRadius: '50%', background: '#f3f4f6',
            display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px',
          }}>
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="2">
              <circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
          </div>
          <p style={{ fontWeight: 600, fontSize: 16, color: '#111', margin: '0 0 8px' }}>No active ride</p>
          <p style={{ fontSize: 13, color: '#6b7280', margin: '0 0 24px' }}>
            You don't have an ongoing ride right now.
          </p>
          <button className="btn btn-primary" onClick={() => navigate('/rider/dashboard')}>
            Book a Ride
          </button>
        </div>
      </AppShell>
    );
  }

  if (!ride) return null;

  const [pickLng, pickLat] = ride.pickUpLocation.coordinates;
  const [dropLng, dropLat] = ride.dropOffLocation.coordinates;

  return (
    <AppShell brand="Cab Booking System" role="RIDER" navItems={RIDER_NAV} pageTitle="Active Ride">

      {/* Status banner */}
      <div className="card" style={{ marginBottom: 20, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <p style={{ margin: '0 0 4px', fontSize: 13, color: '#6b7280' }}>Ride #{ride.id}</p>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <RideStatusBadge status={ride.rideStatus} />
            <span style={{ fontSize: 13, color: '#6b7280' }}>
              {ride.rideStatus === 'CONFIRMED' && 'Driver is on the way'}
              {ride.rideStatus === 'ONGOING'   && 'Your ride is in progress'}
              {ride.rideStatus === 'ENDED'     && 'Ride completed'}
              {ride.rideStatus === 'CANCELLED' && 'Ride was cancelled'}
            </span>
          </div>
        </div>
        <div style={{ fontSize: 22, fontWeight: 700, color: '#111' }}>₹{ride.fare?.toFixed(0) ?? '—'}</div>
      </div>

      <div className="two-col">
        {/* Left: details */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

          {/* Route */}
          <div className="card">
            <p style={{ fontSize: 13, fontWeight: 600, color: '#6b7280', margin: '0 0 14px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Route</p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span className="route-dot-green" />
                <span style={{ fontSize: 14, color: '#111', fontWeight: 500 }}>
                  <PlaceName lat={pickLat} lng={pickLng} />
                </span>
              </div>
              <div style={{ paddingLeft: 4 }}><div className="route-line" /></div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span className="route-dot-red" />
                <span style={{ fontSize: 14, color: '#111', fontWeight: 500 }}>
                  <PlaceName lat={dropLat} lng={dropLng} />
                </span>
              </div>
            </div>
          </div>

          {/* Driver info */}
          {ride.driver && (
            <div className="card">
              <p style={{ fontSize: 13, fontWeight: 600, color: '#6b7280', margin: '0 0 14px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Driver</p>
              <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <div className="avatar" style={{ width: 44, height: 44, fontSize: 15 }}>
                  {ride.driver.user.name.split(' ').map((w) => w[0]).join('').toUpperCase()}
                </div>
                <div>
                  <p style={{ margin: '0 0 2px', fontWeight: 600, fontSize: 15, color: '#111' }}>{ride.driver.user.name}</p>
                  <p style={{ margin: 0, fontSize: 13, color: '#6b7280' }}>
                    {ride.driver.vehicleDto?.model} · {ride.driver.vehicleDto?.vehicleType}
                    {' '}· {ride.driver.rating?.toFixed(1) ?? '—'} ★
                  </p>
                </div>
              </div>

              {ride.rideStatus === 'CONFIRMED' && ride.otp && (
                <div style={{
                  marginTop: 16,
                  background: '#f0fdf4', border: '1px solid #bbf7d0',
                  borderRadius: 10, padding: '14px 16px', textAlign: 'center',
                }}>
                  <p style={{ fontSize: 12, color: '#15803d', fontWeight: 600, margin: '0 0 6px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    Share this OTP with your driver to start the ride
                  </p>
                  <p style={{ fontSize: 32, fontWeight: 800, color: '#111', margin: 0, letterSpacing: 8 }}>
                    {ride.otp}
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Fare breakdown */}
          <div className="card">
            <p style={{ fontSize: 13, fontWeight: 600, color: '#6b7280', margin: '0 0 14px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Fare details</p>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
              <span style={{ fontSize: 13, color: '#6b7280' }}>Vehicle type</span>
              <span style={{ fontSize: 13, color: '#111' }}>{ride.vehicleType}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
              <span style={{ fontSize: 13, color: '#6b7280' }}>Payment</span>
              <span style={{ fontSize: 13, color: '#111' }}>{ride.paymentMethod}</span>
            </div>
            <div style={{ height: 1, background: '#f3f4f6', margin: '12px 0' }} />
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ fontSize: 14, fontWeight: 700, color: '#111' }}>Total</span>
              <span style={{ fontSize: 14, fontWeight: 700, color: '#111' }}>₹{ride.fare?.toFixed(0) ?? '—'}</span>
            </div>
          </div>

          {error && (
            <div style={{ background: '#fee2e2', color: '#991b1b', fontSize: 13, padding: '10px 14px', borderRadius: 8 }}>
              {error}
            </div>
          )}

          {ride.rideStatus === 'CONFIRMED' && (
            <button
              className="btn btn-danger btn-full"
              onClick={handleCancel}
              disabled={cancelling}
            >
              {cancelling ? 'Cancelling…' : 'Cancel Ride'}
            </button>
          )}

          {(ride.rideStatus === 'ENDED' || ride.rideStatus === 'CANCELLED') && (
            <div style={{ display: 'flex', gap: 10 }}>
              <button className="btn btn-outline btn-full" onClick={() => navigate('/rider/dashboard')}>
                Book another ride
              </button>
              <button className="btn btn-ghost btn-full" onClick={() => navigate('/rider/history')}>
                View history
              </button>
            </div>
          )}

          {ride.rideStatus === 'ENDED' && (
            <RatingModal
              title="Rate your driver"
              subtitle={`How was your ride with ${ride.driver?.user.name ?? 'your driver'}?`}
              onSubmit={handleRate}
            />
          )}
        </div>

        {/* Right: map */}
        <div className="card" style={{ padding: 0, overflow: 'hidden', minHeight: 380 }}>
          <MapContainer
            center={[pickLat, pickLng]}
            zoom={13}
            style={{ width: '100%', height: '100%', minHeight: 380 }}
          >
            <TileLayer
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              attribution='&copy; <a href="https://openstreetmap.org">OpenStreetMap</a>'
            />
            <Marker position={[pickLat, pickLng]} />
            <Marker position={[dropLat, dropLng]} />
          </MapContainer>
        </div>
      </div>
    </AppShell>
  );
}
