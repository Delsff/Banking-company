import { Link } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import { Avatar } from '../Profile/Avatar';

export const AuthLinks = () => {
  const token = useAuthStore((s) => s.token);
  const user = useAuthStore((s) => s.user);

  if (!token) {
    return (
      <div className='flex items-center gap-3'>
        <Link to='/login' className='font-sans text-sm text-white/80 hover:text-lime-300'>
          Log in
        </Link>
        <Link
          to='/register'
          className='rounded-full bg-lime-300 px-5 py-2 font-sans text-sm font-medium text-black hover:bg-lime-200'
        >
          Get started
        </Link>
      </div>
    );
  }

  return (
    <Link to='/profile' className='flex items-center gap-2'>
      <Avatar name={user?.name} src={user?.avatar} size={36} />
      <span className='hidden font-sans text-sm text-white/80 sm:block'>Profile</span>
    </Link>
  );
};
