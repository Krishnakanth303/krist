import { Router } from 'express';
import {
  registerController,
  registerValidator,
  loginController,
  loginValidator,
  refreshTokenController,
  logoutController,
  getMeController,
} from '../controllers/authController';
import { authenticate } from '../middleware/auth';
import { handleValidationErrors } from '../middleware/validation';

const router = Router();

// Public routes
router.post('/register', registerValidator, handleValidationErrors, registerController);
router.post('/login', loginValidator, handleValidationErrors, loginController);
router.post('/refresh', refreshTokenController);

// Protected routes
router.post('/logout', authenticate, logoutController);
router.get('/me', authenticate, getMeController);

export default router;
