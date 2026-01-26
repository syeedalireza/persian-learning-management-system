#!/bin/bash

# اسکریپت ایجاد داده‌های تستی برای LMS
# این اسکریپت باید در ریشه پروژه اجرا شود

echo "🌱 شروع فرآیند ایجاد داده‌های تستی..."
echo ""

# بررسی وجود Docker
if ! command -v docker &> /dev/null; then
    echo "❌ Docker نصب نیست. لطفاً ابتدا Docker را نصب کنید."
    exit 1
fi

# بررسی اجرای Docker Compose
if ! docker-compose ps | grep -q "lms-backend"; then
    echo "⚠️  کانتینر backend در حال اجرا نیست."
    echo "📦 در حال راه‌اندازی کانتینرها..."
    docker-compose up -d
    echo "⏳ منتظر آماده شدن سرویس‌ها (30 ثانیه)..."
    sleep 30
fi

echo "🚀 در حال اجرای اسکریپت seed..."
docker-compose exec backend npm run seed

if [ $? -eq 0 ]; then
    echo ""
    echo "✅ داده‌های تستی با موفقیت ایجاد شدند!"
    echo ""
    echo "📋 اطلاعات ورود:"
    echo "   🔐 رمز عبور: 123456"
    echo "   👨‍🏫 معلمان: teacher1@school.edu تا teacher30@school.edu"
    echo "   👨‍🎓 دانش‌آموزان: student1@school.edu تا student300@school.edu"
    echo ""
else
    echo ""
    echo "❌ خطا در ایجاد داده‌های تستی!"
    echo "لطفاً لاگ‌های بالا را بررسی کنید."
    exit 1
fi
