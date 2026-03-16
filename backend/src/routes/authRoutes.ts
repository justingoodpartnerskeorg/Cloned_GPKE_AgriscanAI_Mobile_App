import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { prisma } from '../db';
import { loginSchema } from '../validators/authValidators';

export const authRouter = Router();

authRouter.post('/auth/login', async (req, res) => {
  try {
    const parsed = loginSchema.safeParse(req.body);

    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid payload', details: parsed.error.flatten() });
    }

    const farmer = await prisma.farmerRegistration.findUnique({
      where: { username: parsed.data.username },
      select: {
        id: true,
        username: true,
        password: true,
        firstName: true,
        middleName: true,
        surname: true,
        status: true,
      },
    });

    if (!farmer) {
      return res.status(401).json({
        error: 'Invalid username or password',
        code: 'INVALID_CREDENTIALS',
      });
    }

    if (farmer.status.trim().toLowerCase() !== 'active') {
      return res.status(403).json({
        error: 'Account is inactive. Please contact support.',
        code: 'ACCOUNT_INACTIVE',
      });
    }

    const isPasswordValid = await bcrypt.compare(parsed.data.password, farmer.password);

    if (!isPasswordValid) {
      return res.status(401).json({
        error: 'Invalid username or password',
        code: 'INVALID_CREDENTIALS',
      });
    }

    const { password: _password, ...safeFarmer } = farmer;

    return res.json({
      message: 'Login successful',
      success: {
        authenticated: true,
        next: 'dashboard',
      },
      farmer: safeFarmer,
    });
  } catch (error) {
    console.error('Login error', error);
    return res.status(500).json({
      error: 'Login service unavailable. Check DB connection settings.',
      code: 'AUTH_SERVICE_UNAVAILABLE',
    });
  }
});
