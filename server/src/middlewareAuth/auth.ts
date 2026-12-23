import type { RequestHandler } from 'express';
import jwt from 'jsonwebtoken';
import { JWT_SECRET } from '../config';
import { HttpError } from '../middleware/error';
import { error } from 'node:console';

declare global {
  namespace Express {
    interface Request {
      userId: number;
    }
  }
}

export const signToken = (userId: number) =>
  jwt.sign({ uid: userId }, JWT_SECRET, { expiresIn: 60 * 60 * 24 * 7 });

export const requireAuth: RequestHandler = (req, _res, next) => {
  const header = req.headers.authorization;
  const token = header?.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) throw new HttpError(401, 'Not authenticated');
  try {
    const payload = jwt.verify(token, JWT_SECRET) as unknown as { uid: number };
    req.userId = payload.uid;
    next();
  } catch {
    throw new HttpError(401, 'Invalid or expired token');
  }
};
