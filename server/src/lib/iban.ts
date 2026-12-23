import { randomInt } from 'node:crypto';

export const newIban = () => {
  let digits = '';
  for (let i = 0; i < 22; i++) digits += randomInt(0, 10);
  return `CZ${digits}`;
};
