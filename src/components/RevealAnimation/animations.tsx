import { motion } from 'motion/react';
import type { ReactNode } from 'react';

const smooth = [0.16, 1, 0.3, 1] as const;

export const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12, delayChildren: 0.08 } },
};

export const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  show: {
    opacity: 1,
    y: 0,
    transition: {
      y: { duration: 0.9, ease: smooth },
      opacity: { duration: 0.7, ease: 'easeOut' as const },
    },
  },
};

export const slideLeft = {
  hidden: { opacity: 0, x: -40 },
  show: {
    opacity: 1,
    x: 0,
    transition: {
      x: { duration: 0.9, ease: smooth },
      opacity: { duration: 0.7, ease: 'easeOut' as const },
    },
  },
};

export const slideRight = {
  hidden: { opacity: 0, x: 40 },
  show: {
    opacity: 1,
    x: 0,
    transition: {
      x: { duration: 0.9, ease: smooth },
      opacity: { duration: 0.7, ease: 'easeOut' as const },
    },
  },
};

export const tabContent = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { duration: 0.25, staggerChildren: 0.08, delayChildren: 0.05 },
  },
  exit: { opacity: 0, transition: { duration: 0.2, ease: 'easeInOut' as const } },
};

export const cardItem = {
  hidden: { opacity: 0, y: 20, scale: 0.985 },
  show: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      y: { duration: 0.8, ease: smooth },
      scale: { duration: 0.8, ease: smooth },
      opacity: { duration: 0.6, ease: 'easeOut' as const },
    },
  },
};

export const Reveal = ({ children, className }: { children: ReactNode; className?: string }) => (
  <motion.div
    className={className}
    variants={fadeUp}
    initial='hidden'
    whileInView='show'
    viewport={{ once: true, amount: 0.2, margin: '0px 0px -60px 0px' }}
  >
    {children}
  </motion.div>
);
