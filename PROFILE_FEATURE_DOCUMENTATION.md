# بخش پروفایل کاربری در پنل ادمین

## 📋 خلاصه

یک سیستم جامع مدیریت پروفایل کاربری برای پنل ادمین ایجاد شده است که شامل مدیریت اطلاعات شخصی، تغییر رمز عبور، و آپلود تصویر پروفایل می‌باشد.

---

## ✨ امکانات پیاده‌سازی شده

### 1️⃣ Backend (NestJS)

#### ✅ DTOs جدید:
- **`UpdateProfileDto`**: برای بروزرسانی اطلاعات شخصی
- **`ChangePasswordDto`**: برای تغییر رمز عبور با اعتبارسنجی
- **`UpdateUserDto`**: برای مدیریت کاربران توسط ادمین

#### ✅ Entity Updates:
- اضافه شدن فیلدهای جدید به `User` entity:
  - `phone`: شماره تماس
  - `address`: آدرس
  - `profileImage`: مسیر تصویر پروفایل

#### ✅ Service Methods:
```typescript
- updateProfile(userId, updateProfileDto): بروزرسانی پروفایل
- changePassword(userId, changePasswordDto): تغییر رمز عبور
- getProfileWithActivity(userId): دریافت اطلاعات کامل پروفایل
```

#### ✅ API Endpoints:

| Method | Endpoint | توضیحات | نیاز به احراز هویت |
|--------|----------|---------|-------------------|
| `GET` | `/users/profile/me` | دریافت اطلاعات پروفایل کاربر فعلی | ✅ |
| `PATCH` | `/users/profile/me` | بروزرسانی پروفایل | ✅ |
| `POST` | `/users/profile/change-password` | تغییر رمز عبور | ✅ |
| `POST` | `/users/profile/upload-image` | آپلود تصویر پروفایل | ✅ |

#### ✅ File Upload Configuration:
- مسیر ذخیره‌سازی: `./uploads/profiles`
- فرمت‌های مجاز: JPG, JPEG, PNG, GIF
- حداکثر حجم: 5MB
- نام‌گذاری خودکار با timestamp و random suffix

---

### 2️⃣ Frontend (Next.js + TypeScript + Tailwind CSS)

#### ✅ صفحه پروفایل (`/admin/profile`)

**طراحی مدرن با 4 تب:**

1. **اطلاعات شخصی** (Personal Info):
   - نمایش و ویرایش نام، نام خانوادگی
   - ایمیل، شماره تماس
   - آدرس
   - حالت View و Edit Mode

2. **اطلاعات حساب** (Account Info):
   - کد ملی
   - وضعیت حساب (فعال/غیرفعال)
   - تاریخ ثبت‌نام
   - آخرین بروزرسانی
   - آخرین ورود
   - نقش‌های کاربری

3. **امنیت** (Security):
   - فرم تغییر رمز عبور
   - اعتبارسنجی رمز فعلی
   - تطبیق رمز جدید با تکرار آن
   - حداقل 6 کاراکتر

4. **فعالیت‌ها** (Activity):
   - آماده برای لاگ فعالیت‌های آینده

#### ✅ ویژگی‌های UI/UX:

- **Avatar Management**:
  - نمایش تصویر پروفایل یا حرف اول نام
  - آپلود با drag & drop یا click
  - پیش‌نمایش فوری (Live Preview)
  - دکمه آپلود جداگانه

- **طراحی Responsive**:
  - سازگار با موبایل، تبلت و دسکتاپ
  - Grid layout برای نمایش اطلاعات
  - Gradient backgrounds زیبا

- **پیام‌ها و Feedback**:
  - Success messages با رنگ سبز
  - Error messages با رنگ قرمز
  - Auto-hide بعد از 3 ثانیه

- **Loading States**:
  - Spinner برای وضعیت بارگذاری

---

## 🎨 طراحی و استایل

