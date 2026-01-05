// Authentication Types
export interface User {
  id: string;
  username: string;
  email: string;
  role: 'ADMIN' | 'BASE_COMMANDER' | 'LOGISTICS_OFFICER';
  baseId?: string;
}

export interface AuthState {
  user: User | null;
  accessToken: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  loading: boolean;
  error: string | null;
}

// Asset Types
export interface AssetType {
  id: string;
  typeName: string;
  category: string;
  description?: string;
}

export interface Asset {
  id: string;
  assetCode: string;
  assetName: string;
  assetTypeId: string;
  assetType: AssetType;
  serialNumber?: string;
  description?: string;
  baseId: string;
  assignedToId?: string;
  status: 'ACTIVE' | 'INACTIVE' | 'MAINTENANCE' | 'DECOMMISSIONED';
  currentQuantity: number;
  createdAt: string;
  updatedAt: string;
}

// Base Types
export interface Base {
  id: string;
  baseName: string;
  location: string;
  commanderId?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

// Purchase Types
export interface Purchase {
  id: string;
  assetId: string;
  asset: Asset;
  baseId: string;
  quantity: number;
  costPerUnit: number;
  totalCost: number;
  purchaseDate: string;
  invoiceNumber?: string;
  vendor?: string;
  notes?: string;
  createdById: string;
  createdAt: string;
  updatedAt: string;
}

// Transfer Types
export interface Transfer {
  id: string;
  assetId: string;
  asset: Asset;
  fromBaseId: string;
  toBaseId: string;
  quantity: number;
  status: 'PENDING' | 'APPROVED' | 'COMPLETED' | 'REJECTED' | 'CANCELLED';
  transferDate: string;
  completedDate?: string;
  notes?: string;
  createdById: string;
  createdAt: string;
  updatedAt: string;
}

// Assignment Types
export interface Assignment {
  id: string;
  assetId: string;
  asset: Asset;
  personnelId: string;
  personnelName: string;
  personnelRank?: string;
  status: 'ACTIVE' | 'COMPLETED' | 'REVOKED';
  assignmentDate: string;
  returnDate?: string;
  notes?: string;
  createdById: string;
  createdAt: string;
  updatedAt: string;
}

// Expenditure Types
export interface Expenditure {
  id: string;
  assetId: string;
  asset: Asset;
  baseId: string;
  quantityExpended: number;
  reason: string;
  expenditureDate: string;
  createdById: string;
  createdAt: string;
  updatedAt: string;
}

// Dashboard Types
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

// API Response Types
export interface ApiResponse<T> {
  status: 'success' | 'error';
  message?: string;
  data?: T;
  statusCode?: number;
}

export interface PaginatedResponse<T> {
  assets: T[];
  total: number;
  page: number;
  pages: number;
}
