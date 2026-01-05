# Military Asset Management System - API Documentation

## Base URL

```
Production: https://api.yourdomain.com/api
Development: http://localhost:3001/api
```

## Authentication

All protected endpoints require a JWT token in the `Authorization` header:

```
Authorization: Bearer <your_jwt_token>
```

## Response Format

All responses follow this format:

```json
{
  "status": "success" | "error",
  "message": "Optional message",
  "data": { /* Response data */ },
  "statusCode": 200
}
```

## Error Codes

| Status | Meaning |
|--------|----------|
| 400 | Bad Request - Validation error |
| 401 | Unauthorized - Invalid/missing token |
| 403 | Forbidden - Insufficient permissions |
| 404 | Not Found - Resource doesn't exist |
| 500 | Server Error |

---

## Authentication Endpoints

### 1. Register User

**Endpoint**: `POST /auth/register`

**Permission**: Admin only

**Request Body**:
```json
{
  "username": "commander_delhi",
  "email": "commander@military.gov",
  "password": "SecurePassword123!",
  "role": "BASE_COMMANDER",
  "baseId": "base-001"
}
```

**Response** (201 Created):
```json
{
  "status": "success",
  "message": "User registered successfully",
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiIs...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIs...",
    "user": {
      "id": "user-001",
      "username": "commander_delhi",
      "email": "commander@military.gov",
      "role": "BASE_COMMANDER",
      "baseId": "base-001"
    }
  }
}
```

---

### 2. Login

**Endpoint**: `POST /auth/login`

**Request Body**:
```json
{
  "username": "commander_delhi",
  "password": "SecurePassword123!"
}
```

**Response** (200 OK):
```json
{
  "status": "success",
  "message": "Login successful",
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiIs...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIs...",
    "user": {
      "id": "user-001",
      "username": "commander_delhi",
      "email": "commander@military.gov",
      "role": "BASE_COMMANDER",
      "baseId": "base-001"
    }
  }
}
```

---

### 3. Refresh Token

**Endpoint**: `POST /auth/refresh`

**Request Body**:
```json
{
  "refreshToken": "eyJhbGciOiJIUzI1NiIs..."
}
```

**Response** (200 OK):
```json
{
  "status": "success",
  "message": "Token refreshed successfully",
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiIs..."
  }
}
```

---

### 4. Logout

**Endpoint**: `POST /auth/logout`

**Authentication**: Required

**Response** (200 OK):
```json
{
  "status": "success",
  "message": "Logout successful"
}
```

---

### 5. Get Current User

**Endpoint**: `GET /auth/me`

**Authentication**: Required

**Response** (200 OK):
```json
{
  "status": "success",
  "data": {
    "id": "user-001",
    "username": "commander_delhi",
    "email": "commander@military.gov",
    "role": "BASE_COMMANDER",
    "baseId": "base-001"
  }
}
```

---

## Asset Endpoints

### 1. Create Asset

**Endpoint**: `POST /assets`

**Permission**: Admin, Base Commander

**Request Body**:
```json
{
  "assetCode": "VEH-001",
  "assetName": "Military Truck - Tata",
  "assetTypeId": "type-001",
  "serialNumber": "TT-VEH-2024-001",
  "description": "4-ton military truck",
  "baseId": "base-001",
  "currentQuantity": 5
}
```

**Response** (201 Created):
```json
{
  "status": "success",
  "message": "Asset created successfully",
  "data": {
    "id": "asset-001",
    "assetCode": "VEH-001",
    "assetName": "Military Truck - Tata",
    "assetTypeId": "type-001",
    "assetType": {
      "id": "type-001",
      "typeName": "Vehicles",
      "category": "TRANSPORT"
    },
    "serialNumber": "TT-VEH-2024-001",
    "description": "4-ton military truck",
    "baseId": "base-001",
    "status": "ACTIVE",
    "currentQuantity": 5,
    "createdAt": "2024-01-15T10:30:00Z",
    "updatedAt": "2024-01-15T10:30:00Z"
  }
}
```

---

### 2. List Assets

**Endpoint**: `GET /assets`

**Authentication**: Required

