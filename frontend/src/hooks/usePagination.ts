import { useState, useEffect, useCallback } from 'react';
import type { Page } from '../types/api.types';

interface PaginationResult<T> {
  data: T[];
  page: number;
  totalPages: number;
  totalElements: number;
  loading: boolean;
  error: string | null;
  next: () => void;
  prev: () => void;
  goTo: (page: number) => void;
  refresh: () => void;
}

export function usePagination<T>(
  fetchFn: (page: number, size: number) => Promise<Page<T>>,
  pageSize = 10,
): PaginationResult<T> {
  const [page, setPage] = useState(0);
  const [result, setResult] = useState<Page<T> | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(
    async (targetPage: number) => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetchFn(targetPage, pageSize);
        setResult(res);
        setPage(targetPage);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Something went wrong');
      } finally {
        setLoading(false);
      }
    },
    [fetchFn, pageSize],
  );

  useEffect(() => {
    fetch(0);
  }, [fetch]);

  const totalPages = result?.totalPages ?? 0;

  return {
    data: result?.content ?? [],
    page,
    totalPages,
    totalElements: result?.totalElements ?? 0,
    loading,
    error,
    next: () => { if (page < totalPages - 1) fetch(page + 1); },
    prev: () => { if (page > 0) fetch(page - 1); },
    goTo: (p) => { if (p >= 0 && p < totalPages) fetch(p); },
    refresh: () => fetch(page),
  };
}
