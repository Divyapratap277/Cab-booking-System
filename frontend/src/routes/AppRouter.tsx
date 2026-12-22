import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';

// Auth
import LoginPage from '../pages/auth/LoginPage';
import SignupPage from '../pages/auth/SingupPage';

// Rider
import RiderDashboard from '../pages/rider/RiderDashboard';
import RiderActiveRidePage from '../pages/rider/ActiveRidePage';
import RideHistory from '../pages/rider/RideHistory';
import RiderWalletPage from '../pages/rider/WalletPage';

// Driver
import DriverDashboard from '../pages/driver/DriverDashboard';
import DriverActiveRidePage from '../pages/driver/ActiveRidePage';
import DriverRideHistoryPage from '../pages/driver/RideHistoryPage';
import DriverWalletPage from '../pages/driver/WalletPage';

// Admin
import AdminDashboard from '../pages/admin/AdminDashboard';
import DriversPage from '../pages/admin/DriversPage';
import RidersPage from '../pages/admin/RidersPage';
import RidesPage from '../pages/admin/RidesPage';

// Guards
import ProtectedRoute from './ProtectedRoutes';

function RootRedirect() {
  const user = useAuthStore((s) => s.user);
  if (!user) return <Navigate to="/login" replace />;
  if (user.roles.includes('ADMIN')) return <Navigate to="/admin" replace />;
  if (user.roles.includes('DRIVER')) return <Navigate to="/driver/dashboard" replace />;
  return <Navigate to="/rider/dashboard" replace />;
}

export default function AppRouter() {
  return (
    <Routes>
      {/* Root — redirect based on role */}
      <Route path="/" element={<RootRedirect />} />

      {/* Public */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/signup" element={<SignupPage />} />

      {/* Rider */}
      <Route element={<ProtectedRoute role="RIDER" redirectTo="/login" />}>
        <Route path="/rider/dashboard" element={<RiderDashboard />} />
        <Route path="/rider/ride" element={<RiderActiveRidePage />} />
        <Route path="/rider/history" element={<RideHistory />} />
        <Route path="/rider/wallet" element={<RiderWalletPage />} />
      </Route>

      {/* Driver */}
      <Route element={<ProtectedRoute role="DRIVER" redirectTo="/login" />}>
        <Route path="/driver/dashboard" element={<DriverDashboard />} />
        <Route path="/driver/ride" element={<DriverActiveRidePage />} />
        <Route path="/driver/history" element={<DriverRideHistoryPage />} />
        <Route path="/driver/wallet" element={<DriverWalletPage />} />
      </Route>

      {/* Admin */}
      <Route element={<ProtectedRoute role="ADMIN" redirectTo="/login" />}>
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/admin/drivers" element={<DriversPage />} />
        <Route path="/admin/riders" element={<RidersPage />} />
        <Route path="/admin/rides" element={<RidesPage />} />
      </Route>

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
