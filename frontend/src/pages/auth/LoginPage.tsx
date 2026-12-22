import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { login } from '../../api/auth.api';
import { getMyProfile as getRiderProfile } from '../../api/rider.api';
import { getMyProfile as getDriverProfile } from '../../api/driver.api';
import { useAuthStore } from '../../store/authStore';

const schema = z.object({
  email:    z.email('Enter a valid email'),
  password: z.string().min(1, 'Password is required'),
});

type FormValues = z.infer<typeof schema>;

const features = [
  'Book rides instantly',
  'Real-time driver tracking',
  'Multiple payment options',
  '24/7 ride availability',
];

export default function LoginPage() {
  const navigate = useNavigate();
  const setAuth  = useAuthStore((s) => s.setAuth);
  const [apiError, setApiError] = useState('');

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormValues>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (values: FormValues) => {
    setApiError('');
    try {
      localStorage.removeItem('accessToken');

      const { accessToken } = await login(values);


      localStorage.setItem('accessToken', accessToken);

    
      let user = null;
      try {
        const riderProfile = await getRiderProfile();
        user = riderProfile.user;
      } catch {
        try {
          const driverProfile = await getDriverProfile();
          user = driverProfile.user;
        } catch {
          throw new Error('Could not fetch user profile');
        }
      }

      if (!user) throw new Error('Could not fetch user profile');
      setAuth(user, accessToken);

      if (user.roles.includes('ADMIN'))  return navigate('/admin');
      if (user.roles.includes('DRIVER')) return navigate('/driver/dashboard');
      navigate('/rider/dashboard');
    } catch (err) {
      setApiError(err instanceof Error ? err.message : 'Login failed');
    }
  };

  return (
    <div className="auth-shell">

      <div className="auth-left">
        <div>
          <h1 style={{ fontSize: 32, fontWeight: 800, color: '#fff', margin: '0 0 8px', letterSpacing: '-0.5px' }}>
            Cab Booking System
          </h1>
          <p style={{ fontSize: 15, color: '#9ca3af', margin: '0 0 48px' }}>Your ride, your way.</p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            {features.map((f) => (
              <div key={f} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <span style={{ color: '#22c55e', fontWeight: 700, fontSize: 15 }}>✓</span>
                <span style={{ color: '#d1d5db', fontSize: 15 }}>{f}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="auth-right">
        <div className="auth-form-box">
          <h2 style={{ fontSize: 26, fontWeight: 700, color: '#111', margin: '0 0 6px', letterSpacing: '-0.3px' }}>
            Welcome back
          </h2>
          <p style={{ fontSize: 14, color: '#6b7280', margin: '0 0 32px' }}>
            Sign in to your account
          </p>

          <form onSubmit={handleSubmit(onSubmit)} noValidate>
            <div className="form-group">
              <label className="form-label">Email address</label>
              <input
                {...register('email')}
                type="email"
                placeholder="you@example.com"
                className={`form-input${errors.email ? ' error' : ''}`}
              />
              {errors.email && <p className="form-error">{errors.email.message}</p>}
            </div>

            <div className="form-group">
              <label className="form-label">Password</label>
              <input
                {...register('password')}
                type="password"
                placeholder="••••••••"
                className={`form-input${errors.password ? ' error' : ''}`}
              />
              {errors.password && <p className="form-error">{errors.password.message}</p>}
              <div style={{ textAlign: 'right', marginTop: 6 }}>
                <span style={{ fontSize: 13, color: '#6b7280', cursor: 'pointer' }}>
                  Forgot password?
                </span>
              </div>
            </div>

            {apiError && (
              <div style={{ background: '#fee2e2', color: '#991b1b', fontSize: 13, padding: '10px 14px', borderRadius: 8, marginBottom: 16 }}>
                {apiError}
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="btn btn-primary btn-full btn-lg"
              style={{ marginBottom: 16 }}
            >
              {isSubmitting ? 'Signing in…' : 'Sign In'}
            </button>

            <div className="divider">or</div>

            <button type="button" className="btn btn-outline btn-full" style={{ marginBottom: 20 }}>
              Continue with Google
            </button>

            <p style={{ textAlign: 'center', fontSize: 13.5, color: '#6b7280', margin: 0 }}>
              No account?{' '}
              <Link to="/signup" style={{ color: '#111', fontWeight: 600, textDecoration: 'none' }}>
                Sign up free
              </Link>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}
