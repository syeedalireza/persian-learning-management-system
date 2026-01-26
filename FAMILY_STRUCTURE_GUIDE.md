# 👨‍👩‍👧‍👦 راهنمای ساختار خانواده‌ها در Seed Data

## 📋 معرفی

سیستم seed data طوری طراحی شده که ساختار خانواده‌های واقعی ایرانی را شبیه‌سازی کند.

## 🏡 ساختار خانواده‌ها

### آمار کلی

| مورد | تعداد/مقدار |
|------|-------------|
| کل خانواده‌ها | ~143 |
| کل والدین | ~268 |
| کل دانش‌آموزان | 300 |
| متوسط والدین در هر خانواده | 1.87 (بیشتر خانواده‌ها 2 والد دارند) |
| متوسط فرزندان در هر خانواده | 2.1 |
| کل ارتباطات والد-فرزند | ~561 |

### توزیع خانواده‌ها

#### بر اساس تعداد والدین:
- **~90% خانواده‌ها**: دو والد (پدر و مادر)
- **~10% خانواده‌ها**: تک‌والد (فقط پدر یا مادر)

#### بر اساس تعداد فرزندان:
- **~33%**: تک‌فرزند (1 فرزند)
- **~33%**: دو فرزند
- **~33%**: سه فرزند

## 👨‍👩‍👧 ویژگی‌های طبیعی خانواده‌ها

### 1. نام خانوادگی مشترک
- همه اعضای یک خانواده نام خانوادگی یکسان دارند
- مثال: خانواده "احمدی"
  - پدر: محمد احمدی
  - مادر: فاطمه احمدی
  - فرزند 1: علی احمدی
  - فرزند 2: سارا احمدی

### 2. نام پدر در پروفایل دانش‌آموز
- نام پدر در student_profile ثبت می‌شود
- این نام با firstName پدر در جدول users مطابقت دارد

### 3. آدرس مشترک
- همه اعضای خانواده آدرس یکسان دارند
- آدرس شامل منطقه و خیابان است

### 4. نام‌های مناسب نسلی
- **والدین**: نام‌های نسل قدیمی‌تر (محمد، فاطمه، علی، زهرا، ...)
- **فرزندان**: نام‌های نسل جوان‌تر (کیان، آرمین، پریسا، نگار، ...)

## 📊 نمونه خانواده‌ها

### خانواده نمونه 1: دو والد، دو فرزند

```
👨 پدر: محمد احمدی (parent1@school.edu)
   └─ کد ملی: 1234567890
   └─ تلفن: 09121234567
   └─ آدرس: تهران، منطقه 5

👩 مادر: فاطمه احمدی (parent2@school.edu)
   └─ کد ملی: 9876543210
   └─ تلفن: 09131234567
   └─ آدرس: تهران، منطقه 5

👦 فرزند 1: علی احمدی (student1@school.edu)
   └─ کد دانش‌آموزی: S00001
   └─ رشته: ریاضی فیزیک
   └─ نام پدر: محمد

👧 فرزند 2: سارا احمدی (student2@school.edu)
   └─ کد دانش‌آموزی: S00002
   └─ رشته: علوم تجربی
   └─ نام پدر: محمد
```

### خانواده نمونه 2: تک‌والد، تک‌فرزند

```
👨 پدر: حسین رضایی (parent50@school.edu)
   └─ کد ملی: 5555555555
   └─ تلفن: 09141234567
   └─ آدرس: تهران، منطقه 12

👦 فرزند: رضا رضایی (student51@school.edu)
   └─ کد دانش‌آموزی: S00051
   └─ رشته: علوم انسانی
   └─ نام پدر: حسین
```

### خانواده نمونه 3: دو والد، سه فرزند

```
👨 پدر: جواد کریمی (parent100@school.edu)
   └─ کد ملی: 3333333333

👩 مادر: مریم کریمی (parent101@school.edu)
   └─ کد ملی: 4444444444

👦 فرزند 1: امیر کریمی (student120@school.edu)
   └─ پایه: دهم - ریاضی

👧 فرزند 2: ندا کریمی (student121@school.edu)
   └─ پایه: نهم - تجربی

👦 فرزند 3: سینا کریمی (student122@school.edu)
   └─ پایه: هشتم - عمومی
```

## 🔍 بررسی ارتباطات

### Query برای دیدن یک خانواده کامل

```sql
-- دیدن والدین یک دانش‌آموز
SELECT p.email, p.firstName, p.lastName, p.phone
FROM users p
JOIN parent_student_relations psr ON p.id = psr.parent_id
WHERE psr.student_id = (SELECT id FROM users WHERE email = 'student1@school.edu');

-- دیدن فرزندان یک والد
SELECT s.email, s.firstName, s.lastName, sp.studentCode, sp.major
FROM users s
JOIN parent_student_relations psr ON s.id = psr.student_id
JOIN student_profiles sp ON s.id = sp.userId
WHERE psr.parent_id = (SELECT id FROM users WHERE email = 'parent1@school.edu');

-- دیدن خواهر و برادرها (siblings) یک دانش‌آموز
SELECT s.email, s.firstName, s.lastName
FROM users s
WHERE s.id IN (
    SELECT student_id FROM parent_student_relations
    WHERE parent_id IN (
        SELECT parent_id FROM parent_student_relations
        WHERE student_id = (SELECT id FROM users WHERE email = 'student1@school.edu')
    )
) AND s.email != 'student1@school.edu';
```

