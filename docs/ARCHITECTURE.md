# Military Asset Management System - Architecture Overview

## System Architecture

```
┌──────────────────────────────────────────────────┐
│                     CLIENT LAYER                              │
│                                                               │
│  ┌─────────────────────────────────┐  │
│  │  React 18 Single-Page Application               │  │
│  │  - TypeScript Components                        │  │
│  │  - Redux State Management                       │  │
│  │  - React Query (Server State)                  │  │
│  │  - Tailwind CSS Styling                        │  │
│  │  - Recharts Visualization                      │  │
│  └─────────────────────────────────┘  │
└──────────────────────────────────────────────────┘
                              │
                    HTTP/REST + WebSockets
                              │
┌──────────────────────────────────────────────────┐
│                     API GATEWAY                              │
│  ┌─────────────────────────────────┐  │
│  │  - Load Balancing (Round Robin)                │  │
│  │  - Rate Limiting                               │  │
│  │  - CORS Management                             │  │
│  │  - Request Logging                             │  │
│  └─────────────────────────────────┘  │
└──────────────────────────────────────────────────┘
                              │
                         SQL Queries
                              │
┌──────────────────────────────────────────────────┐
│                 BACKEND APPLICATION LAYER                   │
│                                                               │
│  Express.js Server (Node.js)                                  │
│  ┌─────────────────────────────────┐  │
│  │  Routes Layer                                  │  │
│  │  - /auth (Authentication)                      │  │
│  │  - /assets (Asset Management)                  │  │
│  │  - /purchases (Purchase Tracking)             │  │
│  │  - /transfers (Transfer Management)            │  │
│  │  - /assignments (Asset Assignments)           │  │
│  │  - /expenditures (Expenditure Tracking)        │  │
│  │  - /dashboard (Analytics & Metrics)           │  │
│  │  - /audit-logs (Audit Trail)                   │  │
│  └─────────────────────────────────┘  │
│                                                               │
│  ┌─────────────────────────────────┐  │
│  │  Middleware Layer                              │  │
│  │  - JWT Authentication                         │  │
│  │  - RBAC Authorization                         │  │
│  │  - Request Logging (Winston)                  │  │
│  │  - Input Validation                           │  │
│  │  - Error Handling                             │  │
│  │  - CORS & Security Headers                    │  │
│  └─────────────────────────────────┘  │
│                                                               │
│  ┌─────────────────────────────────┐  │
│  │  Service Layer                                │  │
│  │  - Authentication Service                    │  │
│  │  - Asset Service                             │  │
│  │  - Purchase Service                          │  │
│  │  - Transfer Service                          │  │
│  │  - Assignment Service                        │  │
│  │  - Expenditure Service                       │  │
│  │  - Dashboard Service                         │  │
│  └─────────────────────────────────┘  │
│                                                               │
└──────────────────────────────────────────────────┘
                              │
                       ORM (Prisma)
                              │
┌──────────────────────────────────────────────────┐
│                      DATA LAYER                               │
│                                                               │
│  ┌─────────────────────────────────┐  │
│  │  PostgreSQL 14+                                │  │
│  │  - ACID Compliance                            │  │
│  │  - Row Level Security (RLS)                  │  │
│  │  - Audit Triggers                            │  │
│  │  - Connection Pooling                        │  │
│  │  - Full-Text Search (Future)                 │  │
│  └─────────────────────────────────┘  │
│                                                               │
│  ┌─────────────────────────────────┐  │
│  │  Redis Cache (Optional)                       │  │
│  │  - Dashboard Metrics (5-min TTL)             │  │
│  │  - User Sessions                             │  │
│  │  - Rate Limiting Counters                    │  │
│  └─────────────────────────────────┘  │
└──────────────────────────────────────────────────┘
```

## Component Architecture

### Frontend Components

