import { randomUUID } from 'node:crypto';
import bcrypt from 'bcryptjs';
import { prisma } from '../db';
import { newIban } from './iban';

export const DEMO_EMAIL = 'demo@bank.dev';
const DAY = 24 * 60 * 60 * 1000;

type Op = { type: 'DEPOSIT' | 'WITHDRAW'; amount: number; description: string; daysAgo: number };

const seed: { name: string; type: 'CHECKING' | 'SAVINGS'; ops: Op[] }[] = [
  {
    name: 'Main account',
    type: 'CHECKING',
    ops: [
      { type: 'DEPOSIT', amount: 250000, description: 'Salary', daysAgo: 20 },
      { type: 'WITHDRAW', amount: 12050, description: 'Groceries', daysAgo: 14 },
      { type: 'WITHDRAW', amount: 4999, description: 'Subscription', daysAgo: 9 },
      { type: 'DEPOSIT', amount: 30000, description: 'Freelance project', daysAgo: 5 },
      { type: 'WITHDRAW', amount: 8500, description: 'Dinner', daysAgo: 1 },
    ],
  },
  {
    name: 'Savings',
    type: 'SAVINGS',
    ops: [
      { type: 'DEPOSIT', amount: 500000, description: 'Initial deposit', daysAgo: 25 },
      { type: 'DEPOSIT', amount: 50000, description: 'Monthly saving', daysAgo: 10 },
    ],
  },
];

export async function resetDemoUser() {
  const passwordHash = await bcrypt.hash(randomUUID(), 10);

  return prisma.$transaction(async (tx: any) => {
    let user = await tx.user.findUnique({ where: { email: DEMO_EMAIL } });

    if (!user) {
      user = await tx.user.create({
        data: { email: DEMO_EMAIL, name: 'Demo User', isDemo: true, passwordHash },
      });
    } else {
      await tx.account.deleteMany({ where: { userId: user.id } });
      user = await tx.user.update({
        where: { id: user.id },
        data: { name: 'Demo User', avatar: null },
      });
    }

    for (const s of seed) {
      const account = await tx.account.create({
        data: { name: s.name, type: s.type, iban: newIban(), userId: user.id },
      });

      let balance = 0;
      const rows = s.ops.map((op) => {
        balance += op.type === 'DEPOSIT' ? op.amount : -op.amount;
        return {
          accountId: account.id,
          type: op.type,
          amount: op.amount,
          balanceAfter: balance,
          description: op.description,
          createdAt: new Date(Date.now() - op.daysAgo * DAY),
        };
      });

      await tx.transaction.createMany({ data: rows });
      await tx.account.update({ where: { id: account.id }, data: { balance } });
    }

    return user;
  });
}
