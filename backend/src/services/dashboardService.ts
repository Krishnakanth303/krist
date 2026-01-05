import { PrismaClient } from '@prisma/client';
import { AppError } from '../middleware/errorHandler';

const prisma = new PrismaClient();

export interface DashboardMetrics {
  openingBalance: number;
  closingBalance: number;
  netMovement: number;
  purchases: number;
  transfersIn: number;
  transfersOut: number;
  assignedAssets: number;
  expendedAssets: number;
  totalAssets: number;
}

export interface MovementBreakdown {
  purchases: { quantity: number; count: number };
  transfersIn: { quantity: number; count: number };
  transfersOut: { quantity: number; count: number };
  expenditures: { quantity: number; count: number };
}

export class DashboardService {
  async getMetrics(
    baseId?: string,
    startDate?: Date,
    endDate?: Date,
    assetTypeId?: string
  ): Promise<DashboardMetrics> {
    // Filter conditions
    const baseFilter = baseId ? { baseId } : {};
    const dateFilter = startDate || endDate ? {
      createdAt: {
        ...(startDate && { gte: startDate }),
        ...(endDate && { lte: endDate }),
      },
    } : {};

    // Get purchases
    const purchases = await prisma.purchase.aggregate({
      _sum: { quantity: true },
      _count: true,
      where: {
        ...baseFilter,
        ...dateFilter,
        assetTypeId,
      },
    });

    // Get transfer ins
    const transfersIn = await prisma.transfer.aggregate({
      _sum: { quantity: true },
      _count: true,
      where: {
        toBaseId: baseId,
        status: 'COMPLETED',
        ...dateFilter,
      },
    });

    // Get transfer outs
    const transfersOut = await prisma.transfer.aggregate({
      _sum: { quantity: true },
      _count: true,
      where: {
        fromBaseId: baseId,
        status: 'COMPLETED',
        ...dateFilter,
      },
    });

    // Get expenditures
    const expenditures = await prisma.expenditure.aggregate({
      _sum: { quantityExpended: true },
      where: {
        ...baseFilter,
        ...dateFilter,
      },
    });

    // Get assigned assets count
    const assignedAssets = await prisma.assignment.count({
      where: {
        status: 'ACTIVE',
        asset: baseFilter,
      },
    });

    // Get total assets
    const totalAssets = await prisma.asset.count({
      where: {
        status: 'ACTIVE',
        ...baseFilter,
      },
    });

    // Calculate metrics
    const purchasesQty = purchases._sum.quantity || 0;
    const transfersInQty = transfersIn._sum.quantity || 0;
    const transfersOutQty = transfersOut._sum.quantity || 0;
    const expendedQty = expenditures._sum.quantityExpended || 0;

    const openingBalance = 0; // This would come from a separate opening balance table
    const netMovement = purchasesQty + transfersInQty - transfersOutQty;
    const closingBalance = openingBalance + netMovement - expendedQty;

    return {
      openingBalance,
      closingBalance,
      netMovement,
      purchases: purchasesQty,
      transfersIn: transfersInQty,
      transfersOut: transfersOutQty,
      assignedAssets,
      expendedAssets: expendedQty,
      totalAssets,
    };
  }

  async getMovementBreakdown(assetId: string): Promise<MovementBreakdown> {
    // Get purchases
    const purchases = await prisma.purchase.aggregate({
      _sum: { quantity: true },
      _count: true,
      where: { assetId },
    });

    // Get transfer ins
    const transfersIn = await prisma.transfer.aggregate({
      _sum: { quantity: true },
      _count: true,
      where: {
        assetId,
        status: 'COMPLETED',
      },
    });

    // Get transfer outs
    const transfersOut = await prisma.transfer.aggregate({
      _sum: { quantity: true },
      _count: true,
      where: {
        assetId,
        status: 'COMPLETED',
      },
    });

    // Get expenditures
    const expenditures = await prisma.expenditure.aggregate({
      _sum: { quantityExpended: true },
      _count: true,
      where: { assetId },
    });

    return {
      purchases: {
        quantity: purchases._sum.quantity || 0,
        count: purchases._count || 0,
      },
      transfersIn: {
        quantity: transfersIn._sum.quantity || 0,
        count: transfersIn._count || 0,
      },
      transfersOut: {
        quantity: transfersOut._sum.quantity || 0,
        count: transfersOut._count || 0,
      },
      expenditures: {
        quantity: expenditures._sum.quantityExpended || 0,
        count: expenditures._count || 0,
      },
    };
  }
}
