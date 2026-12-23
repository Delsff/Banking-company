import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { prisma } from '../db';
import { requireAuth } from '../middlewareAuth/auth';
import { HttpError } from '../middleware/error';
import { publicUser } from '../lib/user';

const router = Router();
router.use(requireAuth);

const nameSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(60),
});

const avatarSchema = z.object({
  avatar: z
    .string()
    .max(150_000, 'Image is too large')
    .regex(/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/, 'Invalid image')
    .nullable(),
});

const passwordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: z.string().min(8, 'New password must be at least 8 characters').max(72),
});

const deleteSchema = z.object({
  password: z.string().min(1, 'Password is required'),
});

const getUser = async (id: number) => {
  const user = await prisma.user.findUnique({ where: { id } });
  if (!user) throw new HttpError(401, 'User not found');
  return user;
};

const blockDemo = (user: { isDemo: boolean }) => {
  if (user.isDemo) throw new HttpError(403, 'Not available in the demo account');
};

router.patch('/', async (req, res) => {
  const { name } = nameSchema.parse(req.body);
  const user = await prisma.user.update({ where: { id: req.userId }, data: { name } });
  res.json({ user: publicUser(user) });
});

router.put('/avatar', async (req, res) => {
  const { avatar } = avatarSchema.parse(req.body);
  const user = await prisma.user.update({ where: { id: req.userId }, data: { avatar } });
  res.json({ user: publicUser(user) });
});

router.post('/password', async (req, res) => {
  const { currentPassword, newPassword } = passwordSchema.parse(req.body);
  const user = await getUser(req.userId);
  blockDemo(user);
  if (!(await bcrypt.compare(currentPassword, user.passwordHash))) {
    throw new HttpError(400, 'Current password is incorrect');
  }
  if (currentPassword === newPassword) {
    throw new HttpError(400, 'New password must be different from the current one');
  }
  await prisma.user.update({
    where: { id: user.id },
    data: { passwordHash: await bcrypt.hash(newPassword, 10) },
  });
  res.json({ ok: true });
});

router.delete('/', async (req, res) => {
  const { password } = deleteSchema.parse(req.body);
  const user = await getUser(req.userId);
  blockDemo(user);

  if (!(await bcrypt.compare(password, user.passwordHash))) {
    throw new HttpError(400, 'Password is incorrect');
  }

  const { _sum } = await prisma.account.aggregate({
    where: { userId: user.id },
    _sum: { balance: true },
  });
  if ((_sum.balance ?? 0) > 0) {
    throw new HttpError(400, 'Withdraw all funds before deleting your profile');
  }

  await prisma.user.delete({ where: { id: user.id } });
  res.status(204).end();
});

export default router;
