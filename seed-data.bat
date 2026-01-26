@echo off
REM اسکریپت ایجاد داده‌های تستی برای LMS (Windows)
REM این اسکریپت باید در ریشه پروژه اجرا شود

chcp 65001 >nul
echo.
echo 🌱 شروع فرآیند ایجاد داده‌های تستی...
echo.

REM بررسی وجود Docker
docker --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Docker نصب نیست. لطفاً ابتدا Docker را نصب کنید.
    exit /b 1
)

REM بررسی اجرای Docker Compose
docker-compose ps | findstr "lms-backend" >nul 2>&1
if %errorlevel% neq 0 (
    echo ⚠️  کانتینر backend در حال اجرا نیست.
    echo 📦 در حال راه‌اندازی کانتینرها...
    docker-compose up -d
    echo ⏳ منتظر آماده شدن سرویس‌ها (30 ثانیه)...
    timeout /t 30 /nobreak >nul
)

echo 🚀 در حال اجرای اسکریپت seed...
docker-compose exec backend npm run seed

if %errorlevel% equ 0 (
    echo.
    echo ✅ داده‌های تستی با موفقیت ایجاد شدند!
    echo.
    echo 📋 اطلاعات ورود:
    echo    🔐 رمز عبور: 123456
    echo    👨‍🏫 معلمان: teacher1@school.edu تا teacher30@school.edu
    echo    👨‍🎓 دانش‌آموزان: student1@school.edu تا student300@school.edu
    echo.
) else (
    echo.
    echo ❌ خطا در ایجاد داده‌های تستی!
    echo لطفاً لاگ‌های بالا را بررسی کنید.
    exit /b 1
)

pause
