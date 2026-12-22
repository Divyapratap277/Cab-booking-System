import { useState, useCallback, useRef } from 'react';
import AppShell from '../../components/layout/AppShell';
import PaginationControls from '../../components/ui/PaginationControls';
import { ADMIN_NAV } from '../../config/adminNav';
import { getRiders, searchRider } from '../../api/admin.api';
import { usePagination } from '../../hooks/usePagination';
import type { RiderDto } from '../../types/rider.types';
import type { Page } from '../../types/api.types';

export default function RidersPage() {
  const [searchEmail, setSearchEmail]   = useState('');
  const [searching, setSearching]       = useState(false);
  const [searchError, setSearchError]   = useState('');
  const [searchResult, setSearchResult] = useState<RiderDto | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const fetchFn = useCallback(
    (page: number, size: number): Promise<Page<RiderDto>> => getRiders(page, size),
    [],
  );

  const {
    data: riders, page, totalPages, totalElements,
    loading, error, next, prev,
  } = usePagination<RiderDto>(fetchFn, 10);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    const email = searchEmail.trim();
    if (!email) return;
    setSearching(true);
    setSearchError('');
    setSearchResult(null);
    try {
      const r = await searchRider(email);
      setSearchResult(r);
    } catch (err) {
      setSearchError(err instanceof Error ? err.message : 'Rider not found');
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

  const rows: RiderDto[] = searchResult ? [searchResult] : riders;

  return (
    <AppShell brand="Cab Booking System" role="ADMIN" navItems={ADMIN_NAV} pageTitle="Riders">
      <div className="card">

        {/* ── Header + search ─────────────────────────────────────────────── */}
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 20, flexWrap: 'wrap', gap: 12 }}>
          <div>
            <h3 style={{ margin: '0 0 2px', fontSize: 15, fontWeight: 600, color: '#111' }}>All Riders</h3>
            <p style={{ margin: 0, fontSize: 13, color: '#6b7280' }}>
              {searchResult
                ? 'Showing search result'
                : totalElements > 0 ? `${totalElements} riders total` : 'No riders yet'}
            </p>
          </div>

          <form onSubmit={handleSearch} noValidate style={{ display: 'flex', gap: 8 }}>
            <input
              ref={inputRef}
              type="email"
              value={searchEmail}
              onChange={(e) => { setSearchEmail(e.target.value); if (!e.target.value) clearSearch(); }}
              placeholder="Search by email…"
              className="form-input"
              style={{ width: 240 }}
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
            Loading riders…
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
              </svg>
            </div>
            <p style={{ fontWeight: 600, fontSize: 15, color: '#111', margin: '0 0 6px' }}>No riders found</p>
            <p style={{ fontSize: 13, color: '#6b7280', margin: 0 }}>No riders have been registered yet.</p>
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
                    <th>Rider</th>
                    <th style={{ textAlign: 'center' }}>Rating</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => (
                    <tr key={r.id}>

                      {/* ID */}
                      <td style={{ color: '#9ca3af', fontSize: 13, width: 60 }}>#{r.id}</td>

                      {/* Rider */}
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <div className="avatar" style={{ width: 34, height: 34, fontSize: 12, flexShrink: 0 }}>
                            {r.user?.name?.split(' ').slice(0, 2).map((w) => w[0]).join('').toUpperCase()}
                          </div>
                          <div>
                            <div style={{ fontWeight: 600, fontSize: 13, color: '#111' }}>
                              {r.user?.name ?? '—'}
                            </div>
                            <div style={{ fontSize: 12, color: '#9ca3af' }}>
                              {r.user?.email ?? '—'}
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Rating */}
                      <td style={{ textAlign: 'center' }}>
                        {r.rating != null && r.rating > 0 ? (
                          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                            <span style={{
                              color: '#f59e0b', fontSize: 15, lineHeight: 1,
                            }}>★</span>
                            <span style={{ fontWeight: 600, fontSize: 13, color: '#111' }}>
                              {r.rating.toFixed(1)}
                            </span>
                          </div>
                        ) : (
                          <span style={{ fontSize: 13, color: '#9ca3af' }}>No rating</span>
                        )}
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
