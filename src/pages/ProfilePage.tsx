import { useEffect, useState } from 'react';
import { useAuthStore } from '../store/authStore';
import { useBankStore } from '../store/bankStore';
import { formatMoney } from '../utils/money';
import { AccountList } from '../components/Profile/AccountList';
import { NewAccountForm } from '../components/Profile/NewAccountForm';
import { MoneyActions } from '../components/Profile/MoneyActions';
import { TransactionList } from '../components/Profile/TransactionList';

const ProfilePage = () => {
  const user = useAuthStore((s) => s.user);
  const accounts = useBankStore((s) => s.accounts);
  const selectedId = useBankStore((s) => s.selectedId);
  const loaded = useBankStore((s) => s.loaded);
  const fetchAccounts = useBankStore((s) => s.fetchAccounts);
  const deleteAccount = useBankStore((s) => s.deleteAccount);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    fetchAccounts().catch((e) =>
      setError(e instanceof Error ? e.message : 'Failed to load accounts'),
    );
  }, [fetchAccounts]);

  const selected = accounts.find((a) => a.id === selectedId) ?? null;
  const total = accounts.reduce((sum, a) => sum + a.balance, 0);

  const copyIban = async () => {
    if (!selected) return;
    try {
      await navigator.clipboard.writeText(selected.iban);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {}
  };

  const handleDelete = async () => {
    if (!selected || !window.confirm(`Close account "${selected.name}"?`)) return;
    setError(null);
    try {
      await deleteAccount(selected.id);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to close account');
    }
  };

  return (
    <section className='mx-auto mt-10 w-full max-w-5xl px-5 pb-16 md:mt-12'>
      <div>
        <p className='font-sans text-sm font-light text-white/60'>Welcome back,</p>
        <h1 className='font-sans text-3xl font-medium text-lime-300 md:text-4xl'>{user?.name}</h1>
      </div>
      <div className='mt-8 rounded-3xl border border-white/10 bg-[#141414] p-6'>
        <p className='font-sans text-sm font-light text-white/60'>Total balance</p>
        <p className='mt-1 font-sans text-4xl font-medium text-white'>{formatMoney(total)}</p>
      </div>
      {error && <p className='mt-4 font-sans text-sm text-red-400'>{error}</p>}
      {!loaded ? (
        <p className='mt-8 font-sans text-sm text-white/50'>Loading...</p>
      ) : (
        <div className='mt-8 grid gap-6 lg:grid-cols-[320px_1fr]'>
          <div className='flex flex-col gap-4'>
            <AccountList />
            <NewAccountForm />
          </div>
          {selected ? (
            <div className='flex flex-col gap-6'>
              <div className='flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-white/5 p-4'>
                <div className='min-w-0'>
                  <p className='font-sans text-sm font-medium text-white'>{selected.name}</p>
                  <p className='break-all font-sans text-xs font-light text-white/50'>
                    {selected.iban}
                  </p>
                </div>
                <button
                  type='button'
                  onClick={copyIban}
                  className='shrink-0 cursor-pointer rounded-xl border border-white/10 px-3 py-2 font-sans text-xs text-white/80 hover:bg-white/10'
                >
                  {copied ? 'Copied!' : 'Copy IBAN'}
                </button>
              </div>
              <MoneyActions key={selected.id} account={selected} />
              <div className='rounded-2xl border border-white/10 bg-white/5 p-4 sm:p-6'>
                <div className='mb-2 flex items-center justify-between'>
                  <h2 className='font-sans text-lg font-medium text-white'>History</h2>
                  <button
                    type='button'
                    onClick={handleDelete}
                    className='cursor-pointer font-sans text-xs text-white/40 hover:text-red-400'
                  >
                    Close account
                  </button>
                </div>
                <TransactionList currency={selected.currency} />
              </div>
            </div>
          ) : (
            <p className='font-sans text-sm text-white/50'>
              Open your first account to get started.
            </p>
          )}
        </div>
      )}
    </section>
  );
};

export default ProfilePage;
