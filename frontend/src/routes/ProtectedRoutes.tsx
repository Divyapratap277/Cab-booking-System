import { Navigate, Outlet } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import type { Role } from '../types/enum.types';

interface Props {
  role: Role;
  redirectTo?: string;
}

export default function ProtectedRoute({ role, redirectTo = '/login' }: Props) {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated());
  const hasRole = useAuthStore((s) => s.hasRole(role));

  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (!hasRole) return <Navigate to={redirectTo} replace />;

  return <Outlet />;
}
