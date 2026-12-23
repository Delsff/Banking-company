import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { Navbar } from '../components/Navbar/Navbar';
import { FooterHome } from '../components/FirstPage/Footer';
import { AuthCard } from '../components/Auth/AuthCard';
import { AuthField } from '../components/Auth/AuthField';
import { Pagination } from '../components/FirstPage/Pagination/Pagination';
import { reviewsByTab } from '../components/Links/constants';
import type { TestimonialTab } from '../components/Links/constants';
import { useState } from 'react';
import { Reveal } from '../components/RevealAnimation/animations';
import { AnimatePresence } from 'motion/react';
import { fadeUp, container } from '../components/RevealAnimation/animations';
import { useAuthStore, type User } from '../store/authStore';
import { api } from '../api/client';
import { DemoButton } from '../components/Auth/DemoButton';

const testimonialTabs: { id: TestimonialTab; label: string }[] = [
  { id: 'individuals', label: 'For Individuals' },
  { id: 'businesses', label: 'For Businesses' },
];

const schema = z.object({
  email: z.string().trim().email('Invalid email'),
  password: z.string().min(1, 'Password is required'),
});

type FormValues = z.infer<typeof schema>;

export const LoginPage = () => {
  const [tab, setTab] = useState<TestimonialTab>('individuals');
  const token = useAuthStore((s) => s.token);
  const setAuth = useAuthStore((s) => s.setAuth);
  const [serverError, setServerError] = useState<string | null>(null);
  const navigate = useNavigate();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });
  if (token) return <Navigate to='/profile' replace />;
  const onSubmit = async (values: FormValues) => {
    setServerError(null);
    try {
      const data = await api<{ token: string; user: User }>('/auth/login', {
        method: 'POST',
        body: values,
      });
      setAuth(data.token, data.user);
      navigate('/profile');
    } catch (err) {
      setServerError(err instanceof Error ? err.message : 'Something went wrong');
    }
  };
  return (
    <div className='min-h-screen bg-black'>
      <header className='bg-black flow-root'>
        <Navbar />
      </header>
      <AuthCard title='Welcome back' subtitle='Log in to manage your accounts'>
        <form
          onSubmit={handleSubmit(onSubmit)}
          noValidate
          className='mx-auto flex w-full max-w-md flex-col gap-5'
        >
          <AuthField
            label='Email'
            type='email'
            placeholder='you@example.com'
            autoComplete='email'
            registration={register('email')}
            error={errors.email?.message}
          />
          <AuthField
            label='Password'
            type='password'
            placeholder='Your password'
            autoComplete='current-password'
            registration={register('password')}
            error={errors.password?.message}
          />

          {serverError && (
            <p className='text-center font-sans text-sm text-red-400'>{serverError}</p>
          )}

          <button
            type='submit'
            disabled={isSubmitting}
            className='h-14 w-full cursor-pointer rounded-xl bg-lime-300 font-sans text-sm font-medium text-black transition hover:bg-lime-200 disabled:cursor-not-allowed disabled:opacity-60'
          >
            {isSubmitting ? 'Logging in...' : 'Log in'}
          </button>

          <p className='text-center font-sans text-sm font-light text-white/60'>
            No account yet?{' '}
            <Link to='/register' className='text-lime-300 hover:underline'>
              Register
            </Link>
          </p>
        </form>
      </AuthCard>
      <DemoButton />
      <section className='mx-auto mt-40 w-full max-w-330 px-5 mb-10'>
        <motion.div
          variants={container}
          initial='hidden'
          whileInView='show'
          viewport={{ once: true, amount: 0.2 }}
          className='flex flex-col justify-between gap-8 md:flex-row md:items-end'
        >
          <div className='flex flex-col gap-4'>
            <motion.h2
              variants={fadeUp}
              className='font-sans text-3xl font-medium text-white sm:text-4xl'
            >
              Our <span className='text-lime-300'>Testimonials</span>
            </motion.h2>
            <motion.p
              variants={fadeUp}
              className='max-w-xl font-sans text-base font-light text-white'
            >
              Discover how YourBank has transformed lives with innovative digital solutions and
              personalized customer service. See why our clients trust us for a secure and
              prosperous financial journey
            </motion.p>
          </div>
          <motion.div variants={fadeUp} role='tablist' className='flex flex-wrap gap-4'>
            {testimonialTabs.map((t) => (
              <motion.button
                key={t.id}
                type='button'
                role='tab'
                aria-selected={tab === t.id}
                onClick={() => setTab(t.id)}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className={`h-12 w-45 cursor-pointer rounded-full font-sans text-base transition-colors ${
                  tab === t.id
                    ? 'bg-lime-300 text-black'
                    : 'bg-white/5 text-white backdrop-blur-md hover:bg-white/10'
                }`}
              >
                {t.label}
              </motion.button>
            ))}
          </motion.div>
        </motion.div>
        <Reveal>
          <AnimatePresence mode='wait'>
            <motion.div
              key={tab}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.3, ease: 'easeOut' }}
            >
              <Pagination reviews={reviewsByTab[tab]} />
            </motion.div>
          </AnimatePresence>
        </Reveal>
      </section>
      <FooterHome />
    </div>
  );
};
