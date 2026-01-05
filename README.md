# Military Asset Management System

A comprehensive, enterprise-grade asset management solution for military bases and logistics operations. This system enables commanders and logistics personnel to manage the movement, assignment, and expenditure of critical assets across multiple bases with full transparency and accountability.

## 🎯 Core Features

### 1. **Dashboard**
- **Key Metrics Display**: Opening Balance, Closing Balance, Net Movement, Assigned and Expended assets
- **Smart Filters**: Date, Base, and Equipment Type filters
- **Detailed Pop-ups**: Click "Net Movement" to view Purchases, Transfer In, and Transfer Out breakdowns
- **Real-time Analytics**: Visual representations of asset movements

### 2. **Purchases Module**
- Record asset purchases (weapons, vehicles, equipment)
- Track purchases by base and equipment type
- Historical purchase records with audit trails
- Filter by date and equipment type

### 3. **Transfer Module**
- Facilitate inter-base asset transfers
- Complete transfer history with timestamps
- Asset details and movement tracking
- Approval workflow for transfers

### 4. **Assignments & Expenditures**
- Assign assets to personnel
- Track expended assets
- Personnel-asset mapping
- Expenditure reports and analytics

### 5. **Role-Based Access Control (RBAC)**
- **Admin**: Full access to all data and operations
- **Base Commander**: Access to assigned base data and operations
- **Logistics Officer**: Limited access to purchases and transfers only

## 🏗️ System Architecture

### Tech Stack (Justified Selection)

#### **Frontend**
- **React 18** with TypeScript for robust, type-safe UI components
- **Redux Toolkit** for state management across complex asset flows
- **React Query** for server state management and caching
- **Axios** for HTTP client with interceptor support for auth headers
- **Tailwind CSS** for responsive design
- **Recharts** for data visualization and analytics

**Why React?** Component reusability, strong ecosystem for RBAC patterns, excellent performance with memoization for large asset lists.

#### **Backend**
- **Node.js with Express.js** for lightweight, high-performance API server
- **TypeScript** for type safety and better maintainability
- **PostgreSQL** as primary relational database
- **Prisma ORM** for type-safe database access and migrations
- **JWT with RS256** for secure token-based authentication
- **Bcrypt** for password hashing
- **Winston** for comprehensive API logging
- **Socket.io** (optional) for real-time asset update notifications

**Why Node.js/Express?** Non-blocking I/O for handling concurrent asset tracking requests, rich npm ecosystem for authentication/RBAC, easy deployment on military-grade infrastructure.

#### **Database**
- **PostgreSQL 14+** (SQL) for ACID compliance and complex asset movement queries
- **Row Level Security (RLS)** for fine-grained access control at database level
- **Connection pooling** with PgBouncer for high-concurrency scenarios

**Why PostgreSQL over NoSQL?**
- **ACID Compliance**: Critical for military asset accountability. Every transaction (purchase, transfer, assignment) must be immutable and auditable.
- **Complex Relationships**: Assets → Bases → Personnel → Transfer History requires normalized relational structure.
- **Advanced Queries**: NET MOVEMENT calculation (Purchases + Transfers In - Transfers Out) is complex with NoSQL.
- **Row Level Security**: PostgreSQL RLS ensures users only see data for their assigned bases at database level—more secure than application-level filtering.
- **Full Audit Trails**: Triggers and JSONB columns can store complete transaction history.
- **Compliance**: Military systems require compliance with standards like NATO STANAGs and DoD asset management regulations—relational databases with audit trails are standard practice.

### Database Design

#### Core Tables

```
Users (id, username, email, password_hash, role, base_id, created_at, updated_at)
├── Roles (id, role_name: ENUM('ADMIN', 'BASE_COMMANDER', 'LOGISTICS_OFFICER'))
│
Bases (id, base_name, location, commander_id, created_at)
│
Assets (id, asset_code, asset_name, asset_type, serial_number, status, base_id, assigned_to_id)
├── Asset_Types (id, type_name, category)
│
Purchases (id, asset_id, purchase_date, quantity, cost, base_id, created_by_id, created_at)
│
Transfers (id, asset_id, from_base_id, to_base_id, quantity, transfer_date, status, created_by_id, created_at)
│
Assignments (id, asset_id, personnel_id, assignment_date, status, created_by_id)
│
Expenditures (id, asset_id, quantity_expended, reason, expenditure_date, created_by_id, created_at)
│
Audit_Logs (id, action, table_name, record_id, old_values, new_values, user_id, timestamp)
```

