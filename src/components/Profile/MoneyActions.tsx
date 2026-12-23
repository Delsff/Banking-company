import { useState } from 'react';
import { useBankStore, type Account } from '../../store/bankStore';

type Mode = 'deposit' | 'withdraw' | 'transfer';
const modes: Mode[] = ['deposit', 'withdraw', 'transfer'];

const inputClass =
  'h-12 w-full rounded-xl border border-white/10 bg-white/5 px-4 font-sans text-sm text-white outline-none placeholder:text-white/30 focus:border-lime-300';

export const MoneyActions = ({ account }: { account: Account }) => {
  const deposit = useBankStore((s) => s.deposit);
  const withdraw = useBankStore((s) => s.withdraw);
  const transfer = useBankStore((s) => s.transfer);
  const [mode, setMode] = useState<Mode>('deposit');
  const [amount, setAmount] = useState('');
  const [iban, setIban] = useState('');
  const [note, setNote] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const accounts = useBankStore((s) => s.accounts);
  const others = accounts.filter((a) => a.id !== account.id);
  const changeMode = (m: Mode) => {
    setMode(m);
    setError(null);
    setSuccess(null);
  };
  const submit = async (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    const value = Number(amount);
    if (!Number.isFinite(value) || value <= 0) {
      setError('Enter a valid amount');
      return;
    }
    setBusy(true);
    try {
      const description = note.trim() || undefined;
      if (mode === 'deposit') await deposit(account.id, value, description);
      if (mode === 'withdraw') await withdraw(account.id, value, description);
      if (mode === 'transfer') await transfer(account.id, iban, value, description);
      setAmount('');
      setNote('');
      setIban('');
      setSuccess('Done');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className='rounded-2xl border border-white/10 bg-white/5 p-4 sm:p-6'>
      <div className='mb-5 flex gap-2'>
        {modes.map((m) => (
          <button
            key={m}
            type='button'
            onClick={() => changeMode(m)}
            className={`cursor-pointer rounded-full px-4 py-2 font-sans text-sm capitalize transition-colors ${
              mode === m ? 'bg-lime-300 text-black' : 'bg-white/5 text-white/70 hover:bg-white/10'
            }`}
          >
            {m}
          </button>
        ))}
      </div>
      <form onSubmit={submit} className='flex flex-col gap-3'>
        {mode === 'transfer' && others.length > 0 && (
          <select
            value=''
            onChange={(e) => setIban(e.target.value)}
            className='h-12 w-full rounded-xl border border-white/10 bg-[#141414] px-4 font-sans text-sm text-white/70 outline-none focus:border-lime-300'
          >
            <option value=''>Pick one of my accounts...</option>
            {others.map((a) => (
              <option key={a.id} value={a.iban}>
                {a.name}
              </option>
            ))}
          </select>
        )}
        <input
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          inputMode='decimal'
          placeholder='Amount'
          className={inputClass}
        />
        <input
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder='Note (optional)'
          className={inputClass}
        />
        <div className='flex flex-wrap gap-2'>
          {[10, 50, 100, 500].map((v) => (
            <button
              key={v}
              type='button'
              onClick={() => setAmount(String(v))}
              className='cursor-pointer rounded-full bg-white/5 px-3 py-1.5 font-sans text-xs text-white/70 hover:bg-white/10'
            >
              ${v}
            </button>
          ))}
        </div>
        {error && <p className='font-sans text-sm text-red-400'>{error}</p>}
        {success && <p className='font-sans text-sm text-lime-300'>{success}</p>}
        <button
          type='submit'
          disabled={busy}
          className='h-12 cursor-pointer rounded-xl bg-lime-300 font-sans text-sm font-medium capitalize text-black hover:bg-lime-200 disabled:opacity-60'
        >
          {busy ? 'Processing...' : mode}
        </button>
      </form>
    </div>
  );
};
