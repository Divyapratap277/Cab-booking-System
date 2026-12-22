import { useState, useCallback, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  MapContainer, TileLayer, Marker, Polyline, useMap,
} from 'react-leaflet';
import L from 'leaflet';
import AppShell from '../../components/layout/AppShell';
import { RIDER_NAV } from '../../config/riderNav';
import { getFareEstimates, requestRide, getAllMyRides, getWallet } from '../../api/rider.api';
import { useRideStore } from '../../store/rideStore';
import { useAuthStore } from '../../store/authStore';
import type { PointDto, FareEstimateDto } from '../../types/ride.types';
import type { PaymentMethod } from '../../types/enum.types';
import type { VehicleType } from '../../types/driver.types';

delete (L.Icon.Default.prototype as unknown as Record<string, unknown>)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl:       'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl:     'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});
const pickupIcon = L.divIcon({
  className: '',
  html: `<svg width="40" height="40" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"
    style="filter:drop-shadow(0 2px 4px rgba(0,0,0,0.4))">
    <path d="M5 11.5l2-6h10l2 6" stroke="#111" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
    <rect x="3" y="11.5" width="18" height="7" rx="2" fill="#111" stroke="#111" stroke-width="1"/>
    <circle cx="7" cy="19.5" r="2" fill="#fff" stroke="#111" stroke-width="1"/>
    <circle cx="17" cy="19.5" r="2" fill="#fff" stroke="#111" stroke-width="1"/>
    <path d="M7 11.5h10" stroke="#fff" stroke-width="1" opacity="0.3"/>
    <rect x="6" y="6" width="5" height="4" rx="1" fill="#60a5fa" opacity="0.8"/>
    <rect x="13" y="6" width="5" height="4" rx="1" fill="#60a5fa" opacity="0.8"/>
    <rect x="3" y="13" width="3" height="2" rx="0.5" fill="#fbbf24"/>
    <rect x="18" y="13" width="3" height="2" rx="0.5" fill="#fbbf24"/>
  </svg>`,
  iconSize:   [40, 40],
  iconAnchor: [20, 20],
});
const dropoffIcon = L.divIcon({
  className: '',
  html: `<svg width="36" height="44" viewBox="0 0 36 44" fill="none" xmlns="http://www.w3.org/2000/svg"
    style="filter:drop-shadow(0 2px 4px rgba(0,0,0,0.35))">
    <line x1="6" y1="2" x2="6" y2="43" stroke="#111" stroke-width="2.5" stroke-linecap="round"/>
    <path d="M6 2 L30 8 L6 18 Z" fill="#ef4444"/>
    <path d="M6 2 L30 8 L6 18 Z" stroke="#c81e1e" stroke-width="0.5"/>
  </svg>`,
  iconSize:   [36, 44],
  iconAnchor: [6, 43],
});

interface LatLng { lat: number; lng: number; }
interface Place   { display_name: string; lat: string; lon: string; }

type Step = 'input' | 'estimates' | 'confirm';

function toPointDto(ll: LatLng): PointDto {
  return { type: 'Point', coordinates: [ll.lng, ll.lat] };
}

function MapFlyTo({ pickup, dropoff }: { pickup: LatLng | null; dropoff: LatLng | null }) {
  const map = useMap();
  useEffect(() => {
    if (pickup && dropoff) {
      map.fitBounds(
        [[pickup.lat, pickup.lng], [dropoff.lat, dropoff.lng]],
        { padding: [50, 50] },
      );
    } else if (pickup) {
      map.setView([pickup.lat, pickup.lng], 14);
    }
  }, [pickup, dropoff, map]);
  return null;
}

async function fetchOsrmRoute(from: LatLng, to: LatLng): Promise<[number, number][]> {
  const url =
    `https://router.project-osrm.org/route/v1/driving/` +
    `${from.lng},${from.lat};${to.lng},${to.lat}` +
    `?overview=full&geometries=geojson`;
  const res  = await fetch(url);
  const json = await res.json();
  if (json.code !== 'Ok' || !json.routes?.length) return [];
  // GeoJSON coords are [lng, lat] — flip to Leaflet's [lat, lng]
  return (json.routes[0].geometry.coordinates as [number, number][]).map(
    ([lng, lat]) => [lat, lng],
  );
}

