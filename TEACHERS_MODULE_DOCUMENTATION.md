# 📚 مستندات بخش مدیریت معلمان و اساتید

## 🎯 خلاصه

این بخش امکان مدیریت کامل معلمان و اساتید را در پنل ادمین LMS فراهم می‌کند. این ماژول شامل عملیات CRUD کامل، فیلترینگ پیشرفته، و نمایش آمار و گزارش‌های جامع است.

---

## ✨ امکانات پیاده‌سازی شده

### 1️⃣ **لیست و نمایش معلمان**
- نمایش جدول کامل معلمان با اطلاعات:
  - نام و نام خانوادگی
  - کد پرسنلی و کد ملی
  - مدرک تحصیلی
  - رشته تخصصی
  - اطلاعات تماس (ایمیل، تلفن)
  - وضعیت (فعال/غیرفعال)

### 2️⃣ **جستجو و فیلترینگ پیشرفته**
- جستجوی بر اساس:
  - نام و نام خانوادگی
  - کد ملی
  - کد پرسنلی
- فیلتر بر اساس وضعیت:
  - همه معلمان
  - فعال
  - غیرفعال

### 3️⃣ **افزودن معلم جدید**
- فرم کامل با اعتبارسنجی:
  - اطلاعات شخصی (کد ملی، نام، نام خانوادگی)
  - کد پرسنلی (یونیک)
  - مدرک تحصیلی (کارشناسی، کارشناسی ارشد، دکتری، فوق دکتری)
  - رشته تخصصی
  - اطلاعات تماس (ایمیل، تلفن، آدرس)
  - رمز عبور (با پیش‌فرض 123456)

### 4️⃣ **ویرایش اطلاعات معلم**
- امکان ویرایش تمام فیلدها به جز کد ملی
- تغییر وضعیت فعال/غیرفعال
- اعتبارسنجی لحظه‌ای

### 5️⃣ **مشاهده جزئیات**
- نمایش کامل اطلاعات معلم
- اطلاعات سیستمی (تاریخ ایجاد، آخرین بروزرسانی)

### 6️⃣ **غیرفعال کردن معلم**
- حذف نرم (Soft Delete)
- حفظ داده‌ها برای گزارش‌گیری

### 7️⃣ **آمار و گزارش**
- تعداد کل معلمان
- تعداد معلمان فعال
- تعداد معلمان غیرفعال
- گروه‌بندی بر اساس مدرک تحصیلی

---

## 🏗️ معماری Backend

### **ساختار فایل‌های Backend**

```
backend/src/users/
├── dto/
│   ├── create-teacher.dto.ts      # اعتبارسنجی ایجاد معلم
│   └── update-teacher.dto.ts      # اعتبارسنجی ویرایش معلم
├── entities/
│   ├── teacher-profile.entity.ts  # Entity پروفایل معلم
│   └── user.entity.ts             # Entity کاربر
├── teachers.controller.ts         # API Endpoints معلمان
├── teachers.service.ts            # Business Logic معلمان
└── users.module.ts                # Module اصلی
```

### **API Endpoints**

#### 1. **دریافت لیست معلمان**
```
GET /teachers
```
**Response:**
```json
[
  {
    "id": "uuid",
    "nationalCode": "1234567890",
    "email": "teacher@example.com",
    "phone": "09123456789",
    "address": "آدرس",
    "isActive": true,
    "roles": ["teacher"],
    "createdAt": "2025-01-01T00:00:00.000Z",
    "teacherProfile": {
      "id": "uuid",
      "firstName": "علی",
      "lastName": "محمدی",
      "personnelCode": "T-10001",
      "degree": "کارشناسی ارشد",
      "specialization": "ریاضیات"
    }
  }
]
```

#### 2. **دریافت آمار معلمان**
```
GET /teachers/statistics
```
**Response:**
```json
{
  "totalTeachers": 50,
  "activeTeachers": 45,
  "inactiveTeachers": 5,
  "degreeGroups": {
    "کارشناسی": 15,
    "کارشناسی ارشد": 25,
    "دکتری": 10
  }
}
```

#### 3. **دریافت جزئیات یک معلم**
```
GET /teachers/:id
```

#### 4. **ایجاد معلم جدید**
```
POST /teachers
Content-Type: application/json

{
  "nationalCode": "1234567890",
  "firstName": "علی",
  "lastName": "محمدی",
  "personnelCode": "T-10001",
  "degree": "کارشناسی ارشد",
  "specialization": "ریاضیات",
  "email": "teacher@example.com",
  "phone": "09123456789",
  "address": "آدرس",
  "password": "mypassword"
}
```

