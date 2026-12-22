import { useState, useEffect, useCallback } from 'react';
import { format } from 'date-fns';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import AppShell from '../../components/layout/AppShell';
import PaginationControls from '../../components/ui/PaginationControls';
import { RIDER_NAV } from '../../config/riderNav';
import { getWallet, topUpWallet, getWalletTransactions } from '../../api/rider.api';
import { usePagination } from '../../hooks/usePagination';
import type { WalletDto, WalletTransactionDto } from '../../types/wallet.types';
import type { Page } from '../../types/api.types';

const topupSchema = z.object({
  amount: z.coerce.number().min(1, 'Minimum top-up is ₹1'),
});
type TopupForm = z.infer<typeof topupSchema>;

export default function RiderWalletPage() {
  const [wallet, setWallet]     = useState<WalletDto | null>(null);
  const [walletLoading, setWL]  = useState(true);
  const [topupSuccess, setTS]   = useState(false);
  const [topupError, setTE]     = useState('');
  const [walletError, setWE]    = useState('');

  const fetchWallet = useCallback(async () => {
    try {
      setWL(true);
      setWE('');
      const w = await getWallet();
      setWallet(w);
    } catch (err) {
      setWE(err instanceof Error ? err.message : 'Failed to load wallet');
    } finally {
      setWL(false);
    }
  }, []);

  useEffect(() => { fetchWallet(); }, [fetchWallet]);

  const txFetchFn = useCallback(
    (page: number, size: number): Promise<Page<WalletTransactionDto>> =>
      getWalletTransactions(page, size),
    [],
  );

  const { data: transactions, page, totalPages, loading: txLoading, error: txError, next, prev } =
    usePagination<WalletTransactionDto>(txFetchFn, 10);

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } =
    useForm<TopupForm>({ resolver: zodResolver(topupSchema) });

  const onTopup = async (values: TopupForm) => {
    setTE('');
    try {
      const updated = await topUpWallet({ amount: values.amount });
      setWallet(updated);
      setTS(true);
      reset();
      setTimeout(() => setTS(false), 3000);
    } catch (err) {
      setTE(err instanceof Error ? err.message : 'Top-up failed. Please try again.');
    }
  };

  return (
    <AppShell brand="Cab Booking System" role="RIDER" navItems={RIDER_NAV} pageTitle="Wallet">

      {walletError && (
        <div style={{ background: '#fee2e2', color: '#991b1b', fontSize: 13, padding: '10px 14px', borderRadius: 8, marginBottom: 16 }}>
          {walletError}
        </div>
      )}

      <div className="two-col" style={{ marginBottom: 20 }}>
        {/* Balance card */}
        <div className="card">
          <p style={{ fontSize: 13, fontWeight: 600, color: '#6b7280', margin: '0 0 10px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Available Balance
          </p>
          {walletLoading ? (
            <div style={{ fontSize: 32, color: '#d1d5db', fontWeight: 700 }}>₹—</div>
          ) : (
            <div style={{ fontSize: 36, fontWeight: 800, color: '#111', letterSpacing: '-1px' }}>
              ₹{wallet?.balance.toFixed(2) ?? '0.00'}
            </div>
          )}
          <p style={{ fontSize: 13, color: '#6b7280', margin: '8px 0 0' }}>Wallet balance</p>
        </div>

        {/* Top-up form */}
        <div className="card">
        

          <p style={{ fontSize: 13, fontWeight: 600, color: '#6b7280', margin: '0 0 14px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Add Money
          </p>

          {topupSuccess && (
            <div style={{ background: '#f0fdf4', color: '#15803d', fontSize: 13, padding: '10px 14px', borderRadius: 8, marginBottom: 14, fontWeight: 500 }}>
              ✓ Money added successfully!
            </div>
          )}

          {topupError && (
            <div style={{ background: '#fee2e2', color: '#991b1b', fontSize: 13, padding: '10px 14px', borderRadius: 8, marginBottom: 14 }}>
              {topupError}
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

            {/* Quick amounts */}
            <div style={{ display: 'flex', gap: 8, marginBottom: 16, flexWrap: 'wrap' }}>
              {[100, 250, 500, 1000].map((amt) => (
                <button
                  key={amt}
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => reset({ amount: amt })}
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
        </div>
      </div>

      {/* Transactions */}
      <div className="card">
        <div style={{ marginBottom: 20 }}>
          <h3 style={{ margin: '0 0 2px', fontSize: 15, fontWeight: 600, color: '#111' }}>Transaction History</h3>
          <p style={{ margin: 0, fontSize: 13, color: '#6b7280' }}>All wallet activity</p>
        </div>

        {txError && (
          <div style={{ background: '#fee2e2', color: '#991b1b', fontSize: 13, padding: '10px 14px', borderRadius: 8, marginBottom: 16 }}>
            {txError}
          </div>
        )}

        {txLoading && (
          <div style={{ textAlign: 'center', padding: '40px 0', color: '#6b7280' }}>Loading transactions…</div>
        )}

        {!txLoading && transactions.length === 0 && (
          <div style={{ textAlign: 'center', padding: '48px 24px' }}>
            <div style={{ fontSize: 40, marginBottom: 10 }}>💳</div>
            <p style={{ fontWeight: 600, fontSize: 15, color: '#111', margin: '0 0 4px' }}>No transactions yet</p>
            <p style={{ fontSize: 13, color: '#6b7280', margin: 0 }}>Top up your wallet to get started.</p>
          </div>
        )}

        {!txLoading && transactions.length > 0 && (
          <>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Type</th>
                    <th>Method</th>
                    <th>Transaction ID</th>
                    <th style={{ textAlign: 'right' }}>Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {transactions.map((tx) => (
                    <tr key={tx.id}>
                      <td style={{ color: '#6b7280', whiteSpace: 'nowrap' }}>
                        {format(new Date(tx.timeStamp), 'dd MMM, hh:mm a')}
                      </td>
                      <td>
                        <span className={`badge ${tx.transactionType === 'CREDIT' ? 'badge-green' : 'badge-red'}`}>
                          {tx.transactionType === 'CREDIT' ? '+ Credit' : '- Debit'}
                        </span>
                      </td>
                      <td style={{ color: '#374151' }}>{tx.transactionMethod}</td>
                      <td style={{ color: '#9ca3af', fontSize: 12, fontFamily: 'monospace' }}>
                        {tx.transactionId ? tx.transactionId.slice(0, 16) + '…' : '—'}
                      </td>
                      <td style={{
                        textAlign: 'right', fontWeight: 600,
                        color: tx.transactionType === 'CREDIT' ? '#16a34a' : '#dc2626',
                      }}>
                        {tx.transactionType === 'CREDIT' ? '+' : '-'}₹
                        {tx.amount != null
                          ? tx.amount.toFixed(2)
                          : tx.ride?.fare != null
                            ? tx.ride.fare.toFixed(2)
                            : '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <PaginationControls page={page} totalPages={totalPages} onPrev={prev} onNext={next} loading={txLoading} />
          </>
        )}
      </div>
    </AppShell>
  );
}
