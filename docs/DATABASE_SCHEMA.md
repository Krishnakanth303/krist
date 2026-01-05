# Military Asset Management System - Database Schema

## Overview

This document provides a comprehensive guide to the database schema used in the Military Asset Management System. The system uses PostgreSQL for its ACID compliance, complex relational queries, and Row Level Security (RLS) support—critical requirements for military asset accountability.

## Database Design Philosophy

### Why PostgreSQL?

1. **ACID Compliance**: Every transaction (purchases, transfers, assignments) is immutable and auditable
2. **Complex Relationships**: Normalized schema handles multiple asset types and bases efficiently
3. **Advanced Queries**: NET MOVEMENT calculation requires complex JOIN and aggregation operations
4. **Row Level Security**: PostgreSQL RLS policies enforce base-level data isolation at database level
5. **Audit Trails**: Triggers and JSONB columns support complete transaction history
6. **Military Compliance**: Aligns with NATO STANAGs and DoD asset management standards

## Entity Relationship Diagram

```
Users (1) ---- (M) Bases
  |
  ├---> (M) Purchases
  ├---> (M) Transfers
  ├---> (M) Assignments
  ├---> (M) Expenditures
  └---> (M) AuditLogs

Bases (1) ---- (M) Assets
  |
  ├---> (M) Purchases
  ├---> (M) Transfers (as fromBase and toBase)
  └---> (M) Expenditures

Assets (1) ---- (M) Movements
  |
  ├---> AssetTypes (M to 1)
  ├---> (M) Purchases
  ├---> (M) Transfers
  ├---> (M) Assignments
  └---> (M) Expenditures
```

## Core Tables

### 1. Users Table

**Purpose**: Store user account information and role assignments

```sql
CREATE TABLE users (
  id STRING PRIMARY KEY,
  username STRING UNIQUE NOT NULL,
  email STRING UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  role ENUM('ADMIN', 'BASE_COMMANDER', 'LOGISTICS_OFFICER') NOT NULL,
  base_id STRING REFERENCES bases(id) ON DELETE SET NULL,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INDEX idx_users_base_id ON users(base_id);
INDEX idx_users_role ON users(role);
```

**Fields**:
- `id`: Unique user identifier
- `username`: Login username (unique)
- `email`: User email (unique)
- `password_hash`: Bcryptjs hashed password
- `role`: User role for RBAC
- `base_id`: Assigned base (NULL for ADMIN)
- `is_active`: Account status

**Relationships**:
- One-to-many with Purchases (created_by)
- One-to-many with Transfers (created_by)
- One-to-many with Assignments (created_by)
- One-to-many with Expenditures (created_by)
- One-to-many with AuditLogs (user)

### 2. Bases Table

**Purpose**: Represent military bases with location and commander info

```sql
CREATE TABLE bases (
  id STRING PRIMARY KEY,
  base_name STRING NOT NULL,
  location STRING NOT NULL,
  commander_id STRING REFERENCES users(id) ON DELETE SET NULL,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INDEX idx_bases_commander_id ON bases(commander_id);
```

**Fields**:
- `id`: Unique base identifier
- `base_name`: Name of the military base
- `location`: Geographic location
- `commander_id`: Assigned base commander
- `is_active`: Base operational status

### 3. AssetTypes Table

**Purpose**: Define categories of assets (weapons, vehicles, equipment)

