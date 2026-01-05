import { Router } from 'express';
import {
  createAssetController,
  createAssetValidator,
  listAssetsController,
  getAssetController,
  updateAssetController,
  deleteAssetController,
} from '../controllers/assetController';
import { authenticate, authorize } from '../middleware/auth';
import { handleValidationErrors } from '../middleware/validation';

const router = Router();

// All routes require authentication
router.use(authenticate);

// Get all assets (accessible to all authenticated users)
router.get('/', listAssetsController);

// Get single asset
router.get('/:id', getAssetController);

// Create asset (Admin and Base Commander only)
router.post(
  '/',
  authorize(['ADMIN', 'BASE_COMMANDER']),
  createAssetValidator,
  handleValidationErrors,
  createAssetController
);

// Update asset (Admin and Base Commander only)
router.put('/:id', authorize(['ADMIN', 'BASE_COMMANDER']), updateAssetController);

// Delete asset (Admin only)
router.delete('/:id', authorize(['ADMIN']), deleteAssetController);

export default router;
