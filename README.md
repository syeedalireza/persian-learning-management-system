# LMS Project

This project is a Learning Management System building with:
- **Frontend**: Next.js (React)
- **Backend**: NestJS (Node.js)
- **Database**: MySQL 8.0
- **Infrastructure**: Docker & Docker Compose

## Requirements
- Docker Desktop for Windows

## How to Run

1. Open a terminal in this directory.
2. Run `docker-compose up --build`.
   - This will start Frontend (port 80), Backend (port 3001), MySQL (port 3306), Redis, and MinIO.
3. Wait for all services to be ready (~30 seconds).

## Development

- **Frontend**: Source code in `frontend/src`. Changes will hot-reload. Accessible at `http://localhost`
- **Backend**: Source code in `backend/src`. Changes will restart the server. API at `http://localhost/api`

## 🌱 Seed Data (Test Data)

To quickly populate the database with test data:

**Windows:**
```cmd
seed-data.bat
```

**Linux/Mac:**
```bash
chmod +x seed-data.sh
./seed-data.sh
```

This will create:
- **300 Students** with Persian names
- **30 Teachers** with different specializations
- **~281 Parents** naturally connected to students
- **~146 Families** with realistic structure (1-3 children per family)
- **5 Academic Years** (2023-2024 to 2027-2028, current: 2026-2027)
- **6 Grade Levels** (هفتم to دوازدهم)
- **24 Classrooms** (4 classes per grade level)
- **15 Subjects** (Math, Physics, Persian, etc.)
- **~288 Lessons** (Video, Article, Quiz) distributed across classrooms
- Default password for all users: `123456`

**Login Examples:**
- Teacher: `teacher1@school.edu` / `123456`
- Student: `student1@school.edu` / `123456`
- Parent: `parent1@school.edu` / `123456`

📖 **Full Documentation:** [SEED_DATA_GUIDE.md](./SEED_DATA_GUIDE.md)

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
