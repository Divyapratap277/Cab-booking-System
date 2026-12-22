import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { signup, login } from '../../api/auth.api';
import { getMyProfile as getRiderProfile } from '../../api/rider.api';
import { useAuthStore } from '../../store/authStore';

const schema = z.object({
  name:     z.string().min(2, 'Name must be at least 2 characters'),
  email:    z.email('Enter a valid email'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

type FormValues = z.infer<typeof schema>;

const perks = [
  'Free to sign up',
  'Book rides instantly after registration',
  'Secure payments via wallet or cash',
  'Rate and review your experience',
];

export default function SignupPage() {
  const navigate  = useNavigate();
  const setAuth   = useAuthStore((s) => s.setAuth);
  const [apiError, setApiError] = useState('');

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormValues>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (values: FormValues) => {
    setApiError('');
    try {
      localStorage.removeItem('accessToken');

      await signup(values);

      const { accessToken } = await login({ email: values.email, password: values.password });

      localStorage.setItem('accessToken', accessToken);

      const profile = await getRiderProfile();
      setAuth(profile.user, accessToken);
      navigate('/rider/dashboard');
    } catch (err) {
      setApiError(err instanceof Error ? err.message : 'Registration failed');
    }
  };

  return (
    <div className="auth-shell">
      <div className="auth-left">
        <div>
          <h1 style={{ fontSize: 32, fontWeight: 800, color: '#fff', margin: '0 0 8px', letterSpacing: '-0.5px' }}>
            Cab Booking System
          </h1>
          <p style={{ fontSize: 15, color: '#9ca3af', margin: '0 0 48px' }}>Join thousands of happy riders.</p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            {perks.map((p) => (
              <div key={p} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <span style={{ color: '#22c55e', fontWeight: 700, fontSize: 15 }}>✓</span>
                <span style={{ color: '#d1d5db', fontSize: 15 }}>{p}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="auth-right">
        <div className="auth-form-box">
          <h2 style={{ fontSize: 26, fontWeight: 700, color: '#111', margin: '0 0 6px', letterSpacing: '-0.3px' }}>
            Create your account
          </h2>
          <p style={{ fontSize: 14, color: '#6b7280', margin: '0 0 32px' }}>
            Start booking rides in under a minute
          </p>

          <form onSubmit={handleSubmit(onSubmit)} noValidate>
            <div className="form-group">
              <label className="form-label">Full name</label>
              <input
                {...register('name')}
                type="text"
                placeholder="Your name"
                className={`form-input${errors.name ? ' error' : ''}`}
              />
              {errors.name && <p className="form-error">{errors.name.message}</p>}
            </div>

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
                placeholder="Min. 6 characters"
                className={`form-input${errors.password ? ' error' : ''}`}
              />
              {errors.password && <p className="form-error">{errors.password.message}</p>}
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
              style={{ marginBottom: 20 }}
            >
              {isSubmitting ? 'Creating account…' : 'Create Account'}
            </button>

            <p style={{ textAlign: 'center', fontSize: 13.5, color: '#6b7280', margin: 0 }}>
              Already have an account?{' '}
              <Link to="/login" style={{ color: '#111', fontWeight: 600, textDecoration: 'none' }}>
                Sign in
              </Link>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}
