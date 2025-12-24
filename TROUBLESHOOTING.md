# راهنمای رفع مشکلات - سیستم مدیریت آموزشی

## مشکلات حل شده

### ✅ مشکل 1: صفحه اصلی به هم ریخته بود
**علت**: Cache قدیمی Next.js در کانتینر Docker  
**راه حل**: پاک کردن `.next` و restart کردن کانتینر frontend

### ✅ مشکل 2: صفحات داخلی سفید می‌شدند
**علت**: خطای TypeScript در backend که مانع از compile شدن می‌شد  
**راه حل**: 
- اصلاح `User` entity برای nullable کردن `classroom`
- اصلاح `findActiveAcademicYear` برای استفاده از `find` به جای `findOne`
- استفاده از `IsNull()` در query ها

## وضعیت فعلی سیستم

### ✅ Backend (http://localhost:3001)
- **وضعیت**: در حال اجرا و آماده
- **دیتابیس**: MySQL متصل است
- **Redis**: فعال
- **MinIO**: فعال

### ✅ Frontend (http://localhost)
- **وضعیت**: در حال اجرا
- **صفحه اصلی**: کار می‌کند ✓
- **صفحه Login**: کار می‌کند ✓
- **پنل Admin**: آماده است ✓
- **پنل Teacher**: آماده است ✓
- **پنل Student**: آماده است ✓

## نحوه دسترسی به سیستم

### 1. صفحه اصلی
مراجعه کنید به: `http://localhost`

### 2. ورود به سیستم
مراجعه کنید به: `http://localhost/login`

**حساب کاربری پیش‌فرض Admin:**
- ایمیل: `alireza@aryait.net`
- رمز عبور: پسوردی که در دیتابیس ست شده (یا از لاگ backend چک کنید)

### 3. پنل‌ها
پس از ورود، بسته به نقش کاربری به یکی از پنل‌های زیر هدایت می‌شوید:
- **Admin/Manager/Supervisor**: `/admin`
- **Teacher/Instructor**: `/teacher`
- **Student**: `/student`

## دستورات مفید

### بررسی وضعیت کانتینرها
```powershell
docker ps
```

### مشاهده لاگ‌ها
```powershell
# لاگ Backend
docker logs lms-backend --tail 50

# لاگ Frontend
docker logs lms-frontend --tail 50
```

### Restart کردن سرویس‌ها
```powershell
# Restart همه سرویس‌ها
docker-compose restart

# Restart فقط Frontend
docker restart lms-frontend

# Restart فقط Backend
docker restart lms-backend
```

### پاک کردن Cache و Build مجدد
```powershell
# پاک کردن cache Frontend
docker exec lms-frontend rm -rf /app/.next

# Build مجدد
docker-compose up -d --build
```

## مشکلات احتمالی آینده

### اگر صفحه سفید شد:
1. F12 را بزنید و Console را چک کنید
2. لاگ frontend را ببینید: `docker logs lms-frontend --tail 50`
3. اگر خطای API دیدید، لاگ backend را چک کنید

### اگر پنل Admin کار نکرد:
1. مطمئن شوید که backend در حال اجرا است
2. بررسی کنید که user شما نقش admin/manager دارد
3. از Developer Tools → Network وضعیت API calls را چک کنید

### اگر خطای CORS گرفتید:
در `docker-compose.yml`، محیط CORS را چک کنید (در backend)

## ساختار پروژه

```
lms/
├── backend/          # NestJS API
│   ├── src/
│   └── Dockerfile
├── frontend/         # Next.js UI
│   ├── src/
│   │   ├── app/
│   │   └── components/
│   └── Dockerfile
└── docker-compose.yml
```

## نکات امنیتی

⚠️ **قبل از Production:**
1. JWT_SECRET را تغییر دهید
2. پسورد MySQL را تغییر دهید
3. MinIO credentials را تغییر دهید
4. فایل `.env` را به Git commit نکنید

## تماس با پشتیبانی
برای مشکلات پیچیده‌تر، با تیم توسعه تماس بگیرید.

