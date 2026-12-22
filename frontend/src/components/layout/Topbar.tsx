import { useState, useEffect, useRef } from 'react';
import { useAuthStore } from '../../store/authStore';
import { getMyProfile as getDriverProfile } from '../../api/driver.api';
import { getMyProfile as getRiderProfile } from '../../api/rider.api';
import type { DriverDto } from '../../types/driver.types';
import type { RiderDto } from '../../types/rider.types';

interface TopbarProps {
  title: string;
  right?: React.ReactNode;
  role?: 'RIDER' | 'DRIVER' | 'ADMIN';
}

function initials(name: string) {
  return name.split(' ').slice(0, 2).map((w) => w[0]?.toUpperCase() ?? '').join('');
}

function Row({ label, value, last }: { label: string; value: React.ReactNode; last?: boolean }) {
  return (
    <div style={{
      display: 'flex', justifyContent: 'space-between', alignItems: 'center',
      padding: '9px 0',
      borderBottom: last ? 'none' : '1px solid #f3f4f6',
    }}>
      <span style={{ fontSize: 12, color: '#9ca3af', fontWeight: 500, flexShrink: 0, marginRight: 12 }}>{label}</span>
      <span style={{ fontSize: 13, color: '#111', fontWeight: 600, textAlign: 'right', wordBreak: 'break-word' }}>{value}</span>
    </div>
  );
}

function StarRating({ value }: { value: number | null }) {
  if (value == null || value === 0) return <span style={{ fontSize: 13, color: '#9ca3af' }}>No rating yet</span>;
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
      <span style={{ color: '#f59e0b', fontSize: 15 }}>★</span>
      <span style={{ fontSize: 13, fontWeight: 700, color: '#111' }}>{value.toFixed(1)}</span>
      <span style={{ fontSize: 12, color: '#6b7280' }}> / 5</span>
    </span>
  );
}

function DriverPopover({ user }: { user: { name: string; email: string; id: number } }) {
  const [profile, setProfile] = useState<DriverDto | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getDriverProfile().then(setProfile).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const vehicle = profile?.vehicleDto ?? (profile as any)?.vehicle ?? null;

  return (
    <div>
      {/* Avatar + name hero */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '20px 0 16px', borderBottom: '1px solid #f3f4f6' }}>
        <div style={{
          width: 60, height: 60, borderRadius: '50%',
          background: 'linear-gradient(135deg,#111 0%,#374151 100%)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 22, fontWeight: 700, color: '#fff', marginBottom: 10,
        }}>
          {initials(user.name)}
        </div>
        <p style={{ margin: 0, fontWeight: 700, fontSize: 15, color: '#111' }}>{user.name}</p>
        <p style={{ margin: '3px 0 0', fontSize: 12, color: '#6b7280' }}>{user.email}</p>
        <span style={{
          marginTop: 8, padding: '3px 12px', borderRadius: 9999,
          background: '#dcfce7', color: '#15803d', fontSize: 11, fontWeight: 700, letterSpacing: '0.04em',
        }}>DRIVER</span>
      </div>

      {/* Details */}
      <div style={{ padding: '4px 0' }}>
        {loading ? (
          <p style={{ textAlign: 'center', color: '#9ca3af', fontSize: 13, padding: '16px 0' }}>Loading…</p>
        ) : (
          <>
            <Row label="Rating" value={<StarRating value={profile?.rating ?? null} />} />
            <Row label="Status" value={
              <span style={{
                padding: '2px 10px', borderRadius: 9999, fontSize: 12, fontWeight: 700,
                background: profile?.available ? '#dcfce7' : '#f3f4f6',
                color: profile?.available ? '#15803d' : '#6b7280',
              }}>
                {profile?.available ? 'Online' : 'Offline'}
              </span>
            } />
            {vehicle ? (
              <>
                <Row label="Vehicle"   value={vehicle.model} />
                <Row label="Reg. No."  value={vehicle.vehicleId} />
                <Row label="Type"      value={vehicle.vehicleType} />
                <Row label="Capacity"  value={`${vehicle.capacity} seats`} last />
              </>
            ) : (
              <Row label="Vehicle" value="No vehicle assigned" last />
            )}
          </>
        )}
      </div>
    </div>
  );
}

