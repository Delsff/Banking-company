import { Router } from 'express';
import { iban, z } from 'zod';
import { prisma } from '../db';
import { requireAuth } from '../middlewareAuth/auth';
import { HttpError } from '../middleware/error';
import { newIban } from '../lib/iban';

const router = Router();
router.use(requireAuth);

const amountSchema = z
  .number()
  .positive('Amount must be greater than 0')
  .max(1_000_000, 'Amount is too large')
  .transform((v) => Math.round(v * 100));

const moneySchema = z.object({
  amount: amountSchema,
  description: z.string().trim().max(140).optional(),
});

const createSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(40),
  type: z.enum(['CHECKING', 'SAVINGS']),
});

const transferSchema = z.object({
  fromAccountId: z.number().int(),
  toIban: z.string().trim().toUpperCase().min(10, 'Invalid IBAN').max(34),
  amount: amountSchema,
  description: z.string().trim().max(140).optional(),
});

const parseId = (raw: string) => {
  const id = Number(raw);
  if (!Number.isInteger(id)) throw new HttpError(400, 'Invalid account id');
  return id;
};

router.get('/', async (req, res) => {
  const accounts = await prisma.account.findMany({
    where: { userId: req.userId },
    orderBy: { id: 'asc' },
  });
  res.json(accounts);
});

router.post('/', async (req, res) => {
  const { name, type } = createSchema.parse(req.body);
  const count = await prisma.account.count({ where: { userId: req.userId } });
  if (count >= 10) throw new HttpError(400, 'Account limit reached (10)');
  const account = await prisma.account.create({
    data: { name, type, iban: newIban(), userId: req.userId },
  });
  res.status(201).json(account);
});

router.delete('/:id', async (req, res) => {
  const id = parseId(req.params.id);
  const account = await prisma.account.findFirst({ where: { id, userId: req.userId } });
  if (!account) throw new HttpError(404, 'Account not found');
  if (account.balance !== 0)
    throw new HttpError(400, 'Withdraw all funds before closing the account');
  await prisma.account.delete({ where: { id } });
  res.status(204).end();
});

router.get('/:id/transactions', async (req, res) => {
  const id = parseId(req.params.id);
  const account = await prisma.account.findFirst({ where: { id, userId: req.userId } });
  if (!account) throw new HttpError(404, 'Account not found');
  const transactions = await prisma.transaction.findMany({
    where: { accountId: id },
    orderBy: { id: 'desc' },
    take: 50,
  });
  res.json(transactions);
});

router.post('/:id/deposit', async (req, res) => {
  const id = parseId(req.params.id);
  const { amount, description } = moneySchema.parse(req.body);
  const updated = await prisma.$transaction(async (tx: any) => {
    const account = await tx.account.findFirst({ where: { id, userId: req.userId } });
    if (!account) throw new HttpError(404, 'Account not found');
    const next = await tx.account.update({
      where: { id },
      data: { balance: { increment: amount } },
    });
    await tx.transaction.create({
      data: { accountId: id, type: 'DEPOSIT', amount, balanceAfter: next.balance, description },
    });
    return next;
  });
  res.json(updated);
});

router.post('/:id/withdraw', async (req, res) => {
  const id = parseId(req.params.id);
  const { amount, description } = moneySchema.parse(req.body);
  const updated = await prisma.$transaction(async (tx: any) => {
    const r = await tx.account.updateMany({
      where: { id, userId: req.userId, balance: { gte: amount } },
      data: { balance: { decrement: amount } },
    });
    if (r.count === 0) {
      const exists = await tx.account.findFirst({ where: { id, userId: req.userId } });
      throw new HttpError(exists ? 400 : 404, exists ? 'Insufficient funds' : 'Account not found');
    }
    const next = await tx.account.findUniqueOrThrow({ where: { id } });
    await tx.transaction.create({
      data: { accountId: id, type: 'WITHDRAW', amount, balanceAfter: next.balance, description },
    });
    return next;
  });
  res.json(updated);
});

router.post('/transfer', async (req, res) => {
  const { fromAccountId, toIban, amount, description } = transferSchema.parse(req.body);
  const updated = await prisma.$transaction(async (tx: any) => {
    const from = await tx.account.findFirst({ where: { id: fromAccountId, userId: req.userId } });
    if (!from) throw new HttpError(404, 'Source account not found');
    const to = await tx.account.findUnique({ where: { iban: toIban } });
    if (!to) throw new HttpError(404, 'Recipient account not found');
    if (to.id === from.id) throw new HttpError(400, 'Cannot transfer to the same account');
    if (to.currency !== from.currency) throw new HttpError(400, 'Currencies do not match');

    const r = await tx.account.updateMany({
      where: { id: from.id, balance: { gte: amount } },
      data: { balance: { decrement: amount } },
    });
    if (r.count === 0) throw new HttpError(400, 'Insufficient funds');

    const nextFrom = await tx.account.findUniqueOrThrow({ where: { id: from.id } });
    const nextTo = await tx.account.update({
      where: { id: to.id },
      data: { balance: { increment: amount } },
    });

    await tx.transaction.createMany({
      data: [
        {
          accountId: from.id,
          type: 'TRANSFER_OUT',
          amount,
          balanceAfter: nextFrom.balance,
          description: description || `To ${to.iban}`,
        },
        {
          accountId: to.id,
          type: 'TRANSFER_IN',
          amount,
          balanceAfter: nextTo.balance,
          description: description || `From ${from.iban}`,
        },
      ],
    });
    return nextFrom;
  });
  res.json(updated);
});

export default router;
