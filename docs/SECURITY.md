# Military Asset Management System - Security Guidelines

## Overview

Security is paramount in a military asset management system. This document outlines the security measures implemented and best practices for deployment.

## Authentication & Authorization

### JWT Implementation

1. **Token Structure**
   ```
   Header: { "alg": "HS256", "typ": "JWT" }
   Payload: { "userId": "...", "role": "...", "baseId": "...", "exp": "...", "iat": "..." }
   Signature: HMACSHA256(header.payload, secret)
   ```

2. **Token Lifecycle**
   - Access Token: 24 hours (short-lived)
   - Refresh Token: 7 days (long-lived)
   - Tokens stored in httpOnly cookies (not localStorage)

3. **Refresh Token Rotation**
   ```
   On refresh:
   1. Validate refresh token
   2. Issue new access token
   3. Issue new refresh token
   4. Invalidate old refresh token (future)
   ```

### Role-Based Access Control (RBAC)

**Three-Tier System**:

| Role | Permissions |
|------|-----|
| **ADMIN** | Full system access, user management, all operations |
| **BASE_COMMANDER** | Own base data, approve transfers, manage personnel |
| **LOGISTICS_OFFICER** | Create purchases, manage transfers, view reports |

**Implementation**:
```typescript
router.post('/assets', 
  authenticate,           // Verify JWT
  authorize(['ADMIN', 'BASE_COMMANDER']),  // Check role
  controller              // Handle request
);
```

### Database Row Level Security (RLS)

**Enforce access at database level** (defense in depth):

```sql
-- Base Commanders see only their base data
CREATE POLICY base_commander_select ON assets
  FOR SELECT
  USING (base_id = current_user_base_id());

-- Logistics Officers see only transfers
CREATE POLICY logistics_select ON transfers
  FOR SELECT
  USING (current_user_role() = 'LOGISTICS_OFFICER');
```

## Password Security

### Requirements
- Minimum 8 characters
- Mix of uppercase, lowercase, numbers, special characters
- No common patterns (123456, password, etc.)

### Storage
- **Bcryptjs** hashing with 12 salt rounds
- Never store plaintext passwords
- Implement password reset flow (token-based)

### Example Hash
```
Password: MySecure@123
Hash: $2b$12$abcdef123456...
Verification: bcryptjs.compare(input, hash) → boolean
```

## API Security

### Input Validation

```typescript
// Validate and sanitize all inputs
body('username').isLength({ min: 3, max: 50 }).trim().escape(),
body('email').isEmail().normalizeEmail(),
body('quantity').isInt({ min: 1, max: 10000 })
```

### Output Encoding

```typescript
// Prevent XSS attacks
res.json({
  message: escapeHtml(userInput),  // Escape HTML entities
  data: sanitizeData(result)
});
```

### CORS Configuration

```typescript
app.use(cors({
  origin: process.env.CORS_ORIGIN,      // Specific domain
  credentials: true,                      // Allow cookies
  optionsSuccessStatus: 200,
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
```

### Rate Limiting

```typescript
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,  // 15 minutes
  max: 5,                     // 5 requests per window
  message: 'Too many login attempts'
});

router.post('/auth/login', loginLimiter, loginController);
```

### SQL Injection Prevention

**Using Prisma ORM** (parameterized queries):

```typescript
// ✓ SAFE: Parameterized query
const users = await prisma.user.findMany({
  where: { username: userInput }
});

// ✗ UNSAFE: String concatenation (never do this)
const query = `SELECT * FROM users WHERE username = '${userInput}'`;
```

## Data Protection

### Encryption at Rest

- **Database**: PostgreSQL with encryption at rest (AWS RDS encryption, Azure encryption)
- **Application Secrets**: Environment variables, not hardcoded
- **Sensitive Fields**: Consider column-level encryption for highly sensitive data

### Encryption in Transit

- **HTTPS/TLS 1.2+**: All production traffic must be encrypted
- **Certificate**: Valid SSL/TLS certificate from trusted CA
- **HSTS**: Enable Strict-Transport-Security header
  ```
  Strict-Transport-Security: max-age=31536000; includeSubDomains
  ```

### Audit Logging

Every transaction logged with:
- User ID
- Action (CREATE, UPDATE, DELETE)
- Table/Resource
- Old values (before change)
- New values (after change)
- Timestamp
- IP address

## Network Security

### Firewall Rules

