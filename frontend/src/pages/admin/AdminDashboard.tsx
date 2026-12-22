import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import AppShell from '../../components/layout/AppShell';
import { ADMIN_NAV } from '../../config/adminNav';
import {
  getRevenue, getDrivers, getRiders, getRides,
  searchDriver, searchRider,
} from '../../api/admin.api';
import type { DriverDto } from '../../types/driver.types';
import type { RiderDto } from '../../types/rider.types';

// ── Small stat card ───────────────────────────────────────────────────────────
function StatCard({
  label, value, sub, accent,
}: {
  label: string;
  value: string | number | null;
  sub?: string;
  accent?: string;
}) {
  return (
    <div className="stat-card">
      <div className="stat-label">{label}</div>
      <div className="stat-value" style={accent ? { color: accent } : undefined}>
        {value ?? '—'}
      </div>
      {sub && <div className="stat-delta neutral">{sub}</div>}
    </div>
  );
}

// ── Quick-link card ───────────────────────────────────────────────────────────
function QuickLink({
  to, title, desc, count,
}: {
  to: string;
  title: string;
  desc: string;
  count: number | null;
}) {
  return (
    <Link to={to} style={{ textDecoration: 'none' }}>
      <div className="card" style={{
        cursor: 'pointer', transition: 'box-shadow 0.15s',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12,
      }}
        onMouseEnter={(e) => (e.currentTarget.style.boxShadow = '0 4px 16px rgba(0,0,0,0.10)')}
        onMouseLeave={(e) => (e.currentTarget.style.boxShadow = '')}
      >
        <div>
          <p style={{ margin: '0 0 4px', fontWeight: 700, fontSize: 15, color: '#111' }}>{title}</p>
          <p style={{ margin: 0, fontSize: 13, color: '#6b7280' }}>{desc}</p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
          {count != null && (
            <span style={{
              background: '#f3f4f6', color: '#374151',
              borderRadius: 9999, padding: '2px 12px',
              fontSize: 13, fontWeight: 700,
            }}>
              {count}
            </span>
          )}
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="2">
            <polyline points="9 18 15 12 9 6" />
          </svg>
        </div>
      </div>
    </Link>
  );
}

