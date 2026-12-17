import { z } from 'zod';

export const signupSchema = z.object({
  username: z
    .string({ error: 'username must be a string' })
    .trim()
    .min(3, 'username must be at least 3 characters')
    .max(30, 'username must be at most 30 characters'),
  email: z
    .string({ error: 'email must be a string' })
    .trim()
    .toLowerCase()
    .email('invalid email address'),
  password: z
    .string({ error: 'password must be a string' })
    .min(6, 'password must be at least 6 characters')
    .max(100, 'password is too long'),
});

export const loginSchema = z.object({
  email: z
    .string({ error: 'email must be a string' })
    .trim()
    .toLowerCase()
    .email('invalid email address'),
  password: z
    .string({ error: 'password must be a string' })
    .min(1, 'password is required'),
});