```sql
CREATE TABLE asset_types (
  id STRING PRIMARY KEY,
  type_name STRING UNIQUE NOT NULL,
  category STRING DEFAULT 'GENERAL',
  description TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

**Standard Asset Types**:
- **Vehicles**: Military vehicles, trucks, jeeps
- **Weapons**: Firearms, missiles, explosive devices
- **Ammunition**: Consumable projectiles and explosives
- **Equipment**: General supplies and equipment

### 4. Assets Table

**Purpose**: Core asset inventory tracking

```sql
CREATE TABLE assets (
  id STRING PRIMARY KEY,
  asset_code STRING UNIQUE NOT NULL,
  asset_name STRING NOT NULL,
  asset_type_id STRING NOT NULL REFERENCES asset_types(id),
  serial_number STRING UNIQUE,
  description TEXT,
  base_id STRING NOT NULL REFERENCES bases(id),
  assigned_to_id STRING,  -- Personnel ID for individual assignment
  status ENUM('ACTIVE', 'INACTIVE', 'MAINTENANCE', 'DECOMMISSIONED') DEFAULT 'ACTIVE',
  current_quantity INTEGER DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INDEX idx_assets_base_id ON assets(base_id);
INDEX idx_assets_type_id ON assets(asset_type_id);
INDEX idx_assets_status ON assets(status);
INDEX idx_assets_assigned_to ON assets(assigned_to_id);
```

**Fields**:
- `asset_code`: Unique asset identifier (e.g., VEH-001)
- `serial_number`: Manufacturer serial number
- `current_quantity`: Current stock at base
- `status`: Asset operational status

**Key Feature**: Supports both individual assets (vehicles) and bulk items (ammunition)

### 5. Purchases Table

**Purpose**: Track all asset acquisitions

```sql
CREATE TABLE purchases (
  id STRING PRIMARY KEY,
  asset_id STRING NOT NULL REFERENCES assets(id),
  base_id STRING NOT NULL REFERENCES bases(id),
  quantity INTEGER NOT NULL DEFAULT 1,
  cost_per_unit DECIMAL(12,2),
  total_cost DECIMAL(12,2),
  purchase_date TIMESTAMP NOT NULL,
  invoice_number STRING,
  vendor STRING,
  notes TEXT,
  created_by_id STRING NOT NULL REFERENCES users(id),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INDEX idx_purchases_asset_id ON purchases(asset_id);
INDEX idx_purchases_base_id ON purchases(base_id);
INDEX idx_purchases_created_by ON purchases(created_by_id);
INDEX idx_purchases_purchase_date ON purchases(purchase_date);
```

**Business Logic**:
- Every purchase increases asset quantity at a base
- Immutable records (no updates, only creation)
- Cost tracking for financial reports

### 6. Transfers Table

**Purpose**: Track asset movements between bases

```sql
CREATE TABLE transfers (
  id STRING PRIMARY KEY,
  asset_id STRING NOT NULL REFERENCES assets(id),
  from_base_id STRING NOT NULL REFERENCES bases(id),
  to_base_id STRING NOT NULL REFERENCES bases(id),
  quantity INTEGER NOT NULL DEFAULT 1,
  status ENUM('PENDING', 'APPROVED', 'COMPLETED', 'REJECTED', 'CANCELLED') DEFAULT 'PENDING',
  transfer_date TIMESTAMP NOT NULL,
  completed_date TIMESTAMP,
  notes TEXT,
  created_by_id STRING NOT NULL REFERENCES users(id),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INDEX idx_transfers_asset_id ON transfers(asset_id);
INDEX idx_transfers_from_base ON transfers(from_base_id);
INDEX idx_transfers_to_base ON transfers(to_base_id);
INDEX idx_transfers_status ON transfers(status);
INDEX idx_transfers_created_by ON transfers(created_by_id);
INDEX idx_transfers_transfer_date ON transfers(transfer_date);
```

**Workflow**:
1. Transfer created with PENDING status
2. Base Commander approves (status → APPROVED)
3. Transfer completed (status → COMPLETED, completed_date set)
4. Quantity automatically adjusted at both bases

### 7. Assignments Table

**Purpose**: Assign assets to specific personnel

```sql
CREATE TABLE assignments (
  id STRING PRIMARY KEY,
  asset_id STRING NOT NULL REFERENCES assets(id),
  personnel_id STRING NOT NULL,
  personnel_name STRING NOT NULL,
  personnel_rank STRING,
  status ENUM('ACTIVE', 'COMPLETED', 'REVOKED') DEFAULT 'ACTIVE',
  assignment_date TIMESTAMP NOT NULL,
  return_date TIMESTAMP,
  notes TEXT,
  created_by_id STRING NOT NULL REFERENCES users(id),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INDEX idx_assignments_asset_id ON assignments(asset_id);
INDEX idx_assignments_personnel_id ON assignments(personnel_id);
INDEX idx_assignments_status ON assignments(status);
INDEX idx_assignments_created_by ON assignments(created_by_id);
```

**Use Cases**:
- Assign vehicle to Major Rajesh Kumar
- Track personal weapon assignments
- Ensure accountability for issued equipment

### 8. Expenditures Table

**Purpose**: Record asset consumption/usage

```sql
CREATE TABLE expenditures (
  id STRING PRIMARY KEY,
  asset_id STRING NOT NULL REFERENCES assets(id),
  base_id STRING NOT NULL REFERENCES bases(id),
  quantity_expended INTEGER NOT NULL,
  reason TEXT NOT NULL,  -- e.g., "Used in training", "Combat operations", "Lost"
  expenditure_date TIMESTAMP NOT NULL,
  created_by_id STRING NOT NULL REFERENCES users(id),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INDEX idx_expenditures_asset_id ON expenditures(asset_id);
INDEX idx_expenditures_base_id ON expenditures(base_id);
INDEX idx_expenditures_created_by ON expenditures(created_by_id);
INDEX idx_expenditures_expenditure_date ON expenditures(expenditure_date);
```

**Tracks**:
- Ammunition used in training/operations
- Equipment consumed/worn out
- Lost or destroyed items

### 9. AssetMovements Table

**Purpose**: Create an audit trail of all asset movements

```sql
CREATE TABLE asset_movements (
  id STRING PRIMARY KEY,
  asset_id STRING NOT NULL REFERENCES assets(id) ON DELETE CASCADE,
  movement_type STRING NOT NULL,  -- PURCHASE, TRANSFER_IN, TRANSFER_OUT, ASSIGNMENT, EXPENDITURE
  quantity INTEGER NOT NULL,
  from_location STRING,
  to_location STRING,
  metadata JSON,  -- Additional context as needed
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INDEX idx_movements_asset_id ON asset_movements(asset_id);
INDEX idx_movements_type ON asset_movements(movement_type);
INDEX idx_movements_created_at ON asset_movements(created_at);
```

**Purpose**: Denormalized table for efficient historical queries and audit trails

### 10. AuditLogs Table

**Purpose**: Complete transaction audit trail for compliance

```sql
CREATE TABLE audit_logs (
  id STRING PRIMARY KEY,
  action STRING NOT NULL,  -- CREATE, UPDATE, DELETE
  table_name STRING NOT NULL,
  record_id STRING NOT NULL,
  user_id STRING NOT NULL REFERENCES users(id),
  old_values JSON,  -- Previous state
  new_values JSON,  -- New state
  ip_address STRING,
  user_agent STRING,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INDEX idx_audit_user_id ON audit_logs(user_id);
INDEX idx_audit_table_name ON audit_logs(table_name);
INDEX idx_audit_record_id ON audit_logs(record_id);
INDEX idx_audit_action ON audit_logs(action);
INDEX idx_audit_created_at ON audit_logs(created_at);
```

**Features**:
- Immutable log (no updates)
- Stores before/after values
- Tracks user and IP address
- Enables complete transaction replay

## Key Calculations

### NET MOVEMENT Formula

```sql
NET_MOVEMENT = 
  COALESCE(SUM(p.quantity), 0) +              -- Purchases
  COALESCE(SUM(t_in.quantity), 0) -          -- Transfers IN
  COALESCE(SUM(t_out.quantity), 0)           -- Transfers OUT

WHERE
  p.base_id = @base_id AND p.status = 'ACTIVE'
  t_in.to_base_id = @base_id AND t_in.status = 'COMPLETED'
  t_out.from_base_id = @base_id AND t_out.status = 'COMPLETED'
```

### CLOSING BALANCE Formula

```sql
CLOSING_BALANCE = OPENING_BALANCE + NET_MOVEMENT - EXPENDITURES

EXPENDITURES = SUM(e.quantity_expended) 
               WHERE e.base_id = @base_id
```

## Row Level Security (RLS) Policies

### For Base Commanders

```sql
-- Base Commanders can only see assets at their base
CREATE POLICY base_commander_assets ON assets
  FOR SELECT
  USING (
    current_user_role() = 'BASE_COMMANDER'
    AND base_id = current_user_base_id()
  );

-- Base Commanders can only see transfers involving their base
CREATE POLICY base_commander_transfers ON transfers
  FOR SELECT
  USING (
    current_user_role() = 'BASE_COMMANDER'
    AND (from_base_id = current_user_base_id() OR to_base_id = current_user_base_id())
  );
```

### For Logistics Officers

```sql
-- Logistics Officers can see all transfers and purchases
CREATE POLICY logistics_transfers ON transfers
  FOR SELECT
  USING (current_user_role() = 'LOGISTICS_OFFICER');

CREATE POLICY logistics_purchases ON purchases
  FOR SELECT
  USING (current_user_role() = 'LOGISTICS_OFFICER');
```

### For Admins

```sql
-- Admins have unrestricted access (no RLS policy)
```

## Indexes Strategy

### Performance Indexes

1. **Foreign Key Indexes**: Automatic (base_id, asset_type_id, user_id, etc.)
2. **Filter Indexes**: Status, role, is_active
3. **Date Indexes**: purchase_date, transfer_date, expenditure_date for time-range queries
4. **Composite Indexes** (for complex queries):
   ```sql
   CREATE INDEX idx_transfers_base_status 
   ON transfers(from_base_id, status);
   
   CREATE INDEX idx_assets_base_status 
   ON assets(base_id, status);
   ```

## Migration Strategy

### Phase 1: Initial Setup
1. Create all tables with constraints
2. Add indexes
3. Enable RLS on sensitive tables
4. Create RLS policies

### Phase 2: Triggers & Functions
```sql
-- Trigger to auto-update asset quantity on purchase
CREATE TRIGGER update_asset_qty_on_purchase
AFTER INSERT ON purchases
FOR EACH ROW
EXECUTE FUNCTION update_asset_quantity();

-- Trigger for audit logging
CREATE TRIGGER audit_log_trigger
AFTER INSERT OR UPDATE OR DELETE ON assets
FOR EACH ROW
EXECUTE FUNCTION log_audit();
```

## Data Retention Policy

- **Active Records**: Kept indefinitely with soft deletes
- **Audit Logs**: Retained for 7 years (military compliance)
- **Old Movements**: Archived after 2 years if needed

## Backup Strategy

- **Daily Backups**: Automated database backups
- **Transaction Logs**: WAL (Write-Ahead Logging) enabled for point-in-time recovery
- **Replication**: Set up for high availability (on production)

## Performance Optimization

1. **Connection Pooling**: Use PgBouncer for high-concurrency scenarios
2. **Caching Layer**: Redis for dashboard metrics (5-minute TTL)
3. **Materialized Views**: Pre-compute common reports
   ```sql
   CREATE MATERIALIZED VIEW v_base_asset_summary AS
   SELECT 
     b.id, b.base_name,
     COUNT(a.id) as total_assets,
     SUM(a.current_quantity) as total_quantity
   FROM bases b
   LEFT JOIN assets a ON b.id = a.base_id AND a.status = 'ACTIVE'
   GROUP BY b.id, b.base_name;
   ```

---

**Last Updated**: January 2026  
**Version**: 1.0
