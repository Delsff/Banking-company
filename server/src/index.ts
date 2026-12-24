import { CLIENT_ORIGIN, PORT } from './config';
import express from 'express';
import cors from 'cors';
import authRouter from './routesAuth/auth';
import accountsRouter from './routes/accounts';
import profileRouter from './routes/profile';
import { errorHandler } from './middleware/error';

const app = express();

app.use(
  cors({
    origin: CLIENT_ORIGIN.split(',').map((s) => s.trim()),
  }),
);
app.use(express.json({ limit: '300kb' }));

app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});
app.use('/api/auth', authRouter);
app.use('/api/accounts', accountsRouter);
app.use('/api/profile', profileRouter);

app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`API running on http://localhost:${PORT}`);
});