#### 5. **ویرایش معلم**
```
PATCH /teachers/:id
Content-Type: application/json

{
  "firstName": "علی",
  "degree": "دکتری",
  "isActive": true
}
```

#### 6. **غیرفعال کردن معلم**
```
DELETE /teachers/:id
```

### **اعتبارسنجی‌ها (Validations)**

#### `CreateTeacherDto`
- `nationalCode`: 10 رقم، الزامی
- `firstName`: الزامی
- `lastName`: الزامی
- `personnelCode`: الزامی، یونیک
- `degree`: الزامی
- `email`: اختیاری، فرمت ایمیل
- `phone`: اختیاری، فرمت 09XXXXXXXXX
- `password`: اختیاری، حداقل 6 کاراکتر

#### `UpdateTeacherDto`
- همه فیلدها اختیاری
- اعتبارسنجی‌های مشابه CreateTeacherDto

### **امنیت**
- تمام Endpoints نیاز به احراز هویت دارند (`JwtAuthGuard`)
- فقط کاربران با نقش `ADMIN` دسترسی دارند (`@Roles(Role.ADMIN)`)

---

## 🎨 معماری Frontend

### **ساختار فایل‌های Frontend**

```
frontend/src/
├── app/admin/teachers/
│   └── page.tsx                   # صفحه اصلی مدیریت معلمان
├── components/
│   └── TeacherModal.tsx          # Modal مشاهده/ویرایش/ساخت
└── app/admin/layout.tsx          # Layout ادمین (منوی اضافه شده)
```

### **کامپوننت‌ها**

#### 1. **TeachersManagement (page.tsx)**
کامپوننت اصلی صفحه مدیریت معلمان

**Features:**
- نمایش جدول معلمان
- کارت‌های آماری
- جستجو و فیلترینگ
- دکمه‌های عملیات (مشاهده، ویرایش، حذف)
- دکمه افزودن معلم جدید

**State Management:**
```typescript
const [teachers, setTeachers] = useState<Teacher[]>([]);
const [filteredTeachers, setFilteredTeachers] = useState<Teacher[]>([]);
const [statistics, setStatistics] = useState<Statistics | null>(null);
const [searchQuery, setSearchQuery] = useState('');
const [filterStatus, setFilterStatus] = useState<'all' | 'active' | 'inactive'>('all');
```

#### 2. **TeacherModal (TeacherModal.tsx)**
Modal چندمنظوره برای مشاهده، ویرایش و ساخت معلم

**Props:**
```typescript
interface TeacherModalProps {
  isOpen: boolean;
  onClose: () => void;
  teacher: Teacher | null;
  mode: 'view' | 'edit' | 'create';
  onSuccess: () => void;
}
```

**Features:**
- سه حالت: مشاهده، ویرایش، ساخت
- اعتبارسنجی سمت کلاینت
- نمایش خطاهای ولیدیشن
- UI زیبا و کاربرپسند

---

## 🎨 طراحی UI/UX

### **رنگ‌بندی**
- **Primary**: آبی (`blue-600`) - برای دکمه‌های اصلی و آیکون‌ها
- **Success**: سبز (`green-600`) - برای معلمان فعال
- **Danger**: قرمز (`red-600`) - برای معلمان غیرفعال
- **Warning**: زرد/نارنجی (`amber-600`) - برای ویرایش

### **آیکون‌ها (Lucide React)**
- `GraduationCap`: نماد اصلی معلمان
- `Plus`: افزودن معلم جدید
- `Eye`: مشاهده جزئیات
- `Edit2`: ویرایش
- `Trash2`: غیرفعال کردن
- `Search`: جستجو
- `Filter`: فیلتر
- `Award`: مدرک تحصیلی
- `UserCheck/UserX`: وضعیت فعال/غیرفعال

### **Responsiveness**
- Mobile-First Design
- Grid responsive برای کارت‌های آماری
- جدول scrollable در موبایل
- Modal تمام صفحه در موبایل

---

## 🔄 نحوه استفاده

### **1. دسترسی به بخش معلمان**
1. ورود به پنل ادمین
2. کلیک روی منوی "معلم‌ها و اساتید"
3. مشاهده لیست و آمار معلمان

