import { useState, useEffect, useCallback } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { format } from 'date-fns';
import AppShell from '../../components/layout/AppShell';
import { DRIVER_NAV } from '../../config/driverNav';
import { getWallet, topUpWallet, getAllMyRides } from '../../api/driver.api';
import type { WalletDto } from '../../types/wallet.types';
import type { RideDto } from '../../types/ride.types';

const topupSchema = z.object({
  amount: z.string().min(1, 'Amount is required'),
});
type TopupForm = z.infer<typeof topupSchema>;

export default function DriverWalletPage() {
  const [wallet, setWallet]         = useState<WalletDto | null>(null);
  const [rides, setRides]           = useState<RideDto[]>([]);
  const [totalRides, setTotalRides] = useState<number | null>(null);
  const [loading, setLoading]       = useState(true);
  const [error, setError]           = useState('');
  const [topupSuccess, setTopupSuccess] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [w, ridesPage] = await Promise.all([
        getWallet(),
        getAllMyRides(0, 100),
      ]);
      setWallet(w);
      setRides(ridesPage.content);
      setTotalRides(ridesPage.totalElements);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load wallet');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadData(); }, [loadData]);

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } =
    useForm<TopupForm>({ resolver: zodResolver(topupSchema) });

  const onTopup = async (values: TopupForm) => {
    setError('');
    try {
      const updated = await topUpWallet({ amount: Number(values.amount) });
      setWallet(updated);
      setTopupSuccess(true);
      reset();
      setTimeout(() => setTopupSuccess(false), 3000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Top-up failed');
    }
  };

  const endedRides  = rides.filter((r) => r.rideStatus === 'ENDED');
  const totalEarned = endedRides.reduce((sum, r) => sum + (r.fare ?? 0), 0);
  const avgFare     = endedRides.length > 0 ? totalEarned / endedRides.length : 0;

  return (
    <AppShell brand="Cab Booking System" role="DRIVER" navItems={DRIVER_NAV} pageTitle="Wallet">

      {error && (
        <div style={{ background: '#fee2e2', color: '#991b1b', fontSize: 13, padding: '10px 14px', borderRadius: 8, marginBottom: 16 }}>
          {error}
        </div>
      )}

      <div className="stats-grid" style={{ marginBottom: 24 }}>
        <div className="stat-card">
          <div className="stat-label">Current Balance</div>
          <div className="stat-value">
            {loading ? '—' : wallet ? `₹${wallet.balance.toFixed(2)}` : '₹0.00'}
          </div>
          <div className="stat-delta neutral">Available in wallet</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Total Earned</div>
          <div className="stat-value">
            {loading ? '—' : `₹${totalEarned.toFixed(0)}`}
          </div>
          <div className="stat-delta neutral">From completed rides</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Total Rides</div>
          <div className="stat-value">{loading ? '—' : totalRides ?? '—'}</div>
          <div className="stat-delta neutral">All time</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Avg. Fare</div>
          <div className="stat-value">
            {loading || avgFare === 0 ? '—' : `₹${avgFare.toFixed(0)}`}
          </div>
          <div className="stat-delta neutral">Per completed ride</div>
        </div>
      </div>

      <div className="two-col" style={{ marginBottom: 24, alignItems: 'flex-start' }}>

        <div className="card">
          <p style={{ fontSize: 13, fontWeight: 600, color: '#6b7280', margin: '0 0 10px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Available Balance
          </p>
          {loading ? (
            <div style={{ fontSize: 32, color: '#d1d5db', fontWeight: 700 }}>₹—</div>
          ) : (
            <div style={{ fontSize: 36, fontWeight: 800, color: '#111', letterSpacing: '-1px' }}>
              ₹{wallet?.balance.toFixed(2) ?? '0.00'}
            </div>
          )}
          <p style={{ fontSize: 13, color: '#6b7280', margin: '8px 0 16px' }}>Wallet balance</p>

          {wallet && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {[
                { label: 'Wallet ID', value: `#${wallet.id}` },
                { label: 'Account',   value: wallet.user?.email ?? '—' },
              ].map(({ label, value }) => (
                <div key={label} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, paddingBottom: 10, borderBottom: '1px solid #f3f4f6' }}>
                  <span style={{ color: '#6b7280' }}>{label}</span>
                  <span style={{ fontWeight: 600, color: '#111' }}>{value}</span>
                </div>
              ))}
              <div style={{ marginTop: 4, padding: '12px 14px', borderRadius: 10, background: '#f0fdf4', border: '1px solid #bbf7d0' }}>
                <p style={{ margin: 0, fontSize: 13, color: '#15803d', fontWeight: 500 }}>
                  Ride earnings are credited automatically when a ride ends.
                </p>
              </div>
            </div>
          )}
        </div>

        <div className="card">
          <p style={{ fontSize: 13, fontWeight: 600, color: '#6b7280', margin: '0 0 14px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Add Money
          </p>

          {topupSuccess && (
            <div style={{ background: '#f0fdf4', color: '#15803d', fontSize: 13, padding: '10px 14px', borderRadius: 8, marginBottom: 14, fontWeight: 500 }}>
              ✓ Money added successfully!
            </div>
          )}

          <form onSubmit={handleSubmit(onTopup)} noValidate>
            <div className="form-group">
              <label className="form-label">Amount (₹)</label>
              <input
                {...register('amount')}
                type="number"
                min="1"
                placeholder="Enter amount"
                className={`form-input${errors.amount ? ' error' : ''}`}
              />
              {errors.amount && <p className="form-error">{errors.amount.message}</p>}
            </div>

            <div style={{ display: 'flex', gap: 8, marginBottom: 16, flexWrap: 'wrap' }}>
              {[100, 250, 500, 1000].map((amt) => (
                <button
                  key={amt}
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => reset({ amount: String(amt) })}
                >
                  ₹{amt}
                </button>
              ))}
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-full"
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Processing…' : 'Add Money'}
            </button>
          </form>

          <div style={{ marginTop: 20, paddingTop: 16, borderTop: '1px solid #f3f4f6' }}>
            <p style={{ fontSize: 12, color: '#9ca3af', margin: '0 0 4px' }}>Last updated</p>
            <p style={{ fontSize: 13, color: '#374151', fontWeight: 500, margin: 0 }}>
              {format(new Date(), 'dd MMM yyyy, hh:mm a')}
            </p>
          </div>
        </div>
      </div>

      <div className="card">
        <div style={{ marginBottom: 20 }}>
          <h3 style={{ margin: '0 0 2px', fontSize: 15, fontWeight: 600, color: '#111' }}>Recent Earnings</h3>
          <p style={{ margin: 0, fontSize: 13, color: '#6b7280' }}>
            {loading ? 'Loading…' : `${endedRides.length} completed ride${endedRides.length !== 1 ? 's' : ''} (last 100)`}
          </p>
        </div>

        {!loading && endedRides.length === 0 && (
          <div style={{ textAlign: 'center', padding: '48px 24px' }}>
            <p style={{ fontWeight: 600, fontSize: 15, color: '#111', margin: '0 0 4px' }}>No completed rides yet</p>
            <p style={{ fontSize: 13, color: '#6b7280', margin: 0 }}>Earnings will appear here after you complete rides.</p>
          </div>
        )}

        {!loading && endedRides.length > 0 && (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Rider</th>
                  <th>Vehicle</th>
                  <th>Payment</th>
                  <th style={{ textAlign: 'right' }}>Fare</th>
                </tr>
              </thead>
              <tbody>
                {endedRides.slice(0, 20).map((ride) => (
                  <tr key={ride.id}>
                    <td style={{ color: '#6b7280', whiteSpace: 'nowrap', fontSize: 13 }}>
                      {format(new Date(ride.createdTime), 'dd MMM yy, hh:mm a')}
                    </td>
                    <td style={{ fontWeight: 500, fontSize: 13, color: '#111' }}>
                      {ride.rider?.user?.name ?? '—'}
                    </td>
                    <td>
                      <span className="badge badge-gray">{ride.vehicleType}</span>
                    </td>
                    <td style={{ fontSize: 13, color: '#6b7280' }}>
                      {ride.paymentMethod}
                    </td>
                    <td style={{ textAlign: 'right', fontWeight: 600, color: '#16a34a', fontSize: 14 }}>
                      +₹{ride.fare?.toFixed(0) ?? '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {!loading && endedRides.length > 0 && (
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 14, paddingTop: 14, borderTop: '1px solid #f3f4f6' }}>
            <div style={{ fontWeight: 700, fontSize: 15, color: '#111' }}>
              Total: <span style={{ color: '#16a34a' }}>₹{totalEarned.toFixed(0)}</span>
            </div>
          </div>
        )}
      </div>

    </AppShell>
  );
}
