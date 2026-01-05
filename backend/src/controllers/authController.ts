import { Response } from 'express';
import { body, validationResult } from 'express-validator';
import { AuthRequest, authenticate, authorize } from '../middleware/auth';
import { AuthService } from '../services/authService';
import { asyncHandler } from '../utils/asyncHandler';
import { AppError } from '../middleware/errorHandler';
import { logger } from '../config/logger';

const authService = new AuthService();

export const registerValidator = [
  body('username').isLength({ min: 3 }).trim(),
  body('email').isEmail().normalizeEmail(),
  body('password').isLength({ min: 8 }),
  body('role').isIn(['ADMIN', 'BASE_COMMANDER', 'LOGISTICS_OFFICER']),
];

export const registerController = asyncHandler(async (req: AuthRequest, res: Response) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    throw new AppError('Validation error', 400);
  }

  const token = await authService.register(req.body);
  res.status(201).json({
    status: 'success',
    message: 'User registered successfully',
    data: token,
  });
});

export const loginValidator = [
  body('username').notEmpty().trim(),
  body('password').notEmpty(),
];

export const loginController = asyncHandler(async (req: AuthRequest, res: Response) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    throw new AppError('Validation error', 400);
  }

  const token = await authService.login(req.body);
  res.status(200).json({
    status: 'success',
    message: 'Login successful',
    data: token,
  });
});

export const refreshTokenController = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const { refreshToken } = req.body;
    if (!refreshToken) {
      throw new AppError('Refresh token is required', 400);
    }

    const result = await authService.refreshAccessToken(refreshToken);
    res.status(200).json({
      status: 'success',
      message: 'Token refreshed successfully',
      data: result,
    });
  }
);

export const logoutController = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    logger.info(`User ${req.user?.id} logged out`);
    res.status(200).json({
      status: 'success',
      message: 'Logout successful',
    });
  }
);

export const getMeController = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    res.status(200).json({
      status: 'success',
      data: req.user,
    });
  }
);
