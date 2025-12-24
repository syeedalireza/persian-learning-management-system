# LMS Project

This project is a Learning Management System building with:
- **Frontend**: Next.js (React)
- **Backend**: NestJS (Node.js)
- **Database**: PostgreSQL
- **Infrastructure**: Docker & Docker Compose

## Requirements
- Docker Desktop for Windows

## How to Run

1. Open a terminal in this directory.
2. Run `docker-compose up --build`.
   - This will start Frontend (port 3000), Backend (port 3001), Postgres (port 5432), Redis, and MinIO.

## Development

- **Frontend**: Source code in `frontend/src`. Changes will hot-reload.
- **Backend**: Source code in `backend/src`. Changes will restart the server.

## New Features ✨

### بخش پروفایل کاربری در پنل ادمین (Admin Profile Section)

یک سیستم جامع مدیریت پروفایل کاربری برای پنل ادمین ایجاد شده است.

**امکانات:**
- ✅ نمایش و ویرایش اطلاعات شخصی (نام، ایمیل، تلفن، آدرس)
- ✅ آپلود و تغییر تصویر پروفایل
- ✅ تغییر رمز عبور با احراز هویت
- ✅ نمایش اطلاعات حساب کاربری و نقش‌ها
- ✅ طراحی مدرن و Responsive با Tailwind CSS
- ✅ RTL Support کامل

**دسترسی:**
- مسیر: `/admin/profile`
- یا از طریق sidebar پنل ادمین → "پروفایل کاربری"
- یا کلیک روی avatar در header

**مستندات کامل:** [PROFILE_FEATURE_DOCUMENTATION.md](./PROFILE_FEATURE_DOCUMENTATION.md)

---

**Last Updated:** December 24, 2025 by Alireza Aminzadeh