**Query Parameters**:
- `baseId` (optional): Filter by base
- `assetTypeId` (optional): Filter by asset type
- `status` (optional): Filter by status (ACTIVE, INACTIVE, MAINTENANCE, DECOMMISSIONED)
- `page` (optional): Page number (default: 1)
- `limit` (optional): Results per page (default: 20, max: 100)

**Example Request**:
```
GET /assets?baseId=base-001&status=ACTIVE&page=1&limit=20
```

**Response** (200 OK):
```json
{
  "status": "success",
  "data": {
    "assets": [
      {
        "id": "asset-001",
        "assetCode": "VEH-001",
        "assetName": "Military Truck - Tata",
        "assetType": {
          "id": "type-001",
          "typeName": "Vehicles"
        },
        "status": "ACTIVE",
        "currentQuantity": 5,
        "baseId": "base-001",
        "createdAt": "2024-01-15T10:30:00Z"
      }
    ],
    "total": 1,
    "page": 1,
    "pages": 1
  }
}
```

---

### 3. Get Asset Details

**Endpoint**: `GET /assets/:id`

**Authentication**: Required

**Response** (200 OK):
```json
{
  "status": "success",
  "data": {
    "id": "asset-001",
    "assetCode": "VEH-001",
    "assetName": "Military Truck - Tata",
    "assetType": {
      "id": "type-001",
      "typeName": "Vehicles"
    },
    "serialNumber": "TT-VEH-2024-001",
    "baseId": "base-001",
    "base": {
      "id": "base-001",
      "baseName": "HQ Delhi",
      "location": "New Delhi"
    },
    "status": "ACTIVE",
    "currentQuantity": 5,
    "assignments": [
      {
        "id": "assign-001",
        "personnelName": "Major Rajesh Kumar",
        "status": "ACTIVE",
        "assignmentDate": "2024-01-20T00:00:00Z"
      }
    ],
    "createdAt": "2024-01-15T10:30:00Z",
    "updatedAt": "2024-01-15T10:30:00Z"
  }
}
```

---

### 4. Update Asset

**Endpoint**: `PUT /assets/:id`

**Permission**: Admin, Base Commander

**Request Body** (all fields optional):
```json
{
  "assetName": "Updated Truck Name",
  "description": "Updated description",
  "status": "MAINTENANCE",
  "currentQuantity": 4
}
```

**Response** (200 OK): Same as Get Asset Details

---

### 5. Delete Asset

**Endpoint**: `DELETE /assets/:id`

**Permission**: Admin only

**Note**: Soft delete - asset status set to INACTIVE

**Response** (200 OK):
```json
{
  "status": "success",
  "message": "Asset deleted successfully"
}
```

---

## Purchase Endpoints

### 1. Create Purchase

**Endpoint**: `POST /purchases`

**Permission**: Admin, Base Commander, Logistics Officer

**Request Body**:
```json
{
  "assetId": "asset-001",
  "baseId": "base-001",
  "quantity": 5,
  "costPerUnit": 500000,
  "totalCost": 2500000,
  "purchaseDate": "2024-01-15",
  "invoiceNumber": "INV-2024-001",
  "vendor": "Tata Motors",
  "notes": "Initial purchase of military trucks"
}
```

**Response** (201 Created): Purchase object

---

### 2. List Purchases

**Endpoint**: `GET /purchases`

**Query Parameters**:
- `baseId` (optional)
- `assetId` (optional)
- `startDate` (optional): ISO 8601 format
- `endDate` (optional): ISO 8601 format
- `page` (optional)
- `limit` (optional)

**Response** (200 OK): Paginated purchase list

---

## Transfer Endpoints

### 1. Create Transfer Request

**Endpoint**: `POST /transfers`

**Request Body**:
```json
{
  "assetId": "asset-001",
  "fromBaseId": "base-001",
  "toBaseId": "base-002",
  "quantity": 2,
  "transferDate": "2024-02-01",
  "notes": "Transfer for operational requirement"
}
```

**Response** (201 Created): Transfer object with status PENDING

---

### 2. Approve Transfer

**Endpoint**: `PUT /transfers/:id/approve`

