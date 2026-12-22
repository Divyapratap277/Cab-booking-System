import { useCallback } from 'react';
import { format } from 'date-fns';
import AppShell from '../../components/layout/AppShell';
import RideStatusBadge from '../../components/ui/RideStatusBadge';
import PaginationControls from '../../components/ui/PaginationControls';
import PlaceName from '../../components/ui/PlaceName';
import { RIDER_NAV } from '../../config/riderNav';
import { getAllMyRides } from '../../api/rider.api';
import { usePagination } from '../../hooks/usePagination';
import type { RideDto } from '../../types/ride.types';
import type { Page } from '../../types/api.types';

export default function RideHistory() {
  const fetchFn = useCallback(
    (page: number, size: number): Promise<Page<RideDto>> => getAllMyRides(page, size),
    [],
  );

  const { data: rides, page, totalPages, totalElements, loading, error, next, prev } =
    usePagination<RideDto>(fetchFn, 10);

  return (
    <AppShell brand="Cab Booking System" navItems={RIDER_NAV} pageTitle="My Rides">

      <div className="card">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20, flexWrap: 'wrap', gap: 10 }}>
          <div>
            <h3 style={{ margin: '0 0 2px', fontSize: 15, fontWeight: 600, color: '#111' }}>Ride History</h3>
            <p style={{ margin: 0, fontSize: 13, color: '#6b7280' }}>{totalElements} trips total</p>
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
            <div style={{ fontSize: 48, marginBottom: 12 }}>🚗</div>
            <p style={{ fontWeight: 600, fontSize: 15, color: '#111', margin: '0 0 6px' }}>No rides yet</p>
            <p style={{ fontSize: 13, color: '#6b7280', margin: 0 }}>Your completed trips will appear here.</p>
          </div>
        )}

        {!loading && rides.length > 0 && (
          <>
            <div className="table-wrap" style={{ display: 'block' }}>
              <table>
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Route</th>
                    <th>Driver</th>
                    <th>Vehicle</th>
                    <th>Fare</th>
                    <th>Payment</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {rides.map((ride) => {
                    const [pickLng, pickLat] = ride.pickUpLocation.coordinates;
                    const [dropLng, dropLat] = ride.dropOffLocation.coordinates;
                    return (
                      <tr key={ride.id}>
                        <td style={{ color: '#6b7280', whiteSpace: 'nowrap' }}>
                          {format(new Date(ride.createdTime), 'dd MMM, hh:mm a')}
                        </td>
                        <td>
                          <div style={{ fontSize: 13 }}>
                            <span style={{ color: '#15803d' }}>↑</span>{' '}
                            <PlaceName lat={pickLat} lng={pickLng} />
                          </div>
                          <div style={{ fontSize: 13 }}>
                            <span style={{ color: '#dc2626' }}>↓</span>{' '}
                            <PlaceName lat={dropLat} lng={dropLng} />
                          </div>
                        </td>
                        <td style={{ color: '#374151' }}>
                          {ride.driver?.user.name ?? '—'}
                        </td>
                        <td>
                          <span className="badge badge-gray">{ride.vehicleType}</span>
                        </td>
                        <td style={{ fontWeight: 600, color: '#111' }}>₹{ride.fare.toFixed(0)}</td>
                        <td style={{ color: '#6b7280' }}>{ride.paymentMethod}</td>
                        <td><RideStatusBadge status={ride.rideStatus} /></td>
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