```typescript
src/
├── components/
│   ├── Dashboard/
│   │   ├── DashboardMetrics.tsx       // Key metrics display
│   │   ├── MovementChart.tsx          // Net movement visualization
│   │   ├── FilterPanel.tsx            // Date/Base/Type filters
│   │   └── MovementBreakdown.tsx      // Detailed popup view
│   │
│   ├── Assets/
│   │   ├── AssetTable.tsx             // Asset list table
│   │   ├── AssetForm.tsx              // Create/edit form
│   │   ├── AssetDetail.tsx            // Asset detail view
│   │   └── AssetHistory.tsx           // Movement history
│   │
│   ├── Purchases/
│   │   ├── PurchaseForm.tsx           // Create purchase
│   │   ├── PurchaseTable.tsx          // Purchase list
│   │   └── PurchaseAnalytics.tsx      // Purchase reports
│   │
│   ├── Transfers/
│   │   ├── TransferForm.tsx           // Create transfer
│   │   ├── TransferTable.tsx          // Transfer list
│   │   └── TransferApproval.tsx       // Approve/complete
│   │
│   ├── Assignments/
│   │   ├── AssignmentForm.tsx         // Create assignment
│   │   └── AssignmentTable.tsx        // Assignment list
│   │
│   ├── Common/
│   │   ├── Layout.tsx                 // Main layout
│   │   ├── Navbar.tsx                 // Navigation bar
│   │   ├── Sidebar.tsx                // Sidebar menu
│   │   ├── Modal.tsx                  // Modal wrapper
│   │   ├── Loading.tsx                // Loading spinner
│   │   └── ErrorBoundary.tsx          // Error handling
│   │
│   └── Auth/
│       ├── LoginForm.tsx              // Login page
│       └── ProtectedRoute.tsx         // Route protection
│
├── pages/
│   ├── Dashboard.tsx
│   ├── Assets.tsx
│   ├── Purchases.tsx
│   ├── Transfers.tsx
│   ├── Assignments.tsx
│   └── Login.tsx
│
├── store/
│   ├── index.ts                   // Redux store config
│   ├── authSlice.ts               // Auth state
│   ├── assetSlice.ts              // Asset state
│   └── uiSlice.ts                 // UI state
│
├── services/
│   ├── api.ts                     // Axios config
│   ├── authService.ts             // Auth API calls
│   ├── assetService.ts            // Asset API calls
│   └── dashboardService.ts        // Dashboard API calls
│
├── hooks/
│   ├── useAuth.ts                 // Auth hook
│   ├── useFetch.ts                // Data fetching hook
│   └── useAsync.ts                // Async operations hook
│
├── types/
│   └── index.ts                   // Type definitions
│
└── App.tsx                    // Root component
```

### Backend Services

```typescript
src/
├── config/
│   ├── env.ts                     // Environment variables
│   └── logger.ts                  // Winston logger config
│
├── middleware/
│   ├── auth.ts                    // JWT middleware
│   ├── errorHandler.ts            // Error handler
│   ├── requestLogger.ts           // Request logging
│   └── validation.ts              // Input validation
│
├── controllers/
│   ├── authController.ts          // Auth endpoints
│   ├── assetController.ts         // Asset endpoints
│   ├── purchaseController.ts      // Purchase endpoints
│   ├── transferController.ts      // Transfer endpoints
│   ├── assignmentController.ts    // Assignment endpoints
│   ├── expenditureController.ts   // Expenditure endpoints
│   ├── dashboardController.ts     // Dashboard endpoints
│   └── auditController.ts         // Audit log endpoints
│
├── services/
│   ├── authService.ts             // Auth business logic
│   ├── assetService.ts            // Asset business logic
│   ├── purchaseService.ts         // Purchase business logic
│   ├── transferService.ts         // Transfer business logic
│   ├── assignmentService.ts       // Assignment business logic
│   ├── expenditureService.ts      // Expenditure business logic
│   ├── dashboardService.ts        // Dashboard analytics
│   └── auditService.ts            // Audit logging
│
├── routes/
│   ├── authRoutes.ts              // /api/auth
│   ├── assetRoutes.ts             // /api/assets
│   ├── purchaseRoutes.ts          // /api/purchases
│   ├── transferRoutes.ts          // /api/transfers
│   ├── assignmentRoutes.ts        // /api/assignments
│   ├── expenditureRoutes.ts       // /api/expenditures
│   ├── dashboardRoutes.ts         // /api/dashboard
│   └── auditRoutes.ts             // /api/audit-logs
│
├── utils/
│   ├── asyncHandler.ts            // Async middleware wrapper
│   ├── validators.ts              // Input validators
│   └── helpers.ts                 // Helper functions
│
├── prisma/
│   ├── schema.prisma              // Database schema
│   ├── seed.ts                    // Database seeding
│   └── migrations/                // Database migrations
│
└── index.ts                    // Server entry point
```

## Data Flow Diagram

