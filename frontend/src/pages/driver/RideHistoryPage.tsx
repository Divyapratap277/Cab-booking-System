import { useCallback } from 'react';
import { format } from 'date-fns';
import AppShell from '../../components/layout/AppShell';
import RideStatusBadge from '../../components/ui/RideStatusBadge';
import PaginationControls from '../../components/ui/PaginationControls';
import PlaceName from '../../components/ui/PlaceName';
import { DRIVER_NAV } from '../../config/driverNav';
import { getAllMyRides } from '../../api/driver.api';
import { usePagination } from '../../hooks/usePagination';
import type { RideDto } from '../../types/ride.types';
import type { Page } from '../../types/api.types';

export default function DriverRideHistoryPage() {
  const fetchFn = useCallback(
    (page: number, size: number): Promise<Page<RideDto>> => getAllMyRides(page, size),
    [],
  );

  const {
    data: rides, page, totalPages, totalElements,
    loading, error, next, prev,
  } = usePagination<RideDto>(fetchFn, 10);

  return (
    <AppShell brand="Cab Booking System" role="DRIVER" navItems={DRIVER_NAV} pageTitle="My Rides">
      <div className="card">

        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20, flexWrap: 'wrap', gap: 10 }}>
          <div>
            <h3 style={{ margin: '0 0 2px', fontSize: 15, fontWeight: 600, color: '#111' }}>Ride History</h3>
            <p style={{ margin: 0, fontSize: 13, color: '#6b7280' }}>
              {totalElements > 0 ? `${totalElements} trips total` : 'No trips yet'}
            </p>
          </div>
        </div>

        {error && (
          <div style={{ background: '#fee2e2', color: '#991b1b', fontSize: 13, padding: '10px 14px', borderRadius: 8, marginBottom: 16 }}>
            {error}
          </div>
        )}

        {loading && (
          <div style={{ textAlign: 'center', padding: '40px 0', color: '#6b7280', fontSize: 14 }}>
            Loading rides…
          </div>
        )}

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
            <p style={{ fontSize: 13, color: '#6b7280', margin: 0 }}>
              Completed trips will appear here.
            </p>
          </div>
        )}

        {!loading && rides.length > 0 && (
          <>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Rider</th>
                    <th>Route</th>
                    <th>Vehicle</th>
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

                        <td style={{ color: '#6b7280', whiteSpace: 'nowrap', fontSize: 13 }}>
                          {format(new Date(ride.createdTime), 'dd MMM yy, hh:mm a')}
                        </td>

                        <td>
                          <div style={{ fontWeight: 500, fontSize: 13, color: '#111' }}>
                            {ride.rider?.user?.name ?? '—'}
                          </div>
                          {ride.rider?.rating != null && (
                            <div style={{ fontSize: 12, color: '#6b7280' }}>
                              {ride.rider.rating.toFixed(1)} ★
                            </div>
                          )}
                        </td>

                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13 }}>
                            <span style={{ color: '#15803d', fontWeight: 700, flexShrink: 0 }}>↑</span>
                            <PlaceName lat={pickLat} lng={pickLng} />
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, marginTop: 3 }}>
                            <span style={{ color: '#dc2626', fontWeight: 700, flexShrink: 0 }}>↓</span>
                            <PlaceName lat={dropLat} lng={dropLng} />
                          </div>
                        </td>

                        <td>
                          <span className="badge badge-gray">{ride.vehicleType}</span>
                        </td>

                        <td style={{ fontSize: 13, color: '#6b7280' }}>
                          {ride.paymentMethod}
                        </td>

                        <td style={{ textAlign: 'right' }}>
                          {ride.fare != null ? (
                            <>
                              <div style={{ fontWeight: 700, fontSize: 14, color: '#111' }}>
                                ₹{ride.fare.toFixed(0)}
                              </div>
                              <div style={{ fontSize: 12, color: '#ef4444', marginTop: 2 }}>
                                −₹{(ride.fare * 0.3).toFixed(0)}
                              </div>
                              <div style={{ fontSize: 12, color: '#16a34a', fontWeight: 600, marginTop: 1 }}>
                                ₹{(ride.fare * 0.7).toFixed(0)} yours
                              </div>
                            </>
                          ) : '—'}
                        </td>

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
