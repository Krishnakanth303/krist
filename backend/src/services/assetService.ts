import { PrismaClient, AssetStatus } from '@prisma/client';
import { AppError } from '../middleware/errorHandler';

const prisma = new PrismaClient();

export interface CreateAssetPayload {
  assetCode: string;
  assetName: string;
  assetTypeId: string;
  serialNumber?: string;
  description?: string;
  baseId: string;
  currentQuantity?: number;
}

export interface UpdateAssetPayload {
  assetName?: string;
  description?: string;
  status?: AssetStatus;
  currentQuantity?: number;
}

export class AssetService {
  async createAsset(payload: CreateAssetPayload) {
    // Check if asset code is unique
    const existingAsset = await prisma.asset.findUnique({
      where: { assetCode: payload.assetCode },
    });

    if (existingAsset) {
      throw new AppError('Asset code already exists', 400);
    }

    // Check if asset type exists
    const assetType = await prisma.assetType.findUnique({
      where: { id: payload.assetTypeId },
    });

    if (!assetType) {
      throw new AppError('Asset type not found', 404);
    }

    // Check if base exists
    const base = await prisma.base.findUnique({
      where: { id: payload.baseId },
    });

    if (!base) {
      throw new AppError('Base not found', 404);
    }

    // Create asset
    const asset = await prisma.asset.create({
      data: {
        assetCode: payload.assetCode,
        assetName: payload.assetName,
        assetTypeId: payload.assetTypeId,
        serialNumber: payload.serialNumber,
        description: payload.description,
        baseId: payload.baseId,
        currentQuantity: payload.currentQuantity || 1,
        status: 'ACTIVE',
      },
      include: {
        assetType: true,
        base: true,
      },
    });

    return asset;
  }

  async getAsset(assetId: string) {
    const asset = await prisma.asset.findUnique({
      where: { id: assetId },
      include: {
        assetType: true,
        base: true,
        assignments: { take: 5 },
        transfersFrom: { take: 5 },
        transfersTo: { take: 5 },
      },
    });

    if (!asset) {
      throw new AppError('Asset not found', 404);
    }

    return asset;
  }

  async listAssets(
    baseId?: string,
    assetTypeId?: string,
    status?: AssetStatus,
    skip: number = 0,
    take: number = 20
  ) {
    const where: any = { status: status || 'ACTIVE' };
    if (baseId) where.baseId = baseId;
    if (assetTypeId) where.assetTypeId = assetTypeId;

    const [assets, total] = await Promise.all([
      prisma.asset.findMany({
        where,
        include: {
          assetType: true,
          base: true,
        },
        skip,
        take,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.asset.count({ where }),
    ]);

    return {
      assets,
      total,
      page: Math.floor(skip / take) + 1,
      pages: Math.ceil(total / take),
    };
  }

  async updateAsset(assetId: string, payload: UpdateAssetPayload) {
    const asset = await prisma.asset.findUnique({
      where: { id: assetId },
    });

    if (!asset) {
      throw new AppError('Asset not found', 404);
    }

    const updatedAsset = await prisma.asset.update({
      where: { id: assetId },
      data: payload,
      include: {
        assetType: true,
        base: true,
      },
    });

    return updatedAsset;
  }

  async deleteAsset(assetId: string) {
    const asset = await prisma.asset.findUnique({
      where: { id: assetId },
    });

    if (!asset) {
      throw new AppError('Asset not found', 404);
    }

    // Soft delete by marking as INACTIVE
    return await prisma.asset.update({
      where: { id: assetId },
      data: { status: 'INACTIVE' },
    });
  }
}
