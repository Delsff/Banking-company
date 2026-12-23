import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type User = {
  id: number;
  email: string;
  name: string;
  avatar: string | null;
  isDemo: boolean;
};

type AuthState = {
  token: string | null;
  user: User | null;
  setAuth: (token: string, user: User) => void;
  updateUser: (user: Partial<User>) => void;
  logout: () => void;
};

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      token: null,
      user: null,
      setAuth: (token, user) => set({ token, user }),
      updateUser: (patch) => set((s) => ({ user: s.user ? { ...s.user, ...patch } : null })),
      logout: () => set({ token: null, user: null }),
    }),
    { name: 'auth' },
  ),
);
