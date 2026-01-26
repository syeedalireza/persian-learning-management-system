# Security Policy

> سیاست امنیتی پروژه LMS

## 🔒 نسخه‌های پشتیبانی شده

ما فعالانه نسخه‌های زیر را پشتیبانی می‌کنیم:

| نسخه | پشتیبانی |
| ---- | -------- |
| 1.0.x | ✅ |
| 0.1.x | ✅ |
| < 0.1 | ❌ |

## 🚨 گزارش آسیب‌پذیری امنیتی

### اگر آسیب‌پذیری امنیتی پیدا کردید

**لطفاً به صورت عمومی (در Issues) گزارش نکنید!**

به جای آن:

1. **ایمیل بزنید:** [alireza@aryait.net](mailto:alireza@aryait.net)
2. **موضوع:** "Security Vulnerability - LMS Project"
3. **شامل:**
   - توضیح دقیق آسیب‌پذیری
   - مراحل بازتولید (Reproduction steps)
   - نسخه‌های تحت تأثیر
   - تأثیر احتمالی
   - Proof of Concept (اگر دارید)

### چه انتظاری داشته باشید

- **تایید دریافت:** ظرف 48 ساعت
- **ارزیابی اولیه:** ظرف 5 روز کاری
- **وضعیت رفع:** طبق جدیت مسئله

### فرآیند رسیدگی

```mermaid
graph LR
    Report[گزارش آسیب‌پذیری] --> Confirm[تایید دریافت]
    Confirm --> Assess[ارزیابی جدیت]
    Assess --> Fix[توسعه Fix]
    Fix --> Test[تست]
    Test --> Release[انتشار Patch]
    Release --> Disclosure[افشای عمومی]
```

## 🛡️ امنیت پیاده‌سازی شده

### Backend Security

#### Authentication & Authorization
- ✅ JWT-based authentication
- ✅ Role-Based Access Control (RBAC)
- ✅ Password hashing با bcrypt (10 rounds)
- ✅ Session management
- 🔄 Refresh token mechanism (در دست توسعه)
- 🔄 Token blacklist (در دست توسعه)
- 🔄 2FA (برنامه‌ریزی شده)

#### Input Validation
- ✅ DTO validation با class-validator
- ✅ Whitelist mode (حذف properties غیرمجاز)
- ✅ Transform pipes
- ✅ Custom validators (کد ملی، شماره تلفن)

#### Security Headers
- ✅ Helmet.js برای HTTP headers
- ✅ CORS configuration
- 🔄 CSP (Content Security Policy) - در دست بهبود
- ✅ HSTS (در production)

#### Rate Limiting
- ✅ @nestjs/throttler (100 req/min)
- 🔄 Redis-backed rate limiting (برنامه‌ریزی شده)
- 🔄 Per-user rate limits

#### Data Protection
- ✅ Environment variables برای secrets
- ✅ .env در .gitignore
- ✅ Database credentials محافظت شده
- ✅ Redis با password
- ✅ MySQL internal-only access

#### File Upload
- ✅ File type validation
- ✅ File size limits (5MB profiles, 2MB signatures)
- ✅ Sanitized file names
- 🔄 Virus scanning (برنامه‌ریزی شده)

#### API Security
- ✅ Global exception filter
- ✅ Request logging
- ✅ Error sanitization (production)
- 🔄 API versioning (برنامه‌ریزی شده)

### Frontend Security

#### Authentication
- ✅ Token storage در localStorage
- ✅ Auto logout on token expiration
- ✅ Protected routes
- 🔄 Token refresh (برنامه‌ریزی شده)

#### Input Validation
- ✅ Client-side validation
- ✅ XSS prevention
- ✅ CSRF protection (با headers)

### Infrastructure Security

#### Docker
- ✅ Non-root users (در production)
- ✅ Specific image versions (نه :latest)
- ✅ Internal networks
- ✅ No exposed database ports
- ✅ Health checks
- ✅ Resource limits (در production)

#### Database
- ✅ MySQL با strong password
- ✅ Internal network only
- ✅ Connection pooling
- 🔄 Encrypted connections (production)
- 🔄 Automated backups (برنامه‌ریزی شده)

#### Redis
- ✅ Password protection
- ✅ Localhost binding only
- 🔄 Encryption at rest (production)

## ⚠️ آسیب‌پذیری‌های شناخته شده

### در حال رفع