interface LocationInputProps {
  value: string;
  placeholder: string;
  dotClass: 'route-dot-green' | 'route-dot-red';
  onSelect: (place: Place) => void;
  onChange: (v: string) => void;
}

function LocationInput({ value, placeholder, dotClass, onSelect, onChange }: LocationInputProps) {
  const [suggestions, setSuggestions] = useState<Place[]>([]);
  const [open, setOpen]               = useState(false);
  const debounceRef                   = useRef<ReturnType<typeof setTimeout> | null>(null);
  const wrapRef                       = useRef<HTMLDivElement>(null);

  // Close on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleChange = (text: string) => {
    onChange(text);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (text.length < 3) { setSuggestions([]); setOpen(false); return; }

    debounceRef.current = setTimeout(async () => {
      try {
        const res = await fetch(
          `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(text)}&limit=5`,
          { headers: { 'Accept-Language': 'en' } },
        );
        const data: Place[] = await res.json();
        setSuggestions(data);
        setOpen(data.length > 0);
      } catch {
        // ignore network errors in autocomplete
      }
    }, 350);
  };

  const handleSelect = (place: Place) => {
    onChange(place.display_name);
    onSelect(place);
    setSuggestions([]);
    setOpen(false);
  };

  return (
    <div ref={wrapRef} style={{ position: 'relative', flex: 1 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <span className={dotClass} style={{ flexShrink: 0 }} />
        <input
          type="text"
          value={value}
          placeholder={placeholder}
          className="form-input"
          style={{ flex: 1 }}
          onChange={(e) => handleChange(e.target.value)}
          onFocus={() => suggestions.length > 0 && setOpen(true)}
          autoComplete="off"
        />
      </div>

      {open && (
        <ul style={{
          position: 'absolute', top: 'calc(100% + 4px)', left: 26, right: 0,
          background: '#fff', border: '1px solid #e5e7eb', borderRadius: 10,
          boxShadow: '0 8px 24px rgb(0 0 0 / 0.10)', zIndex: 9999,
          margin: 0, padding: '4px 0', listStyle: 'none', maxHeight: 220, overflowY: 'auto',
        }}>
          {suggestions.map((s, i) => (
            <li
              key={i}
              onMouseDown={() => handleSelect(s)}
              style={{
                padding: '10px 14px', fontSize: 13, color: '#111', cursor: 'pointer',
                borderBottom: i < suggestions.length - 1 ? '1px solid #f3f4f6' : 'none',
              }}
              onMouseEnter={(e) => (e.currentTarget.style.background = '#f9fafb')}
              onMouseLeave={(e) => (e.currentTarget.style.background = '#fff')}
            >
              {s.display_name}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

const VEHICLE_META: Record<VehicleType, { label: string; seats: string; desc: string }> = {
  MINI:  { label: 'Mini',  seats: '3 seats', desc: 'Affordable, compact rides' },
  SEDAN: { label: 'Sedan', seats: '4 seats', desc: 'Comfortable everyday rides' },
  SUV:   { label: 'SUV',   seats: '6 seats', desc: 'Spacious rides for groups'  },
};

interface VehicleCardProps {
  type: VehicleType;
  fare: number;
  selected: boolean;
  onSelect: () => void;
}

function VehicleCard({ type, fare, selected, onSelect }: VehicleCardProps) {
  const meta = VEHICLE_META[type];
  return (
    <button
      onClick={onSelect}
      style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        width: '100%', padding: '14px 16px',
        border: `2px solid ${selected ? '#111' : '#e5e7eb'}`,
        borderRadius: 12, background: selected ? '#111' : '#fff',
        cursor: 'pointer', transition: 'all 0.15s', textAlign: 'left',
        marginBottom: 8,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
        <div style={{
          width: 52, height: 32,
          background: selected ? 'rgba(255,255,255,0.15)' : '#f3f4f6',
          borderRadius: 6,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          flexShrink: 0,
        }}>
          <svg viewBox="0 0 52 28" width="40" height="22" fill="none">
            {type === 'MINI' && (
              <>
                <rect x="6" y="10" width="36" height="12" rx="3" fill={selected ? '#fff' : '#6b7280'} />
                <rect x="12" y="4" width="22" height="10" rx="3" fill={selected ? '#e5e5e5' : '#9ca3af'} />
                <circle cx="14" cy="23" r="4" fill={selected ? '#fff' : '#374151'} />
                <circle cx="36" cy="23" r="4" fill={selected ? '#fff' : '#374151'} />
              </>
            )}
            {type === 'SEDAN' && (
              <>
                <rect x="4" y="11" width="40" height="11" rx="3" fill={selected ? '#fff' : '#6b7280'} />
                <rect x="10" y="4" width="26" height="11" rx="3" fill={selected ? '#e5e5e5' : '#9ca3af'} />
                <circle cx="13" cy="23" r="4" fill={selected ? '#fff' : '#374151'} />
                <circle cx="37" cy="23" r="4" fill={selected ? '#fff' : '#374151'} />
              </>
            )}
            {type === 'SUV' && (
              <>
                <rect x="3" y="9" width="44" height="13" rx="3" fill={selected ? '#fff' : '#6b7280'} />
                <rect x="8" y="3" width="32" height="10" rx="3" fill={selected ? '#e5e5e5' : '#9ca3af'} />
                <circle cx="13" cy="23" r="4" fill={selected ? '#fff' : '#374151'} />
                <circle cx="38" cy="23" r="4" fill={selected ? '#fff' : '#374151'} />
              </>
            )}
          </svg>
        </div>

        <div>
          <p style={{ margin: 0, fontWeight: 700, fontSize: 14, color: selected ? '#fff' : '#111' }}>
            {meta.label}
          </p>
          <p style={{ margin: '2px 0 0', fontSize: 12, color: selected ? '#ccc' : '#6b7280' }}>
            {meta.seats} · {meta.desc}
          </p>
        </div>
      </div>

      <div style={{ textAlign: 'right' }}>
        <p style={{ margin: 0, fontWeight: 700, fontSize: 16, color: selected ? '#fff' : '#111' }}>
          ₹{fare.toFixed(0)}
        </p>
        <p style={{ margin: '2px 0 0', fontSize: 11, color: selected ? '#ccc' : '#6b7280' }}>est. fare</p>
      </div>
    </button>
  );
}

export default function RiderDashboard() {
  const navigate = useNavigate();
  const user     = useAuthStore((s) => s.user);
  const { setFareEstimates, fareEstimates, clearCurrentRide } = useRideStore();

  const [step, setStep]     = useState<Step>('input');
  const [pickup, setPickup] = useState<LatLng | null>(null);
  const [dropoff, setDropoff] = useState<LatLng | null>(null);
  const [pickupText, setPickupText]   = useState('');
  const [dropoffText, setDropoffText] = useState('');
  const [vehicle, setVehicle]   = useState<VehicleType>('MINI');
  const [payment, setPayment]   = useState<PaymentMethod>('CASH');
  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState('');

  const [totalRides, setTotalRides]     = useState<number | null>(null);
  const [walletBalance, setWalletBalance] = useState<number | null>(null);
  const [routeCoords, setRouteCoords]   = useState<[number, number][]>([]);

  useEffect(() => {
    getAllMyRides(0, 1).then((p) => setTotalRides(p.totalElements)).catch(() => {});
    getWallet().then((w) => setWalletBalance(w.balance)).catch(() => {});
  }, []);

  useEffect(() => {
    if (!pickup || !dropoff) { setRouteCoords([]); return; }
    fetchOsrmRoute(pickup, dropoff).then(setRouteCoords).catch(() => {
      setRouteCoords([[pickup.lat, pickup.lng], [dropoff.lat, dropoff.lng]]);
    });
  }, [pickup, dropoff]);

  const greeting = (() => {
    const h = new Date().getHours();
    if (h < 12) return 'Good Morning';
    if (h < 17) return 'Good Afternoon';
    return 'Good Evening';
  })();

  const handleGetEstimates = async () => {
    if (!pickup || !dropoff) return;
    setLoading(true); setError('');
    try {
      const estimates = await getFareEstimates({
        pickupLoc:  toPointDto(pickup),
        dropoffLoc: toPointDto(dropoff),
      });
      setFareEstimates(estimates);
      if (estimates.length > 0) setVehicle(estimates[0].vehicleType);
      setStep('estimates');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to get estimates');
    } finally {
      setLoading(false);
    }
  };

  const handleBook = useCallback(async () => {
    if (!pickup || !dropoff) return;
    setLoading(true); setError('');
    try {
      if (payment === 'WALLET') {
        const fare = fareEstimates.find((f: FareEstimateDto) => f.vehicleType === vehicle)?.fare ?? 0;
        if (walletBalance == null || walletBalance < fare) {
          setError(
            `Insufficient wallet balance. You need ₹${fare.toFixed(0)} but have ₹${(walletBalance ?? 0).toFixed(2)}. Please top up your wallet.`,
          );
          setLoading(false);
          return;
        }
      }

      await requestRide({
        pickUpLocation:  toPointDto(pickup),
        dropOffLocation: toPointDto(dropoff),
        vehicleType:     vehicle,
        paymentMethod:   payment,
      });
      clearCurrentRide();
      navigate('/rider/ride');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Booking failed');
    } finally {
      setLoading(false);
    }
  }, [pickup, dropoff, vehicle, payment, navigate, fareEstimates, walletBalance]);

  const reset = () => {
    setPickup(null); setDropoff(null);
    setPickupText(''); setDropoffText('');
    setStep('input');
    setFareEstimates([]);
  };

  const chosenFare  = fareEstimates.find((f: FareEstimateDto) => f.vehicleType === vehicle);
  const mapCenter: [number, number] = pickup ? [pickup.lat, pickup.lng] : [20.5937, 78.9629];

  const canGetEstimates = !!pickup && !!dropoff && step === 'input';

  return (
    <AppShell brand="Cab Booking System" role="RIDER" navItems={RIDER_NAV} pageTitle={`${greeting}, ${user?.name?.split(' ')[0] ?? 'Rider'}!`}>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, marginBottom: 20 }}>
        <div className="stat-card">
          <div className="stat-value">{totalRides ?? '—'}</div>
          <div className="stat-label">Total rides</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">
            {walletBalance != null ? `₹${walletBalance.toFixed(2)}` : '—'}
          </div>
          <div className="stat-label">Wallet balance</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">4.8 ★</div>
          <div className="stat-label">Your rating</div>
        </div>
      </div>

      <div className="two-col">

        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>

          <div>
            <h3 style={{ margin: '0 0 2px', fontSize: 15, fontWeight: 600, color: '#111' }}>
              {step === 'input'     && 'Where are you going?'}
              {step === 'estimates' && 'Choose a ride'}
              {step === 'confirm'   && 'Confirm your ride'}
            </h3>
            <p style={{ margin: 0, fontSize: 13, color: '#6b7280' }}>
              {step === 'input'     && 'Search or click the map to set pickup & drop-off'}
              {step === 'estimates' && 'Select the vehicle type that suits you'}
              {step === 'confirm'   && 'Review details and confirm booking'}
            </p>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <LocationInput
              value={pickupText}
              placeholder="Pickup location"
              dotClass="route-dot-green"
              onChange={setPickupText}
              onSelect={(p) => setPickup({ lat: parseFloat(p.lat), lng: parseFloat(p.lon) })}
            />
            <div style={{ paddingLeft: 4 }}><div className="route-line" /></div>
            <LocationInput
              value={dropoffText}
              placeholder="Drop-off location"
              dotClass="route-dot-red"
              onChange={setDropoffText}
              onSelect={(p) => setDropoff({ lat: parseFloat(p.lat), lng: parseFloat(p.lon) })}
            />
          </div>

          {(step === 'estimates' || step === 'confirm') && fareEstimates.length > 0 && (
            <div>
              <p style={{ margin: '0 0 10px', fontSize: 12, fontWeight: 600, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Available rides
              </p>
              {fareEstimates.map((est: FareEstimateDto) => (
                <VehicleCard
                  key={est.vehicleType}
                  type={est.vehicleType}
                  fare={est.fare}
                  selected={vehicle === est.vehicleType}
                  onSelect={() => { setVehicle(est.vehicleType); setStep('confirm'); }}
                />
              ))}
            </div>
          )}

          {step === 'confirm' && (
            <div>
              <p style={{ margin: '0 0 8px', fontSize: 12, fontWeight: 600, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Payment method
              </p>
              <div style={{ display: 'flex', gap: 8 }}>
                {(['CASH', 'WALLET'] as PaymentMethod[]).map((m) => (
                  <button
                    key={m}
                    onClick={() => setPayment(m)}
                    style={{
                      flex: 1, padding: '10px 12px',
                      border: `2px solid ${payment === m ? '#111' : '#e5e7eb'}`,
                      borderRadius: 10,
                      background: payment === m ? '#111' : '#fff',
                      color: payment === m ? '#fff' : '#374151',
                      fontWeight: 600, fontSize: 13,
                      cursor: 'pointer', transition: 'all 0.15s',
                    }}
                  >
                    {m === 'CASH' ? 'Cash' : 'Wallet'}
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 'confirm' && chosenFare && (
            <div style={{ background: '#f9fafb', borderRadius: 10, padding: '14px 16px', border: '1px solid #e5e7eb' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                <span style={{ fontSize: 13, color: '#6b7280' }}>Vehicle</span>
                <span style={{ fontSize: 13, fontWeight: 600, color: '#111' }}>{VEHICLE_META[vehicle].label}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                <span style={{ fontSize: 13, color: '#6b7280' }}>Estimated fare</span>
                <span style={{ fontSize: 13, fontWeight: 600, color: '#111' }}>₹{chosenFare.fare.toFixed(0)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ fontSize: 13, color: '#6b7280' }}>Payment</span>
                <span style={{ fontSize: 13, color: '#111' }}>{payment === 'CASH' ? 'Cash' : 'Wallet'}</span>
              </div>
            </div>
          )}

          {error && (
            <div style={{ background: '#fee2e2', color: '#991b1b', fontSize: 13, padding: '10px 14px', borderRadius: 8 }}>
              {error}
            </div>
          )}

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {step === 'input' && (
              <button
                className="btn btn-primary btn-full"
                onClick={handleGetEstimates}
                disabled={!canGetEstimates || loading}
              >
                {loading ? 'Getting prices…' : 'See Prices'}
              </button>
            )}

            {step === 'confirm' && (
              <>
                <button
                  className="btn btn-primary btn-full"
                  onClick={handleBook}
                  disabled={loading}
                >
                  {loading ? 'Booking…' : `Book ${VEHICLE_META[vehicle].label} — ₹${chosenFare?.fare.toFixed(0) ?? '…'}`}
                </button>
                <button className="btn btn-ghost btn-full" onClick={() => setStep('estimates')}>
                  Back to rides
                </button>
              </>
            )}

            {(step === 'estimates' || step === 'confirm') && (
              <button className="btn btn-outline btn-full" onClick={reset}>
                Reset
              </button>
            )}
          </div>
        </div>

        <div className="card" style={{ padding: 0, overflow: 'hidden', minHeight: 460 }}>
          <MapContainer
            center={mapCenter}
            zoom={5}
            style={{ width: '100%', height: '100%', minHeight: 460 }}
          >
            <TileLayer
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              attribution='&copy; <a href="https://openstreetmap.org">OpenStreetMap</a>'
            />
            <MapFlyTo pickup={pickup} dropoff={dropoff} />
            {pickup  && <Marker position={[pickup.lat,  pickup.lng]}  icon={pickupIcon}  />}
            {dropoff && <Marker position={[dropoff.lat, dropoff.lng]} icon={dropoffIcon} />}
            {routeCoords.length >= 2 && (
              <Polyline positions={routeCoords} pathOptions={{ color: '#2563eb', weight: 4, opacity: 0.85 }} />
            )}
          </MapContainer>
        </div>
      </div>
    </AppShell>
  );
}
