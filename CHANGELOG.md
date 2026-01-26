# Changelog

همه تغییرات قابل توجه در این پروژه در این فایل مستند می‌شوند.

فرمت بر اساس [Keep a Changelog](https://keepachangelog.com/en/1.0.0/) است،
و این پروژه از [Semantic Versioning](https://semver.org/spec/v2.0.0.html) پیروی می‌کند.

## [Unreleased]

### Added
- مستندات جامع پروژه (ROADMAP.md, ARCHITECTURE.md, CONTRIBUTING.md, CODE_OF_CONDUCT.md)
- نقشه راه 12 فازی برای توسعه

### Changed
- در حال بروزرسانی...

### Deprecated
- هنوز موردی نیست

### Removed
- هنوز موردی نیست

### Fixed
- هنوز موردی نیست

### Security
- در حال کار بر روی Security Hardening

---

## [0.1.0] - 2025-12-24

### Added
- بخش پروفایل کاربری در پنل ادمین
- مدیریت کامل معلمان و اساتید
- سیستم Seed Data با 300 دانش‌آموز و 30 معلم
- ماژول دبیرخانه الکترونیک (Secretariat)
- سیستم بایگانی (Archives)
- مدیریت کلاس‌ها و دوره‌ها
- Dashboard با نمودارها و KPI ها
- سیستم احراز هویت با JWT
- آپلود فایل با MinIO
- سیستم اعلانات (Notice Board)

### Changed
- بهبود UI/UX با Tailwind CSS
- افزایش سرعت با بهینه‌سازی queries

### Fixed
- رفع مشکل login در برخی شرایط
- اصلاح validation در فرم‌های مختلف

---

## [0.0.1] - 2025-01-01

### Added
- راه‌اندازی اولیه پروژه
- ساختار پایه Backend با NestJS
- ساختار پایه Frontend با Next.js
- Docker Compose برای Development
- پایگاه داده MySQL
- Redis برای Cache
- MinIO برای ذخیره فایل‌ها

---

## راهنمای استفاده از Changelog

### نوع تغییرات

- **Added** برای ویژگی‌های جدید
- **Changed** برای تغییرات در قابلیت‌های موجود
- **Deprecated** برای قابلیت‌هایی که به زودی حذف می‌شوند
- **Removed** برای قابلیت‌های حذف شده
- **Fixed** برای رفع باگ‌ها
- **Security** برای رفع آسیب‌پذیری‌های امنیتی

### Semantic Versioning

```
MAJOR.MINOR.PATCH

- MAJOR: تغییرات ناسازگار با نسخه قبل
- MINOR: افزودن قابلیت جدید با حفظ سازگاری
- PATCH: رفع باگ با حفظ سازگاری
```

### مثال‌ها

#### نسخه Major (1.0.0)
```markdown
## [1.0.0] - 2026-06-01

### Changed
- بازنویسی کامل Authentication System (Breaking Change)
- تغییر ساختار API endpoints (Breaking Change)

### Removed
- حذف API v1 (Breaking Change)
```

#### نسخه Minor (0.2.0)
```markdown
## [0.2.0] - 2026-03-01

### Added
- WebSocket برای real-time notifications
- Elasticsearch برای جستجو
- Swagger API Documentation
```

#### نسخه Patch (0.1.1)
```markdown
## [0.1.1] - 2026-01-15

### Fixed
- رفع مشکل ورود کاربران با ایمیل خاص
- اصلاح نمایش نمودارها در Safari
```

---

**نگهداری شده توسط:** Alireza Aminzadeh  
**آخرین بروزرسانی:** 26 ژانویه 2026
