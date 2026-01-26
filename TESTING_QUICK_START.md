# 🚀 Quick Start - Testing Guide

## دستورات سریع اجرا

### Backend Tests
```bash
cd backend

# همه تست‌ها
npm test

# با coverage
npm run test:cov

# Integration tests
npm run test:e2e

# Watch mode
npm run test:watch
```

### Frontend Tests
```bash
cd frontend

# همه تست‌ها
npm test

# با coverage
npm run test:coverage

# Watch mode
npm run test:watch
```

### E2E Tests
```bash
# از root directory
npm run test:e2e

# با UI
npm run test:e2e:ui

# نمایش report
npm run test:e2e:report
```

## فایل‌های کلیدی

### Backend
- `src/auth/auth.service.spec.ts` - تست Auth
- `src/users/users.service.spec.ts` - تست Users
- `src/courses/lessons.service.spec.ts` - تست Lessons
- `test/auth.e2e-spec.ts` - Integration test Auth

### Frontend
- `src/app/login/page.test.tsx` - تست صفحه لاگین
- `src/components/dashboard/KPICard.test.tsx` - تست Component
- `src/utils/api.test.ts` - تست API utility
- `jest.config.js` - کانفیگ Jest
- `jest.setup.js` - Setup Jest

### E2E
- `e2e/auth.spec.ts` - تست Authentication flow
- `e2e/student-journey.spec.ts` - تست User journeys
- `playwright.config.ts` - کانفیگ Playwright

### CI/CD
- `.github/workflows/test.yml` - Pipeline اصلی
- `.github/workflows/coverage.yml` - Coverage reporting
- `.codecov.yml` - کانفیگ Codecov

## آمار تست‌ها

- **Backend Unit Tests:** 60+ تست
- **Backend Integration:** 15+ تست
- **Frontend Tests:** 70+ تست
- **E2E Tests:** 35+ تست
- **جمع کل:** 180+ تست

## Coverage Targets

- Backend: 70%+
- Frontend: 60%+
- Critical paths: 80%+

## مستندات کامل

برای جزئیات بیشتر:
📖 `TESTING_DOCUMENTATION.md`

## نکات مهم

1. ✅ قبل از commit همیشه تست‌ها را اجرا کنید
2. ✅ Coverage را پایین نیاورید
3. ✅ برای هر feature جدید، تست بنویسید
4. ✅ از AAA pattern استفاده کنید (Arrange, Act, Assert)
5. ✅ تست‌ها باید مستقل باشند

## رفع مشکلات رایج

### تست‌ها fail می‌شوند
```bash
# پاک کردن cache
npm run test -- --clearCache

# نصب مجدد dependencies
rm -rf node_modules package-lock.json
npm install
```

### Playwright نصب نیست
```bash
npx playwright install
```

### Database connection error
```bash
# چک کردن DATABASE_URL در .env
# اطمینان از اجرای database
docker-compose up -d postgres
```

## پشتیبانی

سوالات؟ مشکل فنی؟
- مستندات کامل را بخوانید
- Issues را در GitHub چک کنید
- با تیم تماس بگیرید
