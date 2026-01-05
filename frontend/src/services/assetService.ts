import { apiClient } from './api';
import { Asset, PaginatedResponse, ApiResponse } from '../types';

export class AssetService {
  async createAsset(payload: any) {
    const response = await apiClient.post<Asset>('/assets', payload);
    return response.data.data!;
  }

  async getAsset(assetId: string) {
    const response = await apiClient.get<Asset>(`/assets/${assetId}`);
    return response.data.data!;
  }

  async listAssets(params: {
    baseId?: string;
    assetTypeId?: string;
    status?: string;
    page?: number;
    limit?: number;
  } = {}) {
    const response = await apiClient.get<PaginatedResponse<Asset>>('/assets', {
      params,
    });
    return response.data.data!;
  }

  async updateAsset(assetId: string, payload: any) {
    const response = await apiClient.put<Asset>(`/assets/${assetId}`, payload);
    return response.data.data!;
  }

  async deleteAsset(assetId: string) {
    await apiClient.delete(`/assets/${assetId}`);
  }
}

export const assetService = new AssetService();