### Purchase Flow

```
User creates purchase
      │
      ↓
[PurchaseForm Component]
      │
      │--- Redux Action: createPurchase()
      │
      ↓
[Purchase API Call]
POST /api/purchases
      │
      ↓
[Backend: purchaseController]
- Validate input
- Check auth/RBAC
      │
      ↓
[Purchase Service]
- Check asset exists
- Create purchase record
- Update asset quantity
- Create audit log
- Trigger asset movement
      │
      ↓
[Database: Prisma]
INSERT INTO purchases
UPDATE assets SET current_quantity
INSERT INTO asset_movements
INSERT INTO audit_logs
      │
      ↓
[Response to Frontend]
{status: 'success', data: purchase}
      │
      ↓
[Redux: Update state]
      │
      ↓
[UI: Show confirmation]
```

### Transfer Approval Flow

```
User initiates transfer
      │
      ↓
[TransferForm]
POST /api/transfers
Create with status: PENDING
      │
      ↓
[Base Commander Reviews]
GET /api/transfers
Filter by status
      │
      ↓
[Approve Transfer]
PUT /api/transfers/:id/approve
Status: PENDING → APPROVED
      │
      ↓
[Target Base Commander]
GET /api/transfers
Filter owned base transfers
      │
      ↓
[Complete Transfer]
PUT /api/transfers/:id/complete
Status: APPROVED → COMPLETED
- Decrease asset at source
- Increase asset at destination
- Update asset location
- Log all changes
      │
      ↓
[Audit Trail]
All changes logged with:
- User ID
- Timestamp
- Old/new values
```

## Security Architecture

```
┌─────────────────────────────┐
│          CLIENT-SIDE SECURITY             │
│ │ HTTPOnly Cookies (JWT)      │
│ │ HTTPS TLS 1.2+              │
│ │ XSS Protection (CSP)        │
│ │ CSRF Token Protection       │
├─────────────────────────────┤

┌─────────────────────────────┐
│        TRANSPORT SECURITY               │
│ │ TLS Encryption              │
│ │ Certificate Validation      │
│ │ HSTS Headers                │
│ │ CORS Configuration          │
├─────────────────────────────┤

┌─────────────────────────────┐
│       APPLICATION SECURITY              │
│ │ JWT Authentication         │
│ │ Input Validation            │
│ │ Rate Limiting               │
│ │ Helmet Middleware           │
│ │ SQL Injection Prevention    │
│ │ (Prisma ORM)                │
├─────────────────────────────┤

┌─────────────────────────────┐
│       DATABASE SECURITY                 │
│ │ Row Level Security (RLS)    │
│ │ Encryption at Rest          │
│ │ Connection Pooling          │
│ │ Prepared Statements         │
│ │ Audit Logging (Immutable)   │
├─────────────────────────────┤

┌─────────────────────────────┐
│      INFRASTRUCTURE SECURITY            │
│ │ Firewall Rules              │
│ │ WAF (Web App Firewall)      │
│ │ DDoS Protection             │
│ │ Intrusion Detection         │
│ │ Monitoring & Alerts         │
└─────────────────────────────┘
```

## Implementation Roadmap

### Phase 1: Foundation (Weeks 1-2)
- [ ] Project setup & dependencies
- [ ] Database schema & migrations
- [ ] Authentication system (JWT)
- [ ] RBAC framework
- [ ] Basic API structure
- [ ] Database seeding

### Phase 2: Core Features (Weeks 3-4)
- [ ] Asset management (CRUD)
- [ ] Purchase tracking
- [ ] Transfer system
- [ ] Assignment management
- [ ] Expenditure tracking
- [ ] Audit logging

### Phase 3: Frontend (Weeks 5-6)
- [ ] Login page
- [ ] Dashboard with metrics
- [ ] Asset management UI
- [ ] Purchase interface
- [ ] Transfer workflow
- [ ] Responsive design

### Phase 4: Analytics & Reporting (Week 7)
- [ ] Dashboard charts
- [ ] Aggregation queries
- [ ] Export functionality
- [ ] Advanced filters
- [ ] Report generation

### Phase 5: Testing & Deployment (Week 8)
- [ ] Unit tests
- [ ] Integration tests
- [ ] API testing
- [ ] Performance testing
- [ ] Security audit
- [ ] Deployment

---

**Last Updated**: January 2026  
**Version**: 1.0
