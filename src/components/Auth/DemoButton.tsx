import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../../api/client';
import { useAuthStore, type User } from '../../store/authStore';

export const DemoButton = () => {
  const navigate = useNavigate();
  const setAuth = useAuthStore((s) => s.setAuth);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const start = async () => {
    setBusy(true);
    setError(null);
    try {
      const data = await api<{ token: string; user: User }>('/auth/demo', { method: 'POST' });
      setAuth(data.token, data.user);
      navigate('/profile');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className='mx-auto mt-4 w-full max-w-md'>
      <button
        type='button'
        onClick={start}
        disabled={busy}
        className='h-14 w-full cursor-pointer rounded-xl border border-lime-300/40 font-sans text-sm font-medium text-lime-300 transition hover:bg-lime-300/10 disabled:opacity-60'
      >
        {busy ? 'Loading demo...' : 'Try demo account'}
      </button>
      {error && <p className='mt-2 text-center font-sans text-sm text-red-400'>{error}</p>}
    </div>
  );
};