// ── Search result card ────────────────────────────────────────────────────────
function DriverResult({ d }: { d: DriverDto }) {
  return (
    <div style={{
      border: '1px solid #e5e7eb', borderRadius: 12, padding: '16px 18px',
      display: 'flex', flexDirection: 'column', gap: 8,
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <div className="avatar" style={{ width: 40, height: 40, fontSize: 14, flexShrink: 0 }}>
          {d.user?.name?.split(' ').slice(0, 2).map((w) => w[0]).join('').toUpperCase()}
        </div>
        <div>
          <p style={{ margin: 0, fontWeight: 700, fontSize: 14, color: '#111' }}>{d.user?.name}</p>
          <p style={{ margin: 0, fontSize: 13, color: '#6b7280' }}>{d.user?.email}</p>
        </div>
        <span className={`badge ${d.available ? 'badge-green' : 'badge-gray'}`} style={{ marginLeft: 'auto' }}>
          {d.available ? 'Online' : 'Offline'}
        </span>
      </div>
      {(d.vehicleDto ?? d.vehicle) && (
        <div style={{ display: 'flex', gap: 16, fontSize: 13, color: '#374151', paddingTop: 8, borderTop: '1px solid #f3f4f6' }}>
          <span><span style={{ color: '#9ca3af' }}>Vehicle: </span>{(d.vehicleDto ?? d.vehicle)!.model}</span>
          <span><span style={{ color: '#9ca3af' }}>Type: </span>{(d.vehicleDto ?? d.vehicle)!.vehicleType}</span>
          <span><span style={{ color: '#9ca3af' }}>ID: </span>{(d.vehicleDto ?? d.vehicle)!.vehicleId}</span>
          <span><span style={{ color: '#9ca3af' }}>Rating: </span>{d.rating?.toFixed(1) ?? '—'} ★</span>
        </div>
      )}
    </div>
  );
}

function RiderResult({ r }: { r: RiderDto }) {
  return (
    <div style={{
      border: '1px solid #e5e7eb', borderRadius: 12, padding: '16px 18px',
      display: 'flex', alignItems: 'center', gap: 12,
    }}>
      <div className="avatar" style={{ width: 40, height: 40, fontSize: 14, flexShrink: 0 }}>
        {r.user?.name?.split(' ').slice(0, 2).map((w) => w[0]).join('').toUpperCase()}
      </div>
      <div>
        <p style={{ margin: 0, fontWeight: 700, fontSize: 14, color: '#111' }}>{r.user?.name}</p>
        <p style={{ margin: 0, fontSize: 13, color: '#6b7280' }}>{r.user?.email}</p>
      </div>
      <span style={{ marginLeft: 'auto', fontSize: 13, color: '#374151', fontWeight: 600 }}>
        {r.rating?.toFixed(1) ?? '—'} ★
      </span>
    </div>
  );
}

// ── Page ──────────────────────────────────────────────────────────────────────
export default function AdminDashboard() {
  const [revenue, setRevenue]         = useState<number | null>(null);
  const [driverCount, setDriverCount] = useState<number | null>(null);
  const [riderCount, setRiderCount]   = useState<number | null>(null);
  const [rideCount, setRideCount]     = useState<number | null>(null);
  const [statsLoading, setStatsLoading] = useState(true);

  const [searchType, setSearchType]   = useState<'driver' | 'rider'>('driver');
  const [searchEmail, setSearchEmail] = useState('');
  const [searching, setSearching]     = useState(false);
  const [searchError, setSearchError] = useState('');
  const [driverResult, setDriverResult] = useState<DriverDto | null>(null);
  const [riderResult, setRiderResult]   = useState<RiderDto | null>(null);

  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setStatsLoading(true);
    Promise.all([
      getRevenue(),
      getDrivers(0, 1),
      getRiders(0, 1),
      getRides(0, 1),
    ]).then(([rev, drivers, riders, rides]) => {
      setRevenue(rev);
      setDriverCount(drivers.totalElements);
      setRiderCount(riders.totalElements);
      setRideCount(rides.totalElements);
    }).catch(() => {}).finally(() => setStatsLoading(false));
  }, []);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    const email = searchEmail.trim();
    if (!email) return;
    setSearching(true);
    setSearchError('');
    setDriverResult(null);
    setRiderResult(null);
    try {
      if (searchType === 'driver') {
        const d = await searchDriver(email);
        setDriverResult(d);
      } else {
        const r = await searchRider(email);
        setRiderResult(r);
      }
    } catch (err) {
      setSearchError(err instanceof Error ? err.message : `${searchType === 'driver' ? 'Driver' : 'Rider'} not found`);
    } finally {
      setSearching(false);
    }
  };

  const clearSearch = () => {
    setSearchEmail('');
    setSearchError('');
    setDriverResult(null);
    setRiderResult(null);
    inputRef.current?.focus();
  };

  return (
    <AppShell brand="Cab Booking System" role="ADMIN" navItems={ADMIN_NAV} pageTitle="Admin Dashboard">

      {/* ── Stats ──────────────────────────────────────────────────────────── */}
      <div className="stats-grid" style={{ marginBottom: 24 }}>
        <StatCard
          label="Platform Revenue"
          value={statsLoading ? '—' : revenue != null ? `₹${revenue.toFixed(0)}` : '₹0'}
          sub="All completed rides"
          accent="#16a34a"
        />
        <StatCard
          label="Total Drivers"
          value={statsLoading ? '—' : driverCount}
          sub="Registered drivers"
        />
        <StatCard
          label="Total Riders"
          value={statsLoading ? '—' : riderCount}
          sub="Registered riders"
        />
        <StatCard
          label="Total Rides"
          value={statsLoading ? '—' : rideCount}
          sub="All time"
        />
      </div>

      <div className="two-col" style={{ alignItems: 'flex-start' }}>

        {/* ── Left: Search ───────────────────────────────────────────────────── */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="card">
            <p style={{ fontSize: 13, fontWeight: 600, color: '#6b7280', margin: '0 0 16px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Quick Search
            </p>

            {/* Type toggle */}
            <div style={{ display: 'flex', gap: 8, marginBottom: 14 }}>
              {(['driver', 'rider'] as const).map((t) => (
                <button
                  key={t}
                  onClick={() => { setSearchType(t); clearSearch(); }}
                  style={{
                    flex: 1, padding: '8px 0', borderRadius: 8, fontWeight: 600, fontSize: 13,
                    border: `2px solid ${searchType === t ? '#111' : '#e5e7eb'}`,
                    background: searchType === t ? '#111' : '#fff',
                    color: searchType === t ? '#fff' : '#374151',
                    cursor: 'pointer', transition: 'all 0.15s',
                    textTransform: 'capitalize',
                  }}
                >
                  {t}
                </button>
              ))}
            </div>

            {/* Search form */}
            <form onSubmit={handleSearch} noValidate>
              <div style={{ display: 'flex', gap: 8 }}>
                <input
                  ref={inputRef}
                  type="email"
                  value={searchEmail}
                  onChange={(e) => setSearchEmail(e.target.value)}
                  placeholder={`Search ${searchType} by email…`}
                  className="form-input"
                  style={{ flex: 1 }}
                />
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={searching || !searchEmail.trim()}
                  style={{ flexShrink: 0 }}
                >
                  {searching ? '…' : 'Search'}
                </button>
              </div>
            </form>

            {/* Error */}
            {searchError && (
              <div style={{ marginTop: 12, background: '#fee2e2', color: '#991b1b', fontSize: 13, padding: '10px 14px', borderRadius: 8 }}>
                {searchError}
              </div>
            )}

            {/* Result */}
            {driverResult && (
              <div style={{ marginTop: 14 }}>
                <p style={{ fontSize: 12, color: '#9ca3af', margin: '0 0 8px', fontWeight: 600, textTransform: 'uppercase' }}>Result</p>
                <DriverResult d={driverResult} />
              </div>
            )}
            {riderResult && (
              <div style={{ marginTop: 14 }}>
                <p style={{ fontSize: 12, color: '#9ca3af', margin: '0 0 8px', fontWeight: 600, textTransform: 'uppercase' }}>Result</p>
                <RiderResult r={riderResult} />
              </div>
            )}
          </div>

          {/* ── Platform summary card ─────────────────────────────────────────── */}
          <div className="card">
            <p style={{ fontSize: 13, fontWeight: 600, color: '#6b7280', margin: '0 0 14px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Platform Summary
            </p>
            {[
              { label: 'Total Revenue',  value: revenue != null ? `₹${revenue.toFixed(2)}` : '—' },
              { label: 'Total Drivers',  value: driverCount ?? '—' },
              { label: 'Total Riders',   value: riderCount  ?? '—' },
              { label: 'Total Rides',    value: rideCount   ?? '—' },
              { label: 'Avg. Revenue / Ride', value: (revenue != null && rideCount) ? `₹${(revenue / rideCount).toFixed(0)}` : '—' },
            ].map(({ label, value }) => (
              <div key={label} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, padding: '10px 0', borderBottom: '1px solid #f3f4f6' }}>
                <span style={{ color: '#6b7280' }}>{label}</span>
                <span style={{ fontWeight: 600, color: '#111' }}>{value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* ── Right: Quick links ────────────────────────────────────────────── */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <p style={{ fontSize: 13, fontWeight: 600, color: '#6b7280', margin: '0 0 4px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Manage
          </p>
          <QuickLink
            to="/admin/drivers"
            title="Drivers"
            desc="View all registered drivers, vehicle details, and availability status"
            count={driverCount}
          />
          <QuickLink
            to="/admin/riders"
            title="Riders"
            desc="Browse all rider accounts, ratings, and activity"
            count={riderCount}
          />
          <QuickLink
            to="/admin/rides"
            title="Rides"
            desc="Full ride history across all users with status and fare details"
            count={rideCount}
          />

          {/* Revenue highlight box */}
          <div style={{
            marginTop: 8, padding: '20px 22px', borderRadius: 14,
            background: 'linear-gradient(135deg, #111 0%, #374151 100%)',
            color: '#fff',
          }}>
            <p style={{ margin: '0 0 4px', fontSize: 12, color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: 600 }}>
              Platform Revenue
            </p>
            <p style={{ margin: '0 0 6px', fontSize: 36, fontWeight: 800, letterSpacing: '-1px', color: '#4ade80' }}>
              {revenue != null ? `₹${revenue.toFixed(0)}` : '—'}
            </p>
            <p style={{ margin: 0, fontSize: 13, color: '#9ca3af' }}>
              Earned across {rideCount ?? '—'} rides
            </p>
          </div>
        </div>

      </div>
    </AppShell>
  );
}
