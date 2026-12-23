import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import { useBankStore } from '../../store/bankStore';
import { Avatar } from './Avatar';

const tabClass = ({ isActive }: { isActive: boolean }) =>
  `rounded-full px-4 py-2 font-sans text-sm transition-colors ${
    isActive ? 'bg-lime-300 text-black' : 'text-white/70 hover:bg-white/10'
  }`;

export const ProfileLayout = () => {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);

  const handleLogout = () => {
    useBankStore.getState().reset();
    logout();
    navigate('/login');
  };

  return (
    <div>
      <header className='border-b border-white/10'>
        <div className='mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-5 py-4'>
          <div className='flex flex-wrap items-center gap-4'>
            <Link to='/' className='font-sans text-sm text-white/70 hover:text-lime-300'>
              ← Home
            </Link>
            <nav className='flex gap-1'>
              <NavLink to='/profile' end className={tabClass}>
                Dashboard
              </NavLink>
              <NavLink to='/profile/settings' className={tabClass}>
                Settings
              </NavLink>
            </nav>
          </div>

          <div className='flex items-center gap-3'>
            <Avatar name={user?.name} src={user?.avatar} size={36} />
            <span className='hidden font-sans text-sm text-white/80 sm:block'>{user?.name}</span>
            <button
              type='button'
              onClick={handleLogout}
              className='cursor-pointer rounded-xl border border-white/10 px-4 py-2 font-sans text-sm text-white/80 hover:bg-white/5'
            >
              Log out
            </button>
          </div>
        </div>
      </header>

      {user?.isDemo && (
        <div className='bg-lime-300/10 px-5 py-2 text-center font-sans text-xs text-lime-300'>
          You are using the demo account. Data resets on every demo login; password change and
          profile deletion are disabled.
        </div>
      )}

      <Outlet />
    </div>
  );
};