#### Key Features
- **Audit Logging**: Every CREATE, UPDATE, DELETE triggers audit log entry
- **Soft Deletes**: Assets marked as INACTIVE instead of deleted for historical integrity
- **Movement Tracking**: Complete history of each asset's location and ownership
- **RLS Policies**: Base Commanders see only their base data; Logistics Officers see only transfers/purchases

### API Architecture

#### Authentication Flow
```
1. User Login → Verify credentials → Issue JWT with RS256 signature
2. JWT contains: { user_id, role, base_id, permissions }
3. Every request includes JWT in Authorization header
4. Middleware validates JWT and attaches user to request object
5. Route handlers check permissions before processing
```

#### API Endpoints Structure

**Authentication**
- `POST /api/auth/register` - Register new user (Admin only)
- `POST /api/auth/login` - User login
- `POST /api/auth/refresh` - Refresh JWT token
- `POST /api/auth/logout` - Logout

**Assets**
- `GET /api/assets` - List assets (filtered by user's base/role)
- `GET /api/assets/:id` - Get asset details
- `POST /api/assets` - Create asset (Admin/Base Commander)
- `PUT /api/assets/:id` - Update asset (Admin/Base Commander)
- `DELETE /api/assets/:id` - Soft delete asset

**Purchases**
- `GET /api/purchases` - List purchases
- `POST /api/purchases` - Record purchase
- `GET /api/purchases/report/summary` - Purchase analytics

**Transfers**
- `GET /api/transfers` - List transfers
- `POST /api/transfers` - Create transfer request
- `PUT /api/transfers/:id/approve` - Approve transfer
- `PUT /api/transfers/:id/complete` - Complete transfer
- `GET /api/transfers/history/:assetId` - Asset movement history

**Assignments**
- `GET /api/assignments` - List assignments
- `POST /api/assignments` - Assign asset to personnel
- `PUT /api/assignments/:id` - Update assignment

**Expenditures**
- `GET /api/expenditures` - List expenditures
- `POST /api/expenditures` - Record expenditure
- `GET /api/expenditures/report/analytics` - Expenditure analytics

**Dashboard**
- `GET /api/dashboard/metrics` - Aggregated metrics (Opening, Closing, Net Movement balances)
- `GET /api/dashboard/movements/:assetId` - Detailed movement breakdown

**Audit**
- `GET /api/audit-logs` - View audit logs (Admin only)
- `GET /api/audit-logs/user/:userId` - User activity history

### Security Architecture

1. **Authentication**: JWT with RS256 signing (asymmetric) for better security
2. **Authorization**: RBAC middleware checks user role and base assignment
3. **Data Isolation**: PostgreSQL RLS policies enforce base-level data boundaries
4. **API Logging**: Winston logs all requests with user context for audit trail
5. **Input Validation**: Express validator on all endpoints
6. **HTTPS**: All production deployments must use TLS
7. **CORS**: Configured for allowed origins only
8. **Rate Limiting**: Implement rate limiting on auth endpoints
9. **SQL Injection Prevention**: Use Prisma ORM with parameterized queries

## 📊 Database Schema Highlights

### Movement Calculation Formula
```
NET_MOVEMENT = 
  SUM(Purchases.quantity) 
  + SUM(Transfers.quantity WHERE to_base_id = @base_id)
  - SUM(Transfers.quantity WHERE from_base_id = @base_id)

CLOSING_BALANCE = OPENING_BALANCE + NET_MOVEMENT
```

### RBAC Implementation with RLS
```sql
-- Base Commander can only see their base data
CREATE POLICY base_commander_policy ON assets
  FOR SELECT USING (
    current_user_role() = 'BASE_COMMANDER' 
    AND base_id = current_user_base_id()
  );

-- Logistics Officer sees only transfers and purchases
CREATE POLICY logistics_officer_policy ON transfers
  FOR ALL USING (
    current_user_role() = 'LOGISTICS_OFFICER'
  );
```

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- PostgreSQL 14+
- npm/yarn

### Installation

```bash
# Clone repository
git clone https://github.com/Krishnakanth303/krist.git
cd krist

# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install

# Setup environment variables
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

### Database Setup
```bash
cd backend
npx prisma migrate dev
npx prisma db seed # Load initial roles and test data
```

### Running the System
```bash
# Terminal 1: Backend
cd backend
npm run dev # Starts on http://localhost:3001

# Terminal 2: Frontend
cd frontend
npm start # Starts on http://localhost:3000
```

## 📁 Project Structure

```
military-asset-mgmt/
├── backend/
│   ├── src/
│   │   ├── config/           # Database, JWT config
│   │   ├── controllers/       # Route handlers
│   │   ├── middleware/        # Auth, RBAC, logging
│   │   ├── models/            # Prisma schemas
│   │   ├── routes/            # API routes
│   │   ├── services/          # Business logic
│   │   ├── utils/             # Helpers, validators
│   │   └── app.ts             # Express app setup
│   ├── prisma/
│   │   ├── schema.prisma      # Database schema
│   │   └── seed.ts            # Seed script
│   ├── .env.example
│   ├── package.json
│   └── tsconfig.json
│
├── frontend/
│   ├── src/
│   │   ├── components/        # React components
│   │   │   ├── Dashboard/
│   │   │   ├── Purchases/
│   │   │   ├── Transfers/
│   │   │   ├── Assignments/
│   │   │   └── Common/
│   │   ├── pages/             # Page components
│   │   ├── services/          # API client
│   │   ├── store/             # Redux state
│   │   ├── hooks/             # Custom hooks
│   │   ├── types/             # TypeScript interfaces
│   │   └── App.tsx
│   ├── .env.example
│   ├── package.json
│   └── tsconfig.json
│
├── docs/
│   ├── API_DOCUMENTATION.md
│   ├── DATABASE_SCHEMA.md
│   ├── ARCHITECTURE.md
│   ├── DEPLOYMENT.md
│   └── SECURITY.md
│
└── docker-compose.yml         # Local development environment
```

## 🔐 Security Considerations

- All API endpoints validate JWT tokens
- Passwords hashed with bcrypt (salt rounds: 12)
- Database connections use connection pooling
- Sensitive data (API keys, DB credentials) in environment variables
- CORS disabled for cross-origin requests by default
- SQL injection prevented via Prisma ORM
- Rate limiting on authentication endpoints
- HTTPS enforced in production

## 📋 Compliance & Auditing

- Complete audit trail of all transactions
- Immutable transaction logs (Audit_Logs table)
- User activity tracking
- Change history for critical records
- Compliant with NATO STANAGs and DoD asset management standards

## 🛠️ Deployment

### Local Development
```bash
docker-compose up -d  # Starts PostgreSQL + Redis (if applicable)
```

### Production
- Deploy backend to Node.js capable infrastructure (AWS EC2, Azure App Service, etc.)
- Deploy PostgreSQL on managed service (AWS RDS, Azure Database)
- Deploy React frontend to CDN (AWS CloudFront, Cloudflare)
- Enable HTTPS with valid certificates
- Setup database backups and replication
- Configure monitoring and alerting

## 📈 Performance Considerations

- **Database Indexing**: Indexes on frequently queried fields (base_id, asset_id, user_id)
- **Caching**: Redis cache for dashboard metrics (updated every 5 minutes)
- **Pagination**: Implement offset/limit pagination for large asset lists
- **Lazy Loading**: Lazy load transfer history and detailed reports

## 🤝 Contributing

1. Create a feature branch from `develop`
2. Make changes with clear commit messages
3. Submit pull request with description
4. Code review before merging to main

## 📞 Support

For issues or questions, please contact the development team or create an GitHub issue.

---

**Version**: 1.0.0  
**Last Updated**: January 2026  
**Status**: In Development
