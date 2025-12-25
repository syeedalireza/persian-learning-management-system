# راهنمای نصب و راه‌اندازی LMS روی سرور هتزنر

## پیش‌نیازها

1. **سرور اوبونتو** (۲۲.۰۴ یا ۲۴.۰۴)
2. **دامنه**: `lms.khatamonline.com` که به IP سرور اشاره می‌کند
   - یک رکورد A در DNS تنظیم کنید: `lms.khatamonline.com` -> `IP سرور`
3. **دسترسی SSH به سرور**: `ssh root@SERVER_IP`

---

## مراحل نصب (مرحله به مرحله)

### مرحله ۱: اتصال به سرور

```bash
ssh root@YOUR_SERVER_IP
```

### مرحله ۲: نصب Git و کلون پروژه

```bash
# به‌روزرسانی سیستم
apt update && apt upgrade -y

# نصب Git
apt install -y git

# کلون پروژه از GitHub
git clone https://github.com/syeedalireza/lms.git /var/www/lms

# ورود به پوشه پروژه
cd /var/www/lms
```

### مرحله ۳: تنظیم فایل محیطی (.env)

```bash
# کپی کردن فایل نمونه
cp env.example .env

# ویرایش فایل .env
nano .env
```

**نکات مهم هنگام ویرایش `.env`:**

1. **دامنه را چک کنید** (باید `lms.khatamonline.com` باشد)
2. **رمزهای امن تنظیم کنید**:
   ```
   DATABASE_PASSWORD=یک_رمز_قوی_و_امن
   DATABASE_ROOT_PASSWORD=یک_رمز_دیگر_قوی
   JWT_SECRET=یک_رشته_تصادفی_بسیار_طولانی
   MINIO_ROOT_PASSWORD=رمز_امن_برای_minio
   ```
3. **ایمیل خود را وارد کنید** (برای دریافت اعلان‌های SSL)

بعد از ویرایش، `Ctrl+X` سپس `Y` و `Enter` بزنید.

### مرحله ۴: اجرای اسکریپت نصب خودکار

```bash
# اجازه اجرا به اسکریپت
chmod +x setup-production.sh

# اجرای اسکریپت (به عنوان root)
./setup-production.sh
```

**این اسکریپت به صورت خودکار:**
- داکر و داکر کامپوز را نصب می‌کند
- فایروال (UFW) را تنظیم می‌کند (پورت 80, 443, SSH)
- گواهی SSL از Let's Encrypt دریافت می‌کند
- تمام سرویس‌ها (Backend, Frontend, MySQL, Redis, MinIO, Nginx) را اجرا می‌کند

### مرحله ۵: بررسی وضعیت

```bash
# مشاهده وضعیت سرویس‌ها
docker compose -f docker-compose.prod.yml ps

# مشاهده لاگ‌ها در صورت نیاز
docker compose -f docker-compose.prod.yml logs -f nginx
docker compose -f docker-compose.prod.yml logs -f backend
docker compose -f docker-compose.prod.yml logs -f frontend
```

### مرحله ۶: دسترسی به برنامه

پس از اتمام نصب، به آدرس زیر بروید:

**🌐 https://lms.khatamonline.com**

---

## عیب‌یابی

### مشکل ۱: خطای SSL

اگر گواهی SSL مشکل دارد:

```bash
# بررسی لاگ Certbot
docker compose -f docker-compose.prod.yml logs certbot

# اجرای مجدد Certbot
docker compose -f docker-compose.prod.yml run --rm certbot certonly --webroot -w /var/www/certbot --email alireza@aryait.net -d lms.khatamonline.com --agree-tos --non-interactive
```

### مشکل ۲: Backend وصل نمی‌شود

```bash
# بررسی لاگ Backend
docker compose -f docker-compose.prod.yml logs -f backend

# Restart کردن Backend
docker compose -f docker-compose.prod.yml restart backend
```

### مشکل ۳: Frontend لود نمی‌شود

```bash
# بررسی لاگ Frontend
docker compose -f docker-compose.prod.yml logs -f frontend

# Rebuild کردن Frontend
docker compose -f docker-compose.prod.yml up -d --build frontend
```

### مشکل ۴: دیتابیس وصل نمی‌شود

```bash
# بررسی لاگ MySQL
docker compose -f docker-compose.prod.yml logs mysql

# دسترسی به MySQL
docker compose -f docker-compose.prod.yml exec mysql mysql -u root -p
```

---

## آپدیت نرم‌افزار

هر زمان تغییری در کد دادید:

```bash
# در سرور
cd /var/www/lms
git pull origin main
docker compose -f docker-compose.prod.yml up -d --build
```

---

## دستورات مفید

```bash
# توقف تمام سرویس‌ها
docker compose -f docker-compose.prod.yml down

# شروع مجدد تمام سرویس‌ها
docker compose -f docker-compose.prod.yml up -d

# مشاهده استفاده منابع
docker stats

# پاک‌سازی (حذف تصاویر و کانتینرهای استفاده نشده)
docker system prune -a
```

---

## امنیت

✅ پورت‌های حساس (MySQL: 3306, Redis: 6379, MinIO: 9000) فقط در شبکه داخلی داکر در دسترس هستند.

✅ SSL/TLS به صورت خودکار تنظیم شده.

✅ فایروال تنظیم شده (فقط 80, 443, SSH).

✅ Nginx به عنوان Reverse Proxy با Rate Limiting.

---

## پشتیبانی و مسائل

در صورت بروز مشکل، لاگ‌ها را بررسی کنید و در صورت نیاز با تیم پشتیبانی تماس بگیرید.