## 📊 تحلیل آماری

### توزیع تعداد فرزندان

```sql
SELECT 
    children_count,
    COUNT(*) as families_count,
    ROUND(COUNT(*) * 100.0 / (SELECT COUNT(DISTINCT parent_id) FROM parent_student_relations), 2) as percentage
FROM (
    SELECT parent_id, COUNT(*) as children_count
    FROM parent_student_relations
    GROUP BY parent_id
) as parent_stats
GROUP BY children_count
ORDER BY children_count;
```

**نتیجه تقریبی:**
```
children_count | families_count | percentage
1              | ~89            | ~33%
2              | ~90            | ~34%
3              | ~89            | ~33%
```

### توزیع تعداد والدین

```sql
SELECT 
    parents_count,
    COUNT(*) as students_count,
    ROUND(COUNT(*) * 100.0 / 300, 2) as percentage
FROM (
    SELECT student_id, COUNT(*) as parents_count
    FROM parent_student_relations
    GROUP BY student_id
) as student_stats
GROUP BY parents_count
ORDER BY parents_count;
```

**نتیجه تقریبی:**
```
parents_count | students_count | percentage
1             | ~30            | ~10%
2             | ~270           | ~90%
```

## 🎯 موارد استفاده

### 1. تست پنل والدین
```javascript
// ورود به سیستم به عنوان والد
Email: parent1@school.edu
Password: 123456

// مشاهده فرزندان
GET /api/parents/children
```

### 2. تست ارتباطات
```javascript
// دریافت اطلاعات خانواده
GET /api/students/{studentId}/family

// دریافت خواهر و برادرها
GET /api/students/{studentId}/siblings
```

### 3. تست اعلان‌ها
```javascript
// ارسال پیام به والدین یک دانش‌آموز
POST /api/notifications/student-parents/{studentId}

// ارسال پیام به والدین یک کلاس
POST /api/notifications/class-parents/{classId}
```

## 💡 نکات طراحی

### چرا 90% دو والد؟
- در ایران اکثر خانواده‌ها کامل هستند
- 10% برای خانواده‌های تک‌والد واقع‌گرایانه است

### چرا 1-3 فرزند؟
- متوسط تعداد فرزندان در خانواده‌های ایرانی 1.7 است
- توزیع یکنواخت 1-3 فرزند نزدیک به واقعیت است

### چرا نام‌های قدیمی‌تر برای والدین؟
- تفاوت نسلی را نشان می‌دهد
- واقع‌گرایانه‌تر است

## 🔗 ارتباطات در دیتابیس

### جدول parent_student_relations

```sql
CREATE TABLE parent_student_relations (
    parent_id VARCHAR(36) NOT NULL,
    student_id VARCHAR(36) NOT NULL,
    PRIMARY KEY (parent_id, student_id),
    FOREIGN KEY (parent_id) REFERENCES users(id),
    FOREIGN KEY (student_id) REFERENCES users(id)
);
```

### مثال داده‌ها

```sql
parent_id                              | student_id
---------------------------------------|---------------------------------------
550e8400-e29b-41d4-a716-446655440000  | 550e8400-e29b-41d4-a716-446655440100
550e8400-e29b-41d4-a716-446655440001  | 550e8400-e29b-41d4-a716-446655440100
550e8400-e29b-41d4-a716-446655440000  | 550e8400-e29b-41d4-a716-446655440101
550e8400-e29b-41d4-a716-446655440001  | 550e8400-e29b-41d4-a716-446655440101
```

## 📝 به‌روزرسانی داده‌ها

### افزودن یک والد جدید به دانش‌آموز

```sql
INSERT INTO parent_student_relations (parent_id, student_id)
VALUES (
    (SELECT id FROM users WHERE email = 'parent100@school.edu'),
    (SELECT id FROM users WHERE email = 'student50@school.edu')
);
```

### حذف یک ارتباط

```sql
DELETE FROM parent_student_relations
WHERE parent_id = (SELECT id FROM users WHERE email = 'parent100@school.edu')
AND student_id = (SELECT id FROM users WHERE email = 'student50@school.edu');
```

---

## ✅ خلاصه

سیستم seed data ساختار خانواده‌های واقع‌گرایانه‌ای ایجاد می‌کند که:

✅ **طبیعی**: 90% دو والد، توزیع یکنواخت فرزندان  
✅ **منسجم**: نام خانوادگی و آدرس مشترک  
✅ **قابل تست**: ارتباطات کامل والد-فرزند  
✅ **واقع‌گرایانه**: نام‌های مناسب نسل والدین و فرزندان  

**تاریخ**: ژانویه 2026  
**نسخه**: 2.0.0
