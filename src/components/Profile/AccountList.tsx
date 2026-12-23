import { useBankStore } from '../../store/bankStore';
import { formatMoney } from '../../utils/money';

export const AccountList = () => {
  const accounts = useBankStore((s) => s.accounts);
  const selectedId = useBankStore((s) => s.selectedId);
  const selectAccount = useBankStore((s) => s.selectAccount);
  return (
    <div className='flex flex-col gap-3'>
      {accounts.map((a) => (
        <button
          key={a.id}
          type='button'
          onClick={() => selectAccount(a.id)}
          className={`cursor-pointer rounded-2xl border p-4 text-left transition-colors ${
            a.id === selectedId
              ? 'border-lime-300 bg-lime-300/5'
              : 'border-white/10 bg-white/5 hover:bg-white/10'
          }`}
        >
          <div className='flex items-center justify-between'>
            <span className='font-sans text-sm font-medium text-white'>{a.name}</span>
            <span className='font-sans text-xs  text-white/50'>
              {a.type === 'SAVINGS' ? 'Savings' : 'Checking'}
            </span>
          </div>
          <p className='mt-2 font-sans text-xl font-medium text-lime-300'>
            {formatMoney(a.balance, a.currency)}
          </p>
          <p className='mt-1 break-all font-sans text-xs font-light text-white/40'>{a.iban}</p>
        </button>
      ))}
    </div>
  );
};
