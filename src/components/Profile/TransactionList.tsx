import { useBankStore } from '../../store/bankStore';
import { formatMoney } from '../../utils/money';

const labels = {
  DEPOSIT: 'Deposit',
  WITHDRAW: 'Withdrawa',
  TRANSFER_IN: 'Transfer in',
  TRANSFER_OUT: 'Transfer out',
} as const;

export const TransactionList = ({ currency }: { currency: string }) => {
  const transactions = useBankStore((s) => s.transactions);
  if (transactions.length === 0) {
    return <p className='font-sans text-sm font-light text-white/50'>No transactions yet.</p>;
  }
  return (
    <ul className='flex flex-col divide-y divide-white/10'>
      {transactions.map((t) => {
        const income = t.type === 'DEPOSIT' || t.type === 'TRANSFER_IN';
        return (
          <li key={t.id} className='flex items-center justify-between gap-4 py-3'>
            <div className='min-w-0'>
              <p className='font-sans text-sm text-white'>{labels[t.type]}</p>
              <p className='truncate font-sans text-xs font-light text-white/40'>
                {t.description ? `${t.description}` : ''}
                {new Date(t.createdAt).toLocaleString()}
              </p>
            </div>
            <div className='text-right'>
              <p
                className={`font-sans text-sm font-medium ${income ? 'text-lime-300' : 'text-red-400'}`}
              >
                {income ? '+' : '-'}
                {formatMoney(t.amount, currency)}
              </p>
              <p className='font-sans text-xs font-light text-white/40'>
                {formatMoney(t.balanceAfter, currency)}
              </p>
            </div>
          </li>
        );
      })}
    </ul>
  );
};
