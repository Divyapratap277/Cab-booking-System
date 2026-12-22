import { useEffect, useState, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { MapContainer, TileLayer, Marker, useMap } from 'react-leaflet';
import L from 'leaflet';
import AppShell from '../../components/layout/AppShell';
import RideStatusBadge from '../../components/ui/RideStatusBadge';
import RatingModal from '../../components/ui/RatingModal';
import PlaceName from '../../components/ui/PlaceName';
import { DRIVER_NAV } from '../../config/driverNav';
import {
  getCurrentRide,
  startRide,
  endRide,
  cancelRide,
  rateRider,
} from '../../api/driver.api';
import type { RideDto } from '../../types/ride.types';

delete (L.Icon.Default.prototype as unknown as Record<string, unknown>)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl:       'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl:     'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

const pickupIcon = L.divIcon({
  html: `<div style="width:14px;height:14px;border-radius:50%;background:#22c55e;border:3px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,.35)"></div>`,
  className: '', iconSize: [14, 14], iconAnchor: [7, 7],
});
const dropoffIcon = L.divIcon({
  html: `<div style="width:14px;height:14px;border-radius:50%;background:#ef4444;border:3px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,.35)"></div>`,
  className: '', iconSize: [14, 14], iconAnchor: [7, 7],
});

function MapFitBounds({ pickup, dropoff }: { pickup: [number, number]; dropoff: [number, number] }) {
  const map = useMap();
  useEffect(() => {
    map.fitBounds([pickup, dropoff], { padding: [48, 48] });
  }, [pickup, dropoff, map]);
  return null;
}

const otpSchema = z.object({
  otp: z.string().regex(/^\d{4}$/, 'OTP must be exactly 4 digits'),
});
type OtpForm = z.infer<typeof otpSchema>;

const POLL_MS = 5000;
const MAX_EMPTY_RETRIES = 3;

function initials(name: string) {
  return name.split(' ').slice(0, 2).map((w) => w[0]?.toUpperCase() ?? '').join('');
}

type PageState = 'loading' | 'active' | 'ended' | 'none';

export default function DriverActiveRidePage() {
  const navigate = useNavigate();

  const [ride, setRide]           = useState<RideDto | null>(null);
  const [pageState, setPageState] = useState<PageState>('loading');
  const [actionError, setActionError] = useState('');
  const [cancelling, setCancelling]   = useState(false);
  const [ending, setEnding]           = useState(false);

  const emptyRetries = useRef(0);
  const intervalRef  = useRef<ReturnType<typeof setInterval> | null>(null);

  const stopPolling = useCallback(() => {
    if (intervalRef.current) { clearInterval(intervalRef.current); intervalRef.current = null; }
  }, []);

  const { register, handleSubmit, setError: setOtpError, formState: { errors: otpErrors, isSubmitting: otpSubmitting } } =
    useForm<OtpForm>({ resolver: zodResolver(otpSchema) });

  const fetchRide = useCallback(async () => {
    try {
      const r = await getCurrentRide();
      emptyRetries.current = 0;
      setRide(r);
      setPageState('active');
    } catch {
      emptyRetries.current += 1;
      if (emptyRetries.current >= MAX_EMPTY_RETRIES) {
        stopPolling();
        setPageState((prev) => (prev === 'ended' ? 'ended' : 'none'));
      }
    }
  }, [stopPolling]);

  useEffect(() => {
    fetchRide();
    intervalRef.current = setInterval(fetchRide, POLL_MS);
    return () => stopPolling();
  }, []);

  useEffect(() => {
    if (pageState === 'ended' || pageState === 'none') stopPolling();
  }, [pageState, stopPolling]);


  const handleStartRide = async (values: OtpForm) => {
    if (!ride) return;
    setActionError('');
    try {
      const updated = await startRide(ride.id, { otp: values.otp });
      setRide(updated);
      setPageState('active');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to start ride';
      if (msg.toLowerCase().includes('otp') || msg.toLowerCase().includes('invalid')) {
        setOtpError('otp', { message: 'Invalid OTP — please check with the rider' });
      } else {
        setActionError(msg);
      }
    }
  };

  const handleEndRide = async () => {
    if (!ride) return;
    setEnding(true); setActionError('');
    try {
      const updated = await endRide(ride.id);
      setRide(updated);
      setPageState('ended');
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Failed to end ride');
    } finally {
      setEnding(false);
    }
  };

  const handleCancelRide = async () => {
    if (!ride) return;
    setCancelling(true); setActionError('');
    try {
      const updated = await cancelRide(ride.id);
      setRide(updated);
      setPageState('ended');
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Failed to cancel ride');
    } finally {
      setCancelling(false);
    }
  };

  const handleRateRider = async (rating: number) => {
    if (!ride) return;
    await rateRider({ rideId: ride.id, rating });
    navigate('/driver/dashboard');
  };

  const pickupCoords: [number, number] | null = ride
    ? [ride.pickUpLocation.coordinates[1], ride.pickUpLocation.coordinates[0]]
    : null;
  const dropoffCoords: [number, number] | null = ride
    ? [ride.dropOffLocation.coordinates[1], ride.dropOffLocation.coordinates[0]]
    : null;

  if (pageState === 'loading') {
    return (
      <AppShell brand="Cab Booking System" role="DRIVER" navItems={DRIVER_NAV} pageTitle="Active Ride">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 300 }}>
          <p style={{ color: '#6b7280', fontSize: 15 }}>Loading ride details…</p>
        </div>
      </AppShell>
    );
  }

  if (pageState === 'none') {
    return (
      <AppShell brand="Cab Booking System" role="DRIVER" navItems={DRIVER_NAV} pageTitle="Active Ride">
        <div className="card" style={{ maxWidth: 440, margin: '40px auto', textAlign: 'center', padding: '48px 24px' }}>
          <div style={{
            width: 56, height: 56, borderRadius: '50%', background: '#f3f4f6',
            display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px',
          }}>
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="2">
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
          </div>
          <p style={{ fontWeight: 600, fontSize: 16, color: '#111', margin: '0 0 8px' }}>No active ride</p>
          <p style={{ fontSize: 13, color: '#6b7280', margin: '0 0 24px' }}>
            Accept a ride from the dashboard to get started.
          </p>
          <button className="btn btn-primary" onClick={() => navigate('/driver/dashboard')}>
            Go to Dashboard
          </button>
        </div>
      </AppShell>
    );
  }

  if (!ride || !pickupCoords || !dropoffCoords) return null;

  const mapCenter: [number, number] = pickupCoords;

  return (
    <AppShell brand="Cab Booking System" role="DRIVER" navItems={DRIVER_NAV} pageTitle="Active Ride">

      <div className="card" style={{
        marginBottom: 20, display: 'flex', alignItems: 'center',
        justifyContent: 'space-between', flexWrap: 'wrap', gap: 12,
      }}>
        <div>
          <p style={{ margin: '0 0 4px', fontSize: 13, color: '#6b7280' }}>Ride #{ride.id}</p>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <RideStatusBadge status={ride.rideStatus} />
            <span style={{ fontSize: 13, color: '#6b7280' }}>
              {ride.rideStatus === 'CONFIRMED' && 'Heading to pickup — enter OTP to start'}
              {ride.rideStatus === 'ONGOING'   && 'Ride in progress — end when you arrive'}
              {ride.rideStatus === 'ENDED'     && 'Ride completed'}
              {ride.rideStatus === 'CANCELLED' && 'Ride was cancelled'}
            </span>
          </div>
        </div>
        <div style={{ fontSize: 22, fontWeight: 700, color: '#111' }}>
          ₹{ride.fare?.toFixed(0) ?? '—'}
        </div>
      </div>

      <div className="two-col" style={{ alignItems: 'flex-start' }}>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

          <div className="card">
            <p style={{ fontSize: 13, fontWeight: 600, color: '#6b7280', margin: '0 0 14px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Rider
            </p>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <div className="avatar" style={{ width: 44, height: 44, fontSize: 15, flexShrink: 0 }}>
                {initials(ride.rider?.user?.name ?? 'R')}
              </div>
              <div>
                <p style={{ margin: '0 0 2px', fontWeight: 600, fontSize: 15, color: '#111' }}>
                  {ride.rider?.user?.name ?? 'Rider'}
                </p>
                <p style={{ margin: 0, fontSize: 13, color: '#6b7280' }}>
                  {ride.rider?.rating != null ? `${ride.rider.rating.toFixed(1)} ★` : 'No rating yet'}
                  {' · '}{ride.paymentMethod}
                </p>
              </div>
            </div>
          </div>

          <div className="card">
            <p style={{ fontSize: 13, fontWeight: 600, color: '#6b7280', margin: '0 0 14px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Route
            </p>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
              <span className="route-dot-green" style={{ flexShrink: 0 }} />
              <span style={{ fontSize: 14, color: '#111', fontWeight: 500 }}>
                <PlaceName lat={pickupCoords[0]} lng={pickupCoords[1]} />
              </span>
            </div>
            <div style={{ paddingLeft: 4, marginBottom: 6 }}><div className="route-line" /></div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span className="route-dot-red" style={{ flexShrink: 0 }} />
              <span style={{ fontSize: 14, color: '#111', fontWeight: 500 }}>
                <PlaceName lat={dropoffCoords[0]} lng={dropoffCoords[1]} />
              </span>
            </div>
          </div>

          {ride.rideStatus === 'CONFIRMED' && (
            <div className="card">
              <p style={{ fontSize: 13, fontWeight: 600, color: '#6b7280', margin: '0 0 6px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Start Ride
              </p>
              <p style={{ fontSize: 13, color: '#6b7280', margin: '0 0 16px' }}>
                Ask the rider for their 4-digit OTP and enter it below to begin the trip.
              </p>
              <form onSubmit={handleSubmit(handleStartRide)} noValidate>
                <div className="form-group">
                  <label className="form-label">Rider OTP</label>
                  <input
                    {...register('otp')}
                    type="text"
                    inputMode="numeric"
                    maxLength={4}
                    placeholder="e.g. 4821"
                    className={`form-input${otpErrors.otp ? ' error' : ''}`}
                    style={{ letterSpacing: 6, fontSize: 20, fontWeight: 700, textAlign: 'center' }}
                    autoComplete="off"
                  />
                  {otpErrors.otp && (
                    <p className="form-error">{otpErrors.otp.message}</p>
                  )}
                </div>
                <button
                  type="submit"
                  className="btn btn-primary btn-full"
                  disabled={otpSubmitting}
                >
                  {otpSubmitting ? 'Starting ride…' : 'Start Ride'}
                </button>
              </form>

              <button
                className="btn btn-danger btn-full"
                style={{ marginTop: 10 }}
                onClick={handleCancelRide}
                disabled={cancelling || otpSubmitting}
              >
                {cancelling ? 'Cancelling…' : 'Cancel Ride'}
              </button>
            </div>
          )}

          {ride.rideStatus === 'ONGOING' && (
            <div className="card" style={{ textAlign: 'center', padding: '28px 24px' }}>
              <div style={{
                width: 52, height: 52, borderRadius: '50%', background: '#fef3c7',
                display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 14px',
              }}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#d97706" strokeWidth="2">
                  <circle cx="12" cy="12" r="10" />
                  <polyline points="12 6 12 12 16 14" />
                </svg>
              </div>
              <p style={{ fontWeight: 600, fontSize: 15, color: '#111', margin: '0 0 6px' }}>
                Ride in progress
              </p>
              <p style={{ fontSize: 13, color: '#6b7280', margin: '0 0 20px' }}>
                Click "End Ride" when you reach the drop-off location.
              </p>
              <button
                className="btn btn-primary btn-full"
                onClick={handleEndRide}
                disabled={ending}
              >
                {ending ? 'Ending ride…' : 'End Ride'}
              </button>
            </div>
          )}

          {(ride.rideStatus === 'ENDED' || ride.rideStatus === 'CANCELLED') && (
            <>
              <div className="card">
                <p style={{ fontSize: 13, fontWeight: 600, color: '#6b7280', margin: '0 0 14px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  Trip Summary
                </p>
                {[
                  { label: 'Vehicle type',  value: ride.vehicleType },
                  { label: 'Payment',       value: ride.paymentMethod },
                  { label: 'Fare earned',   value: `₹${ride.fare?.toFixed(0) ?? '—'}` },
                  ...(ride.startedAt ? [{ label: 'Started at', value: new Date(ride.startedAt).toLocaleTimeString() }] : []),
                  ...(ride.endedAt   ? [{ label: 'Ended at',   value: new Date(ride.endedAt).toLocaleTimeString()   }] : []),
                ].map(({ label, value }) => (
                  <div key={label} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 8 }}>
                    <span style={{ color: '#6b7280' }}>{label}</span>
                    <span style={{ fontWeight: 600, color: '#111' }}>{value}</span>
                  </div>
                ))}
              </div>

              <div style={{ display: 'flex', gap: 10 }}>
                <button className="btn btn-outline btn-full" onClick={() => navigate('/driver/dashboard')}>
                  Back to Dashboard
                </button>
                <button className="btn btn-ghost btn-full" onClick={() => navigate('/driver/history')}>
                  View History
                </button>
              </div>
            </>
          )}

          {ride.rideStatus === 'ENDED' && (
            <RatingModal
              title="Rate your rider"
              subtitle={`How was your trip with ${ride.rider?.user?.name ?? 'your rider'}?`}
              onSubmit={handleRateRider}
            />
          )}

          {actionError && (
            <div style={{ background: '#fee2e2', color: '#991b1b', fontSize: 13, padding: '10px 14px', borderRadius: 8 }}>
              {actionError}
            </div>
          )}
        </div>

        <div className="card" style={{ padding: 0, overflow: 'hidden', minHeight: 440 }}>
          <MapContainer
            center={mapCenter}
            zoom={13}
            style={{ width: '100%', height: '100%', minHeight: 440 }}
          >
            <TileLayer
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            />
            <MapFitBounds pickup={pickupCoords} dropoff={dropoffCoords} />
            <Marker position={pickupCoords}  icon={pickupIcon}  />
            <Marker position={dropoffCoords} icon={dropoffIcon} />
          </MapContainer>
        </div>

      </div>
    </AppShell>
  );
}