### **2. افزودن معلم جدید**
1. کلیک روی دکمه "افزودن معلم جدید"
2. پر کردن فرم (فیلدهای ستاره‌دار الزامی هستند)
3. کلیک روی "ایجاد معلم"

### **3. ویرایش معلم**
1. کلیک روی آیکون ویرایش (مداد)
2. تغییر اطلاعات مورد نظر
3. کلیک روی "ذخیره تغییرات"

### **4. مشاهده جزئیات**
1. کلیک روی آیکون چشم
2. مشاهده تمام اطلاعات معلم

### **5. غیرفعال کردن معلم**
1. کلیک روی آیکون سطل زباله
2. تایید در دیالوگ

---

## 🧪 تست و اعتبارسنجی

### **Validations سمت Backend**
✅ کد ملی 10 رقمی  
✅ کد پرسنلی یونیک  
✅ ایمیل یونیک (اگر وارد شود)  
✅ فرمت صحیح ایمیل  
✅ فرمت صحیح شماره تلفن (09XXXXXXXXX)  
✅ رمز عبور حداقل 6 کاراکتر  

### **Validations سمت Frontend**
✅ تمام فیلدهای الزامی  
✅ اعتبارسنجی لحظه‌ای  
✅ نمایش پیام‌های خطای واضح  
✅ جلوگیری از ارسال فرم نامعتبر  

---

## 🚀 مزایای این پیاده‌سازی

### **Backend**
✅ **معماری Clean & Modular**: جداسازی Controller، Service، DTO، Entity  
✅ **Type Safety**: استفاده کامل از TypeScript  
✅ **Validation**: اعتبارسنجی قوی با class-validator  
✅ **Security**: احراز هویت و مجوزدهی  
✅ **Soft Delete**: حذف نرم برای حفظ داده‌ها  

### **Frontend**
✅ **Modern UI**: طراحی زیبا با Tailwind CSS  
✅ **Responsive**: سازگار با تمام دستگاه‌ها  
✅ **User-Friendly**: UX بهینه و شهودی  
✅ **Real-time Validation**: اعتبارسنجی لحظه‌ای  
✅ **Reusable Components**: کامپوننت‌های قابل استفاده مجدد  

---

## 📈 امکانات آینده (Future Enhancements)

- [ ] **نمایش دروس تدریس شده**: لیست دروسی که معلم تدریس می‌کند
- [ ] **برنامه هفتگی**: جدول زمانی کلاس‌های معلم
- [ ] **حضور و غیاب**: گزارش حضور معلم
- [ ] **مدیریت مرخصی**: ثبت و تایید مرخصی
- [ ] **عملکرد آموزشی**: نمرات و ارزیابی‌های ثبت شده
- [ ] **آپلود مدارک**: بارگذاری مدرک تحصیلی و سوابق
- [ ] **گزارش‌گیری پیشرفته**: نمودار و چارت‌های آماری
- [ ] **ارسال پیام/اعلان**: ارتباط مستقیم با معلمان
- [ ] **Export**: خروجی Excel/PDF از لیست معلمان

---

## 🔧 نصب و راه‌اندازی

### **Backend**
فایل‌های زیر باید در مسیر `backend/src/users/` قرار گیرند:
- `dto/create-teacher.dto.ts`
- `dto/update-teacher.dto.ts`
- `entities/teacher-profile.entity.ts` (به‌روزرسانی شده)
- `teachers.controller.ts`
- `teachers.service.ts`
- `users.module.ts` (به‌روزرسانی شده)

هیچ وابستگی جدیدی نیاز نیست - تمام پکیج‌ها از قبل نصب شده‌اند.

### **Frontend**
فایل‌های زیر باید در مسیرهای مربوطه قرار گیرند:
- `frontend/src/app/admin/teachers/page.tsx`
- `frontend/src/components/TeacherModal.tsx`
- `frontend/src/app/admin/layout.tsx` (به‌روزرسانی شده)

### **راه‌اندازی**
```bash
# اگر Docker استفاده می‌کنید:
docker-compose up --build

# Backend بر روی http://localhost:3001
# Frontend بر روی http://localhost
```

---

## 📞 پشتیبانی

در صورت بروز مشکل یا سوال، با تیم توسعه تماس بگیرید.

**Developer**: Alireza Aminzadeh  
**Email**: alireza@aryait.net  
**Website**: aryait.net

---

**✨ نسخه**: 1.0.0  
**📅 تاریخ**: ۱۴۰۳/۱۰/۰۴  
**✅ وضعیت**: آماده برای Production

