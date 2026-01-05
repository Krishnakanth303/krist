import { Response, Request } from 'express';
import { body, query, validationResult, param } from 'express-validator';
import { AssetService } from '../services/assetService';
import { asyncHandler } from '../utils/asyncHandler';
import { AppError } from '../middleware/errorHandler';
import { AuthRequest } from '../middleware/auth';

const assetService = new AssetService();

export const createAssetValidator = [
  body('assetCode').isLength({ min: 1 }).trim(),
  body('assetName').isLength({ min: 1 }).trim(),
  body('assetTypeId').isLength({ min: 1 }),
  body('baseId').isLength({ min: 1 }),
];

export const createAssetController = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      throw new AppError('Validation error', 400);
    }

    const asset = await assetService.createAsset(req.body);
    res.status(201).json({
      status: 'success',
      message: 'Asset created successfully',
      data: asset,
    });
  }
);

export const listAssetsController = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const { baseId, assetTypeId, status, page = '1', limit = '20' } = req.query;
    const skip = (parseInt(page as string) - 1) * parseInt(limit as string);

    const assets = await assetService.listAssets(
      baseId as string,
      assetTypeId as string,
      status as any,
      skip,
      parseInt(limit as string)
    );

    res.status(200).json({
      status: 'success',
      data: assets,
    });
  }
);

export const getAssetController = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const { id } = req.params;
    const asset = await assetService.getAsset(id);

    res.status(200).json({
      status: 'success',
      data: asset,
    });
  }
);

export const updateAssetController = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const { id } = req.params;
    const asset = await assetService.updateAsset(id, req.body);

    res.status(200).json({
      status: 'success',
      message: 'Asset updated successfully',
      data: asset,
    });
  }
);

export const deleteAssetController = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const { id } = req.params;
    await assetService.deleteAsset(id);

    res.status(200).json({
      status: 'success',
      message: 'Asset deleted successfully',
    });
  }
);
