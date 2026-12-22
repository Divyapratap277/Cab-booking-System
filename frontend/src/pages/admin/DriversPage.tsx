import { useState, useCallback, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import AppShell from '../../components/layout/AppShell';
import PaginationControls from '../../components/ui/PaginationControls';
import { ADMIN_NAV } from '../../config/adminNav';
import { getDrivers, searchDriver, searchRider, onboardDriver } from '../../api/admin.api';
import { usePagination } from '../../hooks/usePagination';
import type { DriverDto } from '../../types/driver.types';
import type { RiderDto } from '../../types/rider.types';
import type { Page } from '../../types/api.types';

const VEHICLE_COLORS: Record<string, string> = {
  MINI:  '#dbeafe',
  SEDAN: '#fef3c7',
  SUV:   '#dcfce7',
};

// ── Onboard modal ─────────────────────────────────────────────────────────────

const vehicleSchema = z.object({
  vehicleId:   z.string().min(1, 'Registration number is required'),
  model:       z.string().min(1, 'Model is required'),
  vehicleType: z.enum(['MINI', 'SEDAN', 'SUV'], { required_error: 'Vehicle type is required' }),
  capacity:    z.coerce.number().int().min(1, 'Capacity must be at least 1'),
});
type VehicleForm = z.infer<typeof vehicleSchema>;

function OnboardModal({ onClose, onSuccess }: { onClose: () => void; onSuccess: () => void }) {
  // Step 1: find user by email. Step 2: fill vehicle form.
  const [step, setStep]             = useState<'search' | 'vehicle'>('search');
  const [email, setEmail]           = useState('');
  const [finding, setFinding]       = useState(false);
  const [findError, setFindError]   = useState('');
  const [rider, setRider]           = useState<RiderDto | null>(null);
  const [submitError, setSubmitError] = useState('');
  const [done, setDone]             = useState(false);

  const { register, handleSubmit, formState: { errors, isSubmitting } } =
    useForm<VehicleForm>({ resolver: zodResolver(vehicleSchema) });

  const handleFindUser = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed) return;
    setFinding(true); setFindError('');
    try {
      // User must exist as a rider first (every user gets a rider profile on signup)
      const r = await searchRider(trimmed);
      setRider(r);
      setStep('vehicle');
    } catch {
      setFindError('No user found with that email. The user must have signed up first.');
    } finally {
      setFinding(false);
    }
  };

  const onSubmitVehicle = async (values: VehicleForm) => {
    if (!rider) return;
    setSubmitError('');
    try {
      await onboardDriver(rider.user.id, {
        vehicleId:   values.vehicleId,
        model:       values.model,
        vehicleType: values.vehicleType,
        capacity:    values.capacity,
      });
      setDone(true);
      setTimeout(() => { onSuccess(); onClose(); }, 1200);
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Onboarding failed');
    }
  };

  return (
    /* Backdrop */
    <div
      style={{
        position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)',
        zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: 16,
      }}
      onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div style={{
        background: '#fff', borderRadius: 16, padding: '28px 28px 24px',
        width: '100%', maxWidth: 460, boxShadow: '0 20px 60px rgba(0,0,0,0.18)',
      }}>
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
          <div>
            <p style={{ margin: 0, fontWeight: 700, fontSize: 16, color: '#111' }}>Onboard New Driver</p>
            <p style={{ margin: '2px 0 0', fontSize: 13, color: '#6b7280' }}>
              {step === 'search' ? 'Step 1 — Find the user' : `Step 2 — Vehicle details for ${rider?.user?.name}`}
            </p>
          </div>
          <button
            onClick={onClose}
            style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 4, color: '#9ca3af', fontSize: 20, lineHeight: 1 }}
          >
            ✕
          </button>
        </div>

        {/* Step indicator */}
        <div style={{ display: 'flex', gap: 6, marginBottom: 24 }}>
          {(['search', 'vehicle'] as const).map((s, i) => (
            <div key={s} style={{
              flex: 1, height: 3, borderRadius: 9999,
              background: step === s || (s === 'search' && step === 'vehicle') ? '#111' : '#e5e7eb',
              transition: 'background 0.2s',
            }} />
          ))}
        </div>

        {done ? (
          <div style={{ textAlign: 'center', padding: '24px 0' }}>
            <div style={{ fontSize: 40, marginBottom: 10 }}>🎉</div>
            <p style={{ fontWeight: 700, fontSize: 15, color: '#111', margin: '0 0 4px' }}>Driver onboarded!</p>
            <p style={{ fontSize: 13, color: '#6b7280', margin: 0 }}>{rider?.user?.name} is now a driver.</p>
          </div>
        ) : step === 'search' ? (
          /* ── Step 1: email search ── */
          <form onSubmit={handleFindUser} noValidate>
            <div className="form-group">
              <label className="form-label">User email address</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="user@example.com"
                className="form-input"
                autoFocus
              />
            </div>
            {findError && (
              <div style={{ background: '#fee2e2', color: '#991b1b', fontSize: 13, padding: '10px 14px', borderRadius: 8, marginBottom: 14 }}>
                {findError}
              </div>
            )}
            <button
              type="submit"
              className="btn btn-primary btn-full"
              disabled={finding || !email.trim()}
            >
              {finding ? 'Looking up…' : 'Find User'}
            </button>
          </form>
        ) : (
          /* ── Step 2: vehicle form ── */
          <form onSubmit={handleSubmit(onSubmitVehicle)} noValidate>

            {/* User preview */}
            <div style={{
              display: 'flex', alignItems: 'center', gap: 10,
              padding: '10px 14px', background: '#f9fafb', borderRadius: 10,
              border: '1px solid #e5e7eb', marginBottom: 20,
            }}>
              <div className="avatar" style={{ width: 34, height: 34, fontSize: 12, flexShrink: 0 }}>
                {rider?.user?.name?.split(' ').slice(0, 2).map((w) => w[0]).join('').toUpperCase()}
              </div>
              <div>
                <p style={{ margin: 0, fontWeight: 600, fontSize: 13, color: '#111' }}>{rider?.user?.name}</p>
                <p style={{ margin: 0, fontSize: 12, color: '#6b7280' }}>{rider?.user?.email}</p>
              </div>
              <button
                type="button"
                onClick={() => { setStep('search'); setRider(null); }}
                style={{ marginLeft: 'auto', fontSize: 12, color: '#6b7280', background: 'none', border: 'none', cursor: 'pointer', textDecoration: 'underline' }}
              >
                Change
              </button>
            </div>

            <div style={{ display: 'flex', gap: 12 }}>
              <div className="form-group" style={{ flex: 1 }}>
                <label className="form-label">Registration No.</label>
                <input {...register('vehicleId')} placeholder="MH-12-AB-1234" className={`form-input${errors.vehicleId ? ' error' : ''}`} />
                {errors.vehicleId && <p className="form-error">{errors.vehicleId.message}</p>}
              </div>
              <div className="form-group" style={{ flex: 1 }}>
                <label className="form-label">Model</label>
                <input {...register('model')} placeholder="Maruti Swift" className={`form-input${errors.model ? ' error' : ''}`} />
                {errors.model && <p className="form-error">{errors.model.message}</p>}
              </div>
            </div>

            <div style={{ display: 'flex', gap: 12 }}>
              <div className="form-group" style={{ flex: 1 }}>
                <label className="form-label">Vehicle Type</label>
                <select {...register('vehicleType')} className={`form-input${errors.vehicleType ? ' error' : ''}`}>
                  <option value="">Select type…</option>
                  <option value="MINI">MINI</option>
                  <option value="SEDAN">SEDAN</option>
                  <option value="SUV">SUV</option>
                </select>
                {errors.vehicleType && <p className="form-error">{errors.vehicleType.message}</p>}
              </div>
              <div className="form-group" style={{ flex: 1 }}>
                <label className="form-label">Capacity (seats)</label>
                <input {...register('capacity')} type="number" min="1" placeholder="4" className={`form-input${errors.capacity ? ' error' : ''}`} />
                {errors.capacity && <p className="form-error">{errors.capacity.message}</p>}
              </div>
            </div>

            {submitError && (
              <div style={{ background: '#fee2e2', color: '#991b1b', fontSize: 13, padding: '10px 14px', borderRadius: 8, marginBottom: 14 }}>
                {submitError}
              </div>
            )}

            <button
              type="submit"
              className="btn btn-primary btn-full"
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Onboarding…' : 'Onboard Driver'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

// ── Page ──────────────────────────────────────────────────────────────────────
export default function DriversPage() {
  const [searchEmail, setSearchEmail]   = useState('');
  const [searching, setSearching]       = useState(false);
  const [searchError, setSearchError]   = useState('');
  const [searchResult, setSearchResult] = useState<DriverDto | null>(null);
  const [showModal, setShowModal]       = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const fetchFn = useCallback(
    (page: number, size: number): Promise<Page<DriverDto>> => getDrivers(page, size),
    [],
  );

  const {
    data: drivers, page, totalPages, totalElements,
    loading, error, next, prev, refresh,
  } = usePagination<DriverDto>(fetchFn, 10);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    const email = searchEmail.trim();
    if (!email) return;
    setSearching(true);
    setSearchError('');
    setSearchResult(null);
    try {
      const d = await searchDriver(email);
      setSearchResult(d);
    } catch (err) {
      setSearchError(err instanceof Error ? err.message : 'Driver not found');
    } finally {
      setSearching(false);
    }
  };

  const clearSearch = () => {
    setSearchEmail('');
    setSearchError('');
    setSearchResult(null);
    inputRef.current?.focus();
  };

  const rows: DriverDto[] = searchResult ? [searchResult] : drivers;

  const getVehicle = (d: DriverDto) => d.vehicleDto ?? d.vehicle ?? null;

  return (
    <AppShell brand="Cab Booking System" role="ADMIN" navItems={ADMIN_NAV} pageTitle="Drivers">

      {showModal && (
        <OnboardModal
          onClose={() => setShowModal(false)}
          onSuccess={refresh}
        />
      )}

      <div className="card">

        {/* ── Header + search + onboard button ────────────────────────────── */}
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 20, flexWrap: 'wrap', gap: 12 }}>
          <div>
            <h3 style={{ margin: '0 0 2px', fontSize: 15, fontWeight: 600, color: '#111' }}>All Drivers</h3>
            <p style={{ margin: 0, fontSize: 13, color: '#6b7280' }}>
              {searchResult
                ? 'Showing search result'
                : totalElements > 0 ? `${totalElements} drivers total` : 'No drivers yet'}
            </p>
          </div>

          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <form onSubmit={handleSearch} noValidate style={{ display: 'flex', gap: 8 }}>
              <input
                ref={inputRef}
                type="email"
                value={searchEmail}
                onChange={(e) => { setSearchEmail(e.target.value); if (!e.target.value) clearSearch(); }}
                placeholder="Search by email…"
                className="form-input"
                style={{ width: 220 }}
              />
              <button
                type="submit"
                className="btn btn-primary"
                disabled={searching || !searchEmail.trim()}
              >
                {searching ? '…' : 'Search'}
              </button>
              {searchResult && (
                <button type="button" className="btn btn-ghost" onClick={clearSearch}>
                  Clear
                </button>
              )}
            </form>

            <button
              className="btn btn-primary"
              onClick={() => setShowModal(true)}
              style={{ flexShrink: 0 }}
            >
              + Onboard Driver
            </button>
          </div>
        </div>

        {/* ── Search error ─────────────────────────────────────────────────── */}
        {searchError && (
          <div style={{ background: '#fee2e2', color: '#991b1b', fontSize: 13, padding: '10px 14px', borderRadius: 8, marginBottom: 16 }}>
            {searchError}
          </div>
        )}

        {/* ── API error ────────────────────────────────────────────────────── */}
        {error && (
          <div style={{ background: '#fee2e2', color: '#991b1b', fontSize: 13, padding: '10px 14px', borderRadius: 8, marginBottom: 16 }}>
            {error}
          </div>
        )}

        {/* ── Loading ──────────────────────────────────────────────────────── */}
        {loading && (
          <div style={{ textAlign: 'center', padding: '40px 0', color: '#6b7280', fontSize: 14 }}>
            Loading drivers…
          </div>
        )}

        {/* ── Empty ────────────────────────────────────────────────────────── */}
        {!loading && rows.length === 0 && (
          <div style={{ textAlign: 'center', padding: '60px 24px' }}>
            <div style={{
              width: 56, height: 56, borderRadius: '50%', background: '#f3f4f6',
              display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px',
            }}>
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="2">
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                <circle cx="9" cy="7" r="4" />
                <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                <path d="M16 3.13a4 4 0 0 1 0 7.75" />
              </svg>
            </div>
            <p style={{ fontWeight: 600, fontSize: 15, color: '#111', margin: '0 0 6px' }}>No drivers found</p>
            <p style={{ fontSize: 13, color: '#6b7280', margin: '0 0 20px' }}>No drivers have been registered yet.</p>
            <button className="btn btn-primary" onClick={() => setShowModal(true)}>
              + Onboard First Driver
            </button>
          </div>
        )}

        {/* ── Table ────────────────────────────────────────────────────────── */}
        {!loading && rows.length > 0 && (
          <>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Driver</th>
                    <th>Vehicle</th>
                    <th>Type</th>
                    <th style={{ textAlign: 'center' }}>Rating</th>
                    <th style={{ textAlign: 'center' }}>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((d) => (
                    <tr key={d.id}>

                      <td style={{ color: '#9ca3af', fontSize: 13 }}>#{d.id}</td>

                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <div className="avatar" style={{ width: 34, height: 34, fontSize: 12, flexShrink: 0 }}>
                            {d.user?.name?.split(' ').slice(0, 2).map((w) => w[0]).join('').toUpperCase()}
                          </div>
                          <div>
                            <div style={{ fontWeight: 600, fontSize: 13, color: '#111' }}>{d.user?.name ?? '—'}</div>
                            <div style={{ fontSize: 12, color: '#9ca3af' }}>{d.user?.email ?? '—'}</div>
                          </div>
                        </div>
                      </td>

                      <td>
                        {getVehicle(d) ? (
                          <div>
                            <div style={{ fontWeight: 500, fontSize: 13, color: '#111' }}>{getVehicle(d)!.model}</div>
                            <div style={{ fontSize: 12, color: '#9ca3af' }}>{getVehicle(d)!.vehicleId}</div>
                          </div>
                        ) : (
                          <span style={{ fontSize: 13, color: '#9ca3af' }}>—</span>
                        )}
                      </td>

                      <td>
                        {getVehicle(d) ? (
                          <span style={{
                            background: VEHICLE_COLORS[getVehicle(d)!.vehicleType] ?? '#f3f4f6',
                            color: '#374151', padding: '3px 10px',
                            borderRadius: 9999, fontSize: 12, fontWeight: 600,
                          }}>
                            {getVehicle(d)!.vehicleType}
                          </span>
                        ) : (
                          <span style={{ fontSize: 13, color: '#9ca3af' }}>—</span>
                        )}
                      </td>

                      <td style={{ textAlign: 'center' }}>
                        <span style={{ fontWeight: 600, fontSize: 13, color: '#111' }}>
                          {d.rating != null ? `${d.rating.toFixed(1)} ★` : '—'}
                        </span>
                      </td>

                      <td style={{ textAlign: 'center' }}>
                        <span className={`badge ${d.available ? 'badge-green' : 'badge-gray'}`}>
                          {d.available ? 'Online' : 'Offline'}
                        </span>
                      </td>

                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {!searchResult && (
              <PaginationControls
                page={page}
                totalPages={totalPages}
                onPrev={prev}
                onNext={next}
                loading={loading}
              />
            )}
          </>
        )}
      </div>
    </AppShell>
  );
}