**Permission**: Admin, Base Commander (of from_base)

**Response** (200 OK): Updated transfer object with status APPROVED

---

### 3. Complete Transfer

**Endpoint**: `PUT /transfers/:id/complete`

**Permission**: Admin, Base Commander (of to_base)

**Response** (200 OK): Updated transfer object with status COMPLETED

---

### 4. Get Transfer History

**Endpoint**: `GET /transfers/history/:assetId`

**Response** (200 OK): List of all transfers for the asset

---

## Assignment Endpoints

### 1. Create Assignment

**Endpoint**: `POST /assignments`

**Request Body**:
```json
{
  "assetId": "asset-001",
  "personnelId": "PERSONNEL-001",
  "personnelName": "Major Rajesh Kumar",
  "personnelRank": "Major",
  "assignmentDate": "2024-01-20",
  "notes": "Assigned for transport operations"
}
```

**Response** (201 Created): Assignment object

---

### 2. List Assignments

**Endpoint**: `GET /assignments`

**Query Parameters**:
- `status` (optional): ACTIVE, COMPLETED, REVOKED
- `personnelId` (optional)
- `page` (optional)
- `limit` (optional)

---

## Expenditure Endpoints

### 1. Record Expenditure

**Endpoint**: `POST /expenditures`

**Request Body**:
```json
{
  "assetId": "asset-001",
  "baseId": "base-001",
  "quantityExpended": 100,
  "reason": "Used in training exercise",
  "expenditureDate": "2024-02-10"
}
```

**Response** (201 Created): Expenditure object

---

### 2. List Expenditures

**Endpoint**: `GET /expenditures`

**Query Parameters**:
- `baseId` (optional)
- `assetId` (optional)
- `startDate` (optional)
- `endDate` (optional)
- `page` (optional)
- `limit` (optional)

---

## Dashboard Endpoints

### 1. Get Dashboard Metrics

**Endpoint**: `GET /dashboard/metrics`

**Query Parameters**:
- `baseId` (optional): Filter by base
- `startDate` (optional): ISO 8601
- `endDate` (optional): ISO 8601
- `assetTypeId` (optional): Filter by asset type

**Response** (200 OK):
```json
{
  "status": "success",
  "data": {
    "openingBalance": 100,
    "closingBalance": 95,
    "netMovement": -5,
    "purchases": 10,
    "transfersIn": 5,
    "transfersOut": 20,
    "assignedAssets": 8,
    "expendedAssets": 5,
    "totalAssets": 95
  }
}
```

---

### 2. Get Movement Breakdown

**Endpoint**: `GET /dashboard/movements/:assetId`

**Response** (200 OK):
```json
{
  "status": "success",
  "data": {
    "purchases": {
      "quantity": 50,
      "count": 5
    },
    "transfersIn": {
      "quantity": 20,
      "count": 2
    },
    "transfersOut": {
      "quantity": 10,
      "count": 1
    },
    "expenditures": {
      "quantity": 5,
      "count": 1
    }
  }
}
```

---

## Audit Log Endpoints

### 1. Get Audit Logs (Admin Only)

**Endpoint**: `GET /audit-logs`

**Permission**: Admin only

**Query Parameters**:
- `userId` (optional)
- `tableName` (optional)
- `action` (optional): CREATE, UPDATE, DELETE
- `startDate` (optional)
- `endDate` (optional)
- `page` (optional)
- `limit` (optional)

**Response** (200 OK): Paginated audit logs

---

### 2. Get User Activity

**Endpoint**: `GET /audit-logs/user/:userId`

**Permission**: Admin only or own user

**Response** (200 OK): Audit logs for specific user

---

## Rate Limiting

Rate limits are enforced on authentication endpoints:

- Login: 5 requests per minute per IP
- Register: 3 requests per minute per IP
- Other endpoints: 100 requests per minute per authenticated user

**Rate Limit Headers**:
```
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 1234567890
```

---

## Webhooks (Future)

Future support for webhooks:
- Asset updated
- Transfer completed
- Expenditure recorded

---

**Last Updated**: January 2026  
**API Version**: 1.0
