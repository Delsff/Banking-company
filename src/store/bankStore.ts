import { create } from 'zustand';
import { api } from '../api/client';

export type AccountType = 'CHECKING' | 'SAVINGS';

export type Account = {
  id: number;
  name: string;
  type: AccountType;
  currency: string;
  balance: number;
  iban: string;
};

export type Transaction = {
  id: number;
  type: 'DEPOSIT' | 'WITHDRAW' | 'TRANSFER_IN' | 'TRANSFER_OUT';
  amount: number;
  balanceAfter: number;
  description: string | null;
  createdAt: string;
};

type BankState = {
  accounts: Account[];
  selectedId: number | null;
  transactions: Transaction[];
  loaded: boolean;
  fetchAccounts: () => Promise<void>;
  loadTransactions: () => Promise<void>;
  selectAccount: (id: number) => Promise<void>;
  createAccount: (name: string, type: AccountType) => Promise<void>;
  deleteAccount: (id: number) => Promise<void>;
  deposit: (id: number, amount: number, description?: string) => Promise<void>;
  withdraw: (id: number, amount: number, description?: string) => Promise<void>;
  transfer: (
    fromAccountId: number,
    toIban: string,
    amount: number,
    description?: string,
  ) => Promise<void>;
  reset: () => void;
};

export const useBankStore = create<BankState>((set, get) => ({
  accounts: [],
  selectedId: null,
  transactions: [],
  loaded: false,
  fetchAccounts: async () => {
    const accounts = await api<Account[]>('/accounts');
    const current = get().selectedId;
    const selectedId = accounts.some((a) => a.id === current) ? current : (accounts[0]?.id ?? null);
    set({ accounts, selectedId, loaded: true });
    await get().loadTransactions;
  },
  loadTransactions: async () => {
    const id = get().selectedId;
    if (id === null) return set({ transactions: [] });
    const transactions = await api<Transaction[]>(`/accounts/${id}/transactions`);
    set({ transactions });
  },
  selectAccount: async (id) => {
    set({ selectedId: id });
    await get().loadTransactions();
  },
  createAccount: async (name, type) => {
    const created = await api<Account>('/accounts', { method: 'POST', body: { name, type } });
    set({ selectedId: created.id });
    await get().fetchAccounts();
  },
  deleteAccount: async (id) => {
    await api(`/accounts/${id}`, { method: 'DELETE' });
    await get().fetchAccounts();
  },
  deposit: async (id, amount, description) => {
    await api(`/accounts/${id}/deposit`, { method: 'POST', body: { amount, description } });
    await get().fetchAccounts();
  },
  withdraw: async (id, amount, description) => {
    await api(`/accounts/${id}/withdraw`, { method: 'POST', body: { amount, description } });
    await get().fetchAccounts();
  },
  transfer: async (fromAccountId, toIban, amount, description) => {
    await api('/accounts/transfer', {
      method: 'POST',
      body: { fromAccountId, toIban, amount, description },
    });
    await get().fetchAccounts();
  },
  reset: () => set({ accounts: [], selectedId: null, transactions: [], loaded: false }),
}));