```
Inbound:
- 443 (HTTPS) - All
- 22 (SSH) - Admin IPs only
- 3306/5432 (Database) - EC2 security group only

Outbound:
- 443 (HTTPS) - All
- 25/587 (Email) - If needed
- 53 (DNS) - All
```

### DDoS Protection

- Use AWS Shield / Azure DDoS Protection
- Implement rate limiting
- Configure WAF (Web Application Firewall) rules
- Monitor suspicious traffic patterns

## Secret Management

### Environment Variables

```bash
# .env.production (never commit)
JWT_SECRET=very-long-random-string-min-32-chars
DATABASE_URL=postgresql://user:pass@host:5432/db
API_KEY_EXTERNAL_SERVICE=xyz123
```

### Secrets Rotation

- **JWT Secrets**: Rotate quarterly
- **Database Passwords**: Rotate semi-annually
- **API Keys**: Rotate on access

## Security Headers

```typescript
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", 'data:', 'https:'],
    },
  },
  frameguard: { action: 'deny' },           // Prevent clickjacking
  xssFilter: true,                           // XSS protection
  noSniff: true,                             // Prevent MIME sniffing
  hsts: { maxAge: 31536000, includeSubDomains: true }
}));
```

## CORS and CSRF Protection

### CORS
- Whitelist trusted domains only
- Set `Access-Control-Allow-Credentials: true` for cookies
- Avoid using wildcard (*) in production

### CSRF
```typescript
app.use(csrf({ cookie: false }));
router.post('/sensitive-endpoint', csrfProtection, handler);
```

## Dependency Security

### Vulnerability Scanning

```bash
# Check for known vulnerabilities
npm audit

# Fix vulnerabilities
npm audit fix

# Force specific version
npm install package@version --save
```

### Regular Updates

- Review dependencies monthly
- Update minor/patch versions immediately
- Test major versions before deploying
- Use Dependabot for automated PRs

## Error Handling

### Production Error Messages

```typescript
// ✗ WRONG: Expose system details
"Error: Database connection failed: localhost:5432"

// ✓ CORRECT: Generic message to user
"An error occurred. Please contact support."

// Log full details server-side
logger.error({
  message: 'Database connection failed',
  error: err,
  userId: req.user?.id,
  timestamp: new Date()
});
```

## File Upload Security

(If implemented in future)

- Validate file type (whitelist only: pdf, xlsx, csv)
- Limit file size (max 10MB)
- Scan for malware (ClamAV)
- Store outside web root
- Use random filenames
- Set Content-Disposition: attachment

## Compliance Standards

### NATO STANAG Compliance
- All assets classified with proper markings
- Access logs maintained for 7 years
- Audit trails immutable
- Encryption of sensitive data

### DoD Asset Management
- Unique identification (asset codes)
- Full movement history
- Personnel accountability
- Regular physical inventories

## Incident Response

### Security Incident Checklist

1. **Detect**: Monitor logs for anomalies
2. **Contain**: Isolate affected systems
3. **Investigate**: Determine root cause
4. **Eradicate**: Remove threat
5. **Recover**: Restore systems
6. **Document**: Record incident details
7. **Improve**: Implement preventive measures

### Breach Notification
- Notify users within 72 hours
- Document all affected records
- Provide credit monitoring (if applicable)
- File reports with authorities (if required)

## Security Testing

### Manual Testing
- [ ] SQL Injection attempts
- [ ] XSS payload injection
- [ ] CSRF token validation
- [ ] Authentication bypass attempts
- [ ] Authorization edge cases

### Automated Testing
```bash
# OWASP ZAP scanning
owasp-zap --cmd -quickurl http://localhost:3001

# Dependency audit
npm audit

# SAST (Static Application Security Testing)
sonnarqube-scanner
```

## Security Checklist

Before each deployment:
- [ ] All dependencies updated
- [ ] No hardcoded secrets in code
- [ ] HTTPS enabled
- [ ] CORS properly configured
- [ ] Rate limiting active
- [ ] Input validation in place
- [ ] Error messages don't expose details
- [ ] Database backups secured
- [ ] Audit logs enabled
- [ ] Security tests passing
- [ ] Code review completed
- [ ] Penetration testing done (for critical systems)

## Additional Resources

- [OWASP Top 10](https://owasp.org/www-project-top-ten/)
- [Node.js Security Best Practices](https://nodejs.org/en/docs/guides/security/)
- [PostgreSQL Security](https://www.postgresql.org/docs/current/sql-syntax.html)
- [JWT Best Practices](https://tools.ietf.org/html/rfc8725)

---

**Last Updated**: January 2026  
**Version**: 1.0