| Severity | Description | Status | ETA |
|----------|-------------|--------|-----|
| Medium | npm audit vulnerabilities | 🔄 | Week 2 |

### رفع شده

| Severity | Description | Fixed in | Date |
|----------|-------------|----------|------|
| Critical | Redis exposed without password | v0.2.0 | 2026-01-26 |
| High | MySQL exposed to public | v0.2.0 | 2026-01-26 |
| Medium | Hardcoded secrets | v0.2.0 | 2026-01-26 |

## 🔐 Best Practices برای توسعه‌دهندگان

### 1. مدیریت Secrets

```bash
# ❌ بد - hardcoded secrets
const password = 'my-secret-password';

# ✅ خوب - از environment variables
const password = process.env.DATABASE_PASSWORD;
```

### 2. Validation

```typescript
// ❌ بد - بدون validation
@Post('users')
create(@Body() data: any) {
  return this.usersService.create(data);
}

// ✅ خوب - با DTO validation
@Post('users')
create(@Body() createUserDto: CreateUserDto) {
  return this.usersService.create(createUserDto);
}
```

### 3. SQL Injection Prevention

```typescript
// ❌ بد - raw SQL با string concatenation
const query = `SELECT * FROM users WHERE email = '${email}'`;

// ✅ خوب - استفاده از ORM یا prepared statements
const user = await this.userRepository.findOne({ where: { email } });
```

### 4. XSS Prevention

```typescript
// ✅ خوب - React خودش escape می‌کند
<div>{userInput}</div>

// ❌ بد - dangerouslySetInnerHTML بدون sanitization
<div dangerouslySetInnerHTML={{ __html: userInput }} />

// ✅ خوب - با sanitization
import DOMPurify from 'dompurify';
<div dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(userInput) }} />
```

### 5. Authentication در Frontend

```typescript
// ✅ خوب - همیشه token را check کنید
useEffect(() => {
  const token = localStorage.getItem('token');
  if (!token) {
    router.push('/login');
  }
}, []);
```

## 🔍 Security Checklist برای Pull Requests

### قبل از submit

- [ ] هیچ secret یا password در کد commit نشده
- [ ] همه inputs validate شده‌اند
- [ ] Authentication برای endpoints حساس اعمال شده
- [ ] Authorization (RBAC) بررسی شده
- [ ] Error messages اطلاعات حساس لو نمی‌دهند
- [ ] File uploads validate شده‌اند
- [ ] SQL injection ممکن نیست
- [ ] XSS ممکن نیست
- [ ] CSRF protection فعال است
- [ ] Logging از اطلاعات حساس پرهیز می‌کند

## 📚 منابع امنیتی

### استانداردها
- [OWASP Top 10](https://owasp.org/www-project-top-ten/)
- [CWE Top 25](https://cwe.mitre.org/top25/)
- [NIST Cybersecurity Framework](https://www.nist.gov/cyberframework)

### ابزارها
- [npm audit](https://docs.npmjs.com/cli/v8/commands/npm-audit) - بررسی dependencies
- [Snyk](https://snyk.io/) - Security scanning
- [OWASP ZAP](https://www.zaproxy.org/) - Penetration testing
- [SonarQube](https://www.sonarqube.org/) - Code quality & security

### NestJS Security
- [NestJS Security Best Practices](https://docs.nestjs.com/security/helmet)
- [TypeORM Security](https://typeorm.io/#/security)

## 🔄 Security Update Process

### اتوماتیک

```bash
# بررسی آسیب‌پذیری‌ها
npm audit

# رفع خودکار (non-breaking)
npm audit fix

# رفع با breaking changes (با احتیاط!)
npm audit fix --force
```

### دستی

1. بررسی GitHub Security Advisories
2. بررسی [CVE Database](https://cve.mitre.org/)
3. بروزرسانی dependencies
4. تست کامل
5. Deploy

## 📞 تماس با تیم امنیت

- **ایمیل:** alireza@aryait.net
- **PGP Key:** (در صورت نیاز درخواست کنید)
- **Response Time:** 48 ساعت برای تایید دریافت

## 🏆 Hall of Fame

### با تشکر از:

<!-- لیست کسانی که آسیب‌پذیری امنیتی گزارش کرده‌اند -->

_هنوز کسی گزارش نداده است_

---

**آخرین بروزرسانی:** 26 ژانویه 2026  
**نسخه سیاست:** 1.0.0  
**مسئول امنیت:** Alireza Aminzadeh
