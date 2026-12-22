import { useCallback } from 'react';
import { format } from 'date-fns';
import AppShell from '../../components/layout/AppShell';
import PaginationControls from '../../components/ui/PaginationControls';
import RideStatusBadge from '../../components/ui/RideStatusBadge';
import PlaceName from '../../components/ui/PlaceName';
import { ADMIN_NAV } from '../../config/adminNav';
import { getRides } from '../../api/admin.api';
import { usePagination } from '../../hooks/usePagination';
import type { RideDto } from '../../types/ride.types';
import type { Page } from '../../types/api.types';

const VEHICLE_COLORS: Record<string, string> = {
  MINI:  '#dbeafe',
  SEDAN: '#fef3c7',
  SUV:   '#dcfce7',
};

export default function RidesPage() {
  const fetchFn = useCallback(
    (page: number, size: number): Promise<Page<RideDto>> => getRides(page, size),
    [],
  );

  const {
    data: rides, page, totalPages, totalElements,
    loading, error, next, prev,
  } = usePagination<RideDto>(fetchFn, 10);

  return (
    <AppShell brand="Cab Booking System" role="ADMIN" navItems={ADMIN_NAV} pageTitle="Rides">
      <div className="card">

        {/* ── Header ──────────────────────────────────────────────────────── */}
        <div style={{ marginBottom: 20 }}>
          <h3 style={{ margin: '0 0 2px', fontSize: 15, fontWeight: 600, color: '#111' }}>All Rides</h3>
          <p style={{ margin: 0, fontSize: 13, color: '#6b7280' }}>
            {totalElements > 0 ? `${totalElements} rides total` : 'No rides yet'}
          </p>
        </div>

        {/* ── Error ───────────────────────────────────────────────────────── */}
        {error && (
          <div style={{ background: '#fee2e2', color: '#991b1b', fontSize: 13, padding: '10px 14px', borderRadius: 8, marginBottom: 16 }}>
            {error}
          </div>
        )}

        {/* ── Loading ─────────────────────────────────────────────────────── */}
        {loading && (
          <div style={{ textAlign: 'center', padding: '40px 0', color: '#6b7280', fontSize: 14 }}>
            Loading rides…
          </div>
        )}

        {/* ── Empty ───────────────────────────────────────────────────────── */}
        {!loading && rides.length === 0 && (
          <div style={{ textAlign: 'center', padding: '60px 24px' }}>
            <div style={{
              width: 56, height: 56, borderRadius: '50%', background: '#f3f4f6',
              display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px',
            }}>
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="2">
                <path d="M5 17H3a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2h1l3-4h8l3 4h1a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2h-2" />
                <circle cx="7.5" cy="17.5" r="2.5" /><circle cx="16.5" cy="17.5" r="2.5" />
              </svg>
            </div>
            <p style={{ fontWeight: 600, fontSize: 15, color: '#111', margin: '0 0 6px' }}>No rides yet</p>
            <p style={{ fontSize: 13, color: '#6b7280', margin: 0 }}>Rides will appear here once bookings are made.</p>
          </div>
        )}

        {/* ── Table ───────────────────────────────────────────────────────── */}
        {!loading && rides.length > 0 && (
          <>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Date</th>
                    <th>Rider</th>
                    <th>Driver</th>
                    <th>Route</th>
                    <th>Type</th>
                    <th>Payment</th>
                    <th style={{ textAlign: 'right' }}>Fare</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {rides.map((ride) => {
                    const [pickLng, pickLat] = ride.pickUpLocation.coordinates;
                    const [dropLng, dropLat] = ride.dropOffLocation.coordinates;
                    return (
                      <tr key={ride.id}>

                        {/* ID */}
                        <td style={{ color: '#9ca3af', fontSize: 13 }}>#{ride.id}</td>

                        {/* Date */}
                        <td style={{ color: '#6b7280', whiteSpace: 'nowrap', fontSize: 13 }}>
                          {format(new Date(ride.createdTime), 'dd MMM yy')}
                          <div style={{ fontSize: 11, color: '#9ca3af' }}>
                            {format(new Date(ride.createdTime), 'hh:mm a')}
                          </div>
                        </td>

                        {/* Rider */}
                        <td>
                          <div style={{ fontWeight: 500, fontSize: 13, color: '#111' }}>
                            {ride.rider?.user?.name ?? '—'}
                          </div>
                          {ride.rider?.rating != null && ride.rider.rating > 0 && (
                            <div style={{ fontSize: 12, color: '#9ca3af' }}>
                              {ride.rider.rating.toFixed(1)} ★
                            </div>
                          )}
                        </td>

                        {/* Driver */}
                        <td>
                          {ride.driver ? (
                            <>
                              <div style={{ fontWeight: 500, fontSize: 13, color: '#111' }}>
                                {ride.driver.user?.name ?? '—'}
                              </div>
                              {ride.driver.rating != null && ride.driver.rating > 0 && (
                                <div style={{ fontSize: 12, color: '#9ca3af' }}>
                                  {ride.driver.rating.toFixed(1)} ★
                                </div>
                              )}
                            </>
                          ) : (
                            <span style={{ fontSize: 13, color: '#9ca3af' }}>Unassigned</span>
                          )}
                        </td>

                        {/* Route */}
                        <td style={{ minWidth: 160 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13 }}>
                            <span style={{ color: '#15803d', fontWeight: 700, flexShrink: 0 }}>↑</span>
                            <PlaceName lat={pickLat} lng={pickLng} />
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, marginTop: 3 }}>
                            <span style={{ color: '#dc2626', fontWeight: 700, flexShrink: 0 }}>↓</span>
                            <PlaceName lat={dropLat} lng={dropLng} />
                          </div>
                        </td>

                        {/* Vehicle type */}
                        <td>
                          <span style={{
                            background: VEHICLE_COLORS[ride.vehicleType] ?? '#f3f4f6',
                            color: '#374151', padding: '3px 10px',
                            borderRadius: 9999, fontSize: 12, fontWeight: 600,
                          }}>
                            {ride.vehicleType}
                          </span>
                        </td>

                        {/* Payment */}
                        <td style={{ fontSize: 13, color: '#6b7280' }}>
                          {ride.paymentMethod}
                        </td>

                        {/* Fare */}
                        <td style={{ textAlign: 'right', fontWeight: 600, fontSize: 14, color: '#111' }}>
                          {ride.fare != null ? `₹${ride.fare.toFixed(0)}` : '—'}
                        </td>

                        {/* Status */}
                        <td>
                          <RideStatusBadge status={ride.rideStatus} />
                        </td>

                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <PaginationControls
              page={page}
              totalPages={totalPages}
              onPrev={prev}
              onNext={next}
              loading={loading}
            />
          </>
        )}
      </div>
    </AppShell>
  );
}
