import { useRef, useState, type ChangeEvent, type FormEvent, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { api } from '../api/client';
import { useAuthStore, type User } from '../store/authStore';
import { useBankStore } from '../store/bankStore';
import { resizeToDataUrl } from '../utils/image';
import { Avatar } from '../components/Profile/Avatar';
import { AuthField } from '../components/Auth/AuthField';

type Msg = { type: 'ok' | 'error'; text: string } | null;

const Card = ({ title, children }: { title: string; children: ReactNode }) => (
  <div className='rounded-2xl border border-white/10 bg-[#141414] p-6'>
    <h2 className='mb-5 font-sans text-lg font-medium text-white'>{title}</h2>
    {children}
  </div>
);

const Notice = ({ msg }: { msg: Msg }) =>
  msg ? (
    <p className={`font-sans text-sm ${msg.type === 'ok' ? 'text-lime-300' : 'text-red-400'}`}>
      {msg.text}
    </p>
  ) : null;

const errText = (e: unknown) => (e instanceof Error ? e.message : 'Something went wrong');

const inputClass =
  'h-12 w-full rounded-xl border border-white/10 bg-white/5 px-4 font-sans text-sm text-white outline-none placeholder:text-white/30 focus:border-lime-300';

const ProfileSection = () => {
  const user = useAuthStore((s) => s.user);
  const updateUser = useAuthStore((s) => s.updateUser);
  const fileRef = useRef<HTMLInputElement>(null);
  const [name, setName] = useState(user?.name ?? '');
  const [msg, setMsg] = useState<Msg>(null);
  const [busy, setBusy] = useState(false);

  if (!user) return null;

  const saveAvatar = async (avatar: string | null) => {
    const data = await api<{ user: User }>('/profile/avatar', { method: 'PUT', body: { avatar } });
    updateUser(data.user);
  };

  const onFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setMsg(null);
    setBusy(true);
    try {
      await saveAvatar(await resizeToDataUrl(file));
      setMsg({ type: 'ok', text: 'Avatar updated' });
    } catch (err) {
      setMsg({ type: 'error', text: errText(err) });
    } finally {
      setBusy(false);
    }
  };

  const removeAvatar = async () => {
    setMsg(null);
    setBusy(true);
    try {
      await saveAvatar(null);
      setMsg({ type: 'ok', text: 'Avatar removed' });
    } catch (err) {
      setMsg({ type: 'error', text: errText(err) });
    } finally {
      setBusy(false);
    }
  };

  const saveName = async (e: FormEvent) => {
    e.preventDefault();
    setMsg(null);
    setBusy(true);
    try {
      const data = await api<{ user: User }>('/profile', { method: 'PATCH', body: { name } });
      updateUser(data.user);
      setName(data.user.name);
      setMsg({ type: 'ok', text: 'Name updated' });
    } catch (err) {
      setMsg({ type: 'error', text: errText(err) });
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card title='Profile'>
      <div className='flex flex-wrap items-center gap-5'>
        <Avatar name={user.name} src={user.avatar} size={80} />
        <div className='flex flex-wrap gap-2'>
          <input ref={fileRef} type='file' accept='image/*' onChange={onFile} className='hidden' />
          <button
            type='button'
            disabled={busy}
            onClick={() => fileRef.current?.click()}
            className='cursor-pointer rounded-xl bg-lime-300 px-4 py-2.5 font-sans text-sm font-medium text-black hover:bg-lime-200 disabled:opacity-60'
          >
            Upload photo
          </button>
          {user.avatar && (
            <button
              type='button'
              disabled={busy}
              onClick={removeAvatar}
              className='cursor-pointer rounded-xl border border-white/10 px-4 py-2.5 font-sans text-sm text-white/80 hover:bg-white/5 disabled:opacity-60'
            >
              Remove
            </button>
          )}
        </div>
      </div>
      <form onSubmit={saveName} className='mt-6 flex flex-col gap-3'>
        <label className='font-sans text-sm font-light text-white/80'>Full name</label>
        <input value={name} onChange={(e) => setName(e.target.value)} className={inputClass} />
        <div>
          <label className='font-sans text-sm font-light text-white/80'>Email</label>
          <p className='mt-1 font-sans text-sm text-white/50'>{user.email}</p>
        </div>
        <Notice msg={msg} />
        <button
          type='submit'
          disabled={busy || name.trim() === user.name}
          className='h-12 w-full cursor-pointer rounded-xl bg-lime-300 font-sans text-sm font-medium text-black hover:bg-lime-200 disabled:cursor-not-allowed disabled:opacity-50 sm:w-48'
        >
          Save name
        </button>
      </form>
    </Card>
  );
};

const passwordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Enter your current password'),
    newPassword: z.string().min(8, 'At least 8 characters'),
    confirmPassword: z.string(),
  })
  .refine((d) => d.newPassword === d.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

type PasswordValues = z.infer<typeof passwordSchema>;

const PasswordSection = () => {
  const isDemo = useAuthStore((s) => s.user?.isDemo);
  const [msg, setMsg] = useState<Msg>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<PasswordValues>({ resolver: zodResolver(passwordSchema) });

  if (isDemo) {
    return (
      <Card title='Change password'>
        <p className='font-sans text-sm text-white/50'>Not available in the demo account.</p>
      </Card>
    );
  }

  const onSubmit = async ({ currentPassword, newPassword }: PasswordValues) => {
    setMsg(null);
    try {
      await api('/profile/password', { method: 'POST', body: { currentPassword, newPassword } });
      reset();
      setMsg({ type: 'ok', text: 'Password changed' });
    } catch (err) {
      setMsg({ type: 'error', text: errText(err) });
    }
  };

  return (
    <Card title='Change password'>
      <form onSubmit={handleSubmit(onSubmit)} noValidate className='flex flex-col gap-4'>
        <AuthField
          label='Current password'
          type='password'
          placeholder='Current password'
          autoComplete='current-password'
          registration={register('currentPassword')}
          error={errors.currentPassword?.message}
        />
        <AuthField
          label='New password'
          type='password'
          placeholder='Min 8 characters'
          autoComplete='new-password'
          registration={register('newPassword')}
          error={errors.newPassword?.message}
        />
        <AuthField
          label='Confirm new password'
          type='password'
          placeholder='Repeat new password'
          autoComplete='new-password'
          registration={register('confirmPassword')}
          error={errors.confirmPassword?.message}
        />
        <Notice msg={msg} />
        <button
          type='submit'
          disabled={isSubmitting}
          className='h-12 w-full cursor-pointer rounded-xl bg-lime-300 font-sans text-sm font-medium text-black hover:bg-lime-200 disabled:opacity-60 sm:w-48'
        >
          {isSubmitting ? 'Saving...' : 'Update password'}
        </button>
      </form>
    </Card>
  );
};

const DangerSection = () => {
  const navigate = useNavigate();
  const isDemo = useAuthStore((s) => s.user?.isDemo);
  const logout = useAuthStore((s) => s.logout);
  const [password, setPassword] = useState('');
  const [msg, setMsg] = useState<Msg>(null);
  const [busy, setBusy] = useState(false);

  if (isDemo) return null;

  const remove = async (e: FormEvent) => {
    e.preventDefault();
    if (!window.confirm('Delete your profile permanently? This cannot be undone.')) return;
    setMsg(null);
    setBusy(true);
    try {
      await api('/profile', { method: 'DELETE', body: { password } });
      useBankStore.getState().reset();
      logout();
      navigate('/');
    } catch (err) {
      setMsg({ type: 'error', text: errText(err) });
      setBusy(false);
    }
  };

  return (
    <div className='rounded-2xl border border-red-500/30 bg-red-500/5 p-6'>
      <h2 className='font-sans text-lg font-medium text-red-400'>Delete profile</h2>
      <p className='mt-2 font-sans text-sm font-light text-white/60'>
        Removes your profile, accounts and history. Withdraw all funds first.
      </p>
      <form onSubmit={remove} className='mt-4 flex flex-col gap-3 sm:max-w-sm'>
        <input
          type='password'
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder='Confirm with your password'
          className={inputClass}
        />
        <Notice msg={msg} />
        <button
          type='submit'
          disabled={busy || !password}
          className='h-12 cursor-pointer rounded-xl bg-red-500 font-sans text-sm font-medium text-white hover:bg-red-400 disabled:cursor-not-allowed disabled:opacity-50'
        >
          Delete profile
        </button>
      </form>
    </div>
  );
};

const SettingsPage = () => (
  <section className='mx-auto mt-10 flex w-full max-w-3xl flex-col gap-6 px-5 pb-16 md:mt-12'>
    <h1 className='font-sans text-3xl font-medium text-lime-300 md:text-4xl'>Settings</h1>
    <ProfileSection />
    <PasswordSection />
    <DangerSection />
  </section>
);

export default SettingsPage;