- **رنگ‌بندی**: آبی (#3B82F6) برای المان‌های اصلی
- **Shadows**: استفاده از shadow-xl و shadow-lg برای عمق
- **Transitions**: همه تغییرات با انیمیشن smooth
- **RTL Support**: کامل با dir="rtl"
- **Gradient Backgrounds**: استفاده از gradient-to-br
- **Rounded Corners**: rounded-2xl برای کارت‌ها

---

## 🔐 امنیت

### Backend Security:
- ✅ JWT Authentication برای همه endpoints
- ✅ Hash کردن رمز عبور با bcrypt (10 rounds)
- ✅ اعتبارسنجی فایل‌ها (فرمت و حجم)
- ✅ DTO Validation با class-validator
- ✅ محدودیت حجم فایل (5MB)

### Frontend Security:
- ✅ استفاده از localStorage برای token
- ✅ Redirect به login در صورت عدم احراز هویت
- ✅ Validation در سمت کلاینت
- ✅ حداقل طول رمز عبور: 6 کاراکتر

---

## 📂 ساختار فایل‌ها

```
backend/
├── src/
│   ├── users/
│   │   ├── dto/
│   │   │   ├── create-user.dto.ts
│   │   │   ├── update-user.dto.ts ✨ جدید
│   │   │   ├── update-profile.dto.ts ✨ جدید
│   │   │   └── change-password.dto.ts ✨ جدید
│   │   ├── entities/
│   │   │   └── user.entity.ts (به‌روزرسانی شد)
│   │   ├── users.controller.ts (endpoints جدید)
│   │   ├── users.service.ts (methods جدید)
│   │   └── users.module.ts (MulterModule اضافه شد)
│   └── main.ts (static files serving)
└── uploads/ ✨ جدید
    └── profiles/

frontend/
└── src/
    └── app/
        └── admin/
            ├── profile/
            │   └── page.tsx ✨ جدید
            └── layout.tsx (لینک پروفایل در sidebar)
```

---

## 🚀 نحوه استفاده

### 1. دسترسی به صفحه پروفایل:

**راه اول**: از sidebar پنل ادمین، روی "پروفایل کاربری" کلیک کنید

**راه دوم**: روی avatar در header کلیک کنید

**راه سوم**: مستقیم به `/admin/profile` بروید

### 2. ویرایش اطلاعات:
1. تب "اطلاعات شخصی" را باز کنید
2. روی دکمه "ویرایش" کلیک کنید
3. فیلدهای مورد نظر را تغییر دهید
4. روی "ذخیره تغییرات" کلیک کنید

### 3. تغییر رمز عبور:
1. تب "امنیت" را باز کنید
2. رمز عبور فعلی را وارد کنید
3. رمز جدید را دو بار وارد کنید
4. روی "تغییر رمز عبور" کلیک کنید

### 4. آپلود تصویر:
1. روی آیکون مداد در avatar کلیک کنید
2. فایل تصویر را انتخاب کنید
3. پیش‌نمایش را مشاهده کنید
4. روی "آپلود تصویر" کلیک کنید

---

## 🧪 تست API با cURL

### دریافت پروفایل:
```bash
curl -X GET http://localhost:3000/users/profile/me \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### بروزرسانی پروفایل:
```bash
curl -X PATCH http://localhost:3000/users/profile/me \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "firstName": "علیرضا",
    "lastName": "امین‌زاده",
    "email": "alireza@aryait.net",
    "phone": "09123456789",
    "address": "تهران، خیابان ولیعصر"
  }'
```

### تغییر رمز عبور:
```bash
curl -X POST http://localhost:3000/users/profile/change-password \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "currentPassword": "oldPass123",
    "newPassword": "newPass456",
    "confirmPassword": "newPass456"
  }'
```

### آپلود تصویر:
```bash
curl -X POST http://localhost:3000/users/profile/upload-image \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -F "file=@/path/to/image.jpg"
```

---

## 📝 Database Migration

اگر از TypeORM migrations استفاده می‌کنید، فیلدهای جدید به صورت خودکار اضافه می‌شوند:

```sql
ALTER TABLE users ADD COLUMN phone VARCHAR(15);
ALTER TABLE users ADD COLUMN address VARCHAR(255);
ALTER TABLE users ADD COLUMN profileImage VARCHAR(255);
```

---

## 🎯 TODO (آینده)

- [ ] افزودن Two-Factor Authentication (2FA)
- [ ] لاگ فعالیت‌های کاربر
- [ ] تاریخچه تغییرات رمز عبور
- [ ] مدیریت دستگاه‌های متصل
- [ ] تنظیمات اعلان‌ها
- [ ] پشتیبانی از Dark Mode
- [ ] تغییر زبان (فارسی/انگلیسی)

---

## 🐛 عیب‌یابی

### مشکل: تصویر آپلود نمی‌شود
**راه‌حل**: 
- مطمئن شوید که پوشه `backend/uploads/profiles` وجود دارد
- دسترسی‌های write را بررسی کنید
- حجم فایل زیر 5MB باشد

### مشکل: خطای 401 Unauthorized
**راه‌حل**:
- Token را در localStorage بررسی کنید
- مجدداً login کنید
- تاریخ انقضای token را چک کنید

### مشکل: رمز عبور تغییر نمی‌کند
**راه‌حل**:
- رمز فعلی را صحیح وارد کنید
- رمز جدید حداقل 6 کاراکتر باشد
- تطابق رمز جدید با تکرار آن

---

## 👨‍💻 توسعه‌دهنده

**Alireza Aminzadeh**  
Email: alireza@aryait.net

---

## 📅 تاریخ ایجاد

24 دسامبر 2025 (4 دی 1404)

