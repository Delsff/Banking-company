import { useState } from 'react';
import { useBankStore, type AccountType } from '../../store/bankStore';

export const NewAccountForm = () => {
  const createAccount = useBankStore((s) => s.createAccount);
  const [name, setName] = useState('');
  const [type, setType] = useState<AccountType>('CHECKING');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      await createAccount(name, type);
      setName('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setBusy(false);
    }
  };
  return (
    <form
      onSubmit={submit}
      className='flex flex-col gap-3 rounded-2xl border border-white/10 bg-white/5 p-4'
    >
      <p className='font-sans text-sm font-medium text-white'>Open new account</p>
      <input
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder='Account name'
        className='h-11 rounded-xl border border-white/10 bg-white/5 px-4 font-sans text-sm text-white outline-none placeholder:text-white/30 focus:border-lime-300'
      />
      <select
        value={type}
        onChange={(e) => setType(e.target.value as AccountType)}
        className='h-11 rounded-xl border border-white/10 bg-[#141414] px-4 font-sans text-sm text-white outline-none focus:border-lime-300'
      >
        <option value='CHECKING'>Checking</option>
        <option value='SAVINGS'>Savings</option>
      </select>
      {error && <p className='font-sans text-xs text-red-400'>{error}</p>}
      <button
        type='submit'
        disabled={busy}
        className='h-11 cursor-pointer rounded-xl bg-lime-300 font-sans text-sm font-medium text-black hover:bg-lime-200 disabled:opacity-60'
      >
        {busy ? 'Opening...' : 'Open account'}
      </button>
    </form>
  );
};
