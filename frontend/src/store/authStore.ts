import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { UserDto } from '../types';

const ACCESS_TOKEN_KEY = 'accessToken';

interface AuthState {
  user: UserDto | null;
  accessToken: string | null;

  setAuth: (user: UserDto, token: string) => void;
  setToken: (token: string) => void;
  clearAuth: () => void;

  isAuthenticated: () => boolean;
  hasRole: (role: UserDto['roles'][number]) => boolean;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      accessToken: null,

      setAuth(user, token) {
        localStorage.setItem(ACCESS_TOKEN_KEY, token);
        set({ user, accessToken: token });
      },

      setToken(token) {
        localStorage.setItem(ACCESS_TOKEN_KEY, token);
        set({ accessToken: token });
      },

      clearAuth() {
        localStorage.removeItem(ACCESS_TOKEN_KEY);
        set({ user: null, accessToken: null });
      },

      isAuthenticated: () => !!get().accessToken,

      hasRole: (role) => get().user?.roles.includes(role) ?? false,
    }),
    {
      name: 'auth',          // localStorage key for the persisted slice
      // Only persist user; the token is also kept in plain localStorage so
      // the axios interceptor can read it without going through zustand.
      partialize: (state) => ({ user: state.user, accessToken: state.accessToken }),
    },
  ),
);
