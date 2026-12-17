import { Router, type Request, type Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';
import { authMiddleware, type AuthenticatedRequest } from '../middleware/auth.js';
import { authLimiter } from '../middleware/ratelimit.js';
import { loginSchema, signupSchema } from '../validators/auth.js';

const router = Router();

router.post('/signup', authLimiter, async (req: Request, res: Response): Promise<void> => {
  try {
    const parsed = signupSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        error: parsed.error.issues[0]?.message ?? 'Invalid input',
      });
      return;
    }

    const { username: trimmedUsername, email: normalizedEmail, password } = parsed.data;

    // 1. Check duplicate username or email in MongoDB
    const existingUser = await User.findOne({
      $or: [{ email: normalizedEmail }, { username: trimmedUsername }],
    });

    if (existingUser) {
      res.status(409).json({ error: 'username or email already exists' });
      return;
    }

    // 2. Hash password and create user
    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({
      username: trimmedUsername,
      email: normalizedEmail,
      passwordHash,
    });

    // 3. Sign JWT token
    const jwtSecret = process.env.JWT_SECRET;
    if (!jwtSecret) {
      res.status(500).json({ error: 'JWT_SECRET is not set in environment' });
      return;
    }

    const token = jwt.sign({ userId: user._id.toString() }, jwtSecret, {
      expiresIn: '7d',
    });

    // 4. Return safe response (never return passwordHash)
    res.status(201).json({
      token,
      user: {
        id: user._id.toString(),
        username: user.username,
        email: user.email,
      },
    });
  } catch (error) {
    console.error('Signup error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.post('/login', authLimiter, async (req: Request, res: Response): Promise<void> => {
  try {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        error: parsed.error.issues[0]?.message ?? 'Invalid input',
      });
      return;
    }

    const { email: normalizedEmail, password } = parsed.data;

    const user = await User.findOne({ email: normalizedEmail });
    if (!user) {
      res.status(401).json({ error: 'invalid email or password' });
      return;
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      res.status(401).json({ error: 'invalid email or password' });
      return;
    }

    const jwtSecret = process.env.JWT_SECRET;
    if (!jwtSecret) {
      res.status(500).json({ error: 'JWT_SECRET is not set in environment' });
      return;
    }

    const token = jwt.sign({ userId: user._id.toString() }, jwtSecret, {
      expiresIn: '7d',
    });

    res.status(200).json({
      token,
      user: {
        id: user._id.toString(),
        username: user.username,
        email: user.email,
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.get(
  '/me',
  authMiddleware,
  async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
      if (!req.userId) {
        res.status(401).json({ error: 'Unauthorized' });
        return;
      }

      const user = await User.findById(req.userId).select('-passwordHash');
      if (!user) {
        res.status(404).json({ error: 'User not found' });
        return;
      }

      res.status(200).json({
        user: {
          id: user._id.toString(),
          username: user.username,
          email: user.email,
        },
      });
    } catch (error) {
      console.error('Get current user error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }
);

export default router;