function RiderPopover({ user }: { user: { name: string; email: string; id: number } }) {
  const [profile, setProfile] = useState<RiderDto | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getRiderProfile().then(setProfile).catch(() => {}).finally(() => setLoading(false));
  }, []);

  return (
    <div>
      {/* Avatar + name hero */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '20px 0 16px', borderBottom: '1px solid #f3f4f6' }}>
        <div style={{
          width: 60, height: 60, borderRadius: '50%',
          background: 'linear-gradient(135deg,#2563eb 0%,#7c3aed 100%)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 22, fontWeight: 700, color: '#fff', marginBottom: 10,
        }}>
          {initials(user.name)}
        </div>
        <p style={{ margin: 0, fontWeight: 700, fontSize: 15, color: '#111' }}>{user.name}</p>
        <p style={{ margin: '3px 0 0', fontSize: 12, color: '#6b7280' }}>{user.email}</p>
        <span style={{
          marginTop: 8, padding: '3px 12px', borderRadius: 9999,
          background: '#dbeafe', color: '#1d4ed8', fontSize: 11, fontWeight: 700, letterSpacing: '0.04em',
        }}>RIDER</span>
      </div>

      {/* Details */}
      <div style={{ padding: '4px 0' }}>
        {loading ? (
          <p style={{ textAlign: 'center', color: '#9ca3af', fontSize: 13, padding: '16px 0' }}>Loading…</p>
        ) : (
          <>
            <Row label="Rider ID" value={`#${profile?.id ?? '—'}`} />
            <Row label="Rating"   value={<StarRating value={profile?.rating ?? null} />} last />
          </>
        )}
      </div>
    </div>
  );
}

function AdminPopover({ user }: { user: { name: string; email: string } }) {
  return (
    <div>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '20px 0 16px', borderBottom: '1px solid #f3f4f6' }}>
        <div style={{
          width: 60, height: 60, borderRadius: '50%',
          background: 'linear-gradient(135deg,#0f1f3d 0%,#1e3a6e 100%)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 22, fontWeight: 700, color: '#fff', marginBottom: 10,
        }}>
          {initials(user.name)}
        </div>
        <p style={{ margin: 0, fontWeight: 700, fontSize: 15, color: '#111' }}>{user.name}</p>
        <p style={{ margin: '3px 0 0', fontSize: 12, color: '#6b7280' }}>{user.email}</p>
        <span style={{
          marginTop: 8, padding: '3px 12px', borderRadius: 9999,
          background: '#fef3c7', color: '#92400e', fontSize: 11, fontWeight: 700, letterSpacing: '0.04em',
        }}>ADMIN</span>
      </div>
      <div style={{ padding: '4px 0' }}>
        <Row label="Access" value="Full platform access" />
        <Row label="Email"  value={user.email} last />
      </div>
    </div>
  );
}

export default function Topbar({ title, right, role }: TopbarProps) {
  const user = useAuthStore((s) => s.user);
  const clearAuth = useAuthStore((s) => s.clearAuth);
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  return (
    <header className="topbar">
      <span className="topbar-title">{title}</span>
      <div className="topbar-right">
        {right}
        {user && (
          <div ref={ref} style={{ position: 'relative' }}>
            <button
              onClick={() => setOpen((o) => !o)}
              style={{
                display: 'flex', alignItems: 'center', gap: 10,
                background: 'none', border: 'none', cursor: 'pointer', padding: '4px 6px',
                borderRadius: 10, transition: 'background 0.15s',
              }}
              onMouseEnter={(e) => (e.currentTarget.style.background = '#f3f4f6')}
              onMouseLeave={(e) => (e.currentTarget.style.background = 'none')}
            >
              <div className="avatar">{initials(user.name)}</div>
              <span className="topbar-name">{user.name}</span>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="2.5">
                <polyline points="6 9 12 15 18 9" />
              </svg>
            </button>

            {open && (
              <div style={{
                position: 'absolute', top: 'calc(100% + 8px)', right: 0,
                width: 300, background: '#fff', borderRadius: 16,
                boxShadow: '0 12px 40px rgba(0,0,0,0.15)',
                border: '1px solid #e5e7eb', zIndex: 9999,
                padding: '0 16px',
                maxHeight: 'calc(100vh - 80px)',
                overflowY: 'auto',
              }}>
                {role === 'DRIVER' && <DriverPopover user={user} />}
                {role === 'RIDER'  && <RiderPopover  user={user} />}
                {role === 'ADMIN'  && <AdminPopover  user={user} />}
                {!role && (
                  <div style={{ padding: '16px 0' }}>
                    <Row label="Email" value={user.email} />
                  </div>
                )}

                {/* Logout */}
                <div style={{ padding: '12px 0' }}>
                  <button
                    onClick={clearAuth}
                    style={{
                      width: '100%', padding: '10px', borderRadius: 10,
                      background: '#fef2f2', border: '1px solid #fecaca',
                      color: '#dc2626', fontWeight: 600, fontSize: 13,
                      cursor: 'pointer', transition: 'background 0.15s',
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.background = '#fee2e2')}
                    onMouseLeave={(e) => (e.currentTarget.style.background = '#fef2f2')}
                  >
                    Sign out
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </header>
  );
}
