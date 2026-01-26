# 🚀 راهنمای سریع Seed Data

## یک دستور - آماده برای تست!

### Windows
```cmd
seed-data.bat
```

### Linux/Mac
```bash
./seed-data.sh
```

---

## 🔐 ورود سریع

### معلم
```
ایمیل: teacher1@school.edu
رمز: 123456
```

### دانش‌آموز
```
ایمیل: student1@school.edu
رمز: 123456
```

### والد
```
ایمیل: parent1@school.edu
رمز: 123456
```

---

## 📊 داده‌های ایجاد شده

| نوع کاربر | تعداد | کد شروع | کد پایان | ایمیل‌ها |
|-----------|-------|---------|----------|----------|
| معلم | 30 | T0001 | T0030 | teacher1@school.edu - teacher30@school.edu |
| دانش‌آموز | 300 | S00001 | S00300 | student1@school.edu - student300@school.edu |
| والد | ~268 | - | - | parent1@school.edu - parent268@school.edu |
| خانواده | ~143 | - | - | 1-3 فرزند در هر خانواده |

---

## 🎯 نمونه داده‌های تولید شده

### معلم نمونه
```
نام: رضا احمدی
کد پرسنلی: T0001
ایمیل: teacher1@school.edu
تخصص: ریاضیات
مدرک: کارشناسی ارشد
```

### دانش‌آموز نمونه
```
نام: علی محمدی
کد دانش‌آموزی: S00001
ایمیل: student1@school.edu
رشته: ریاضی فیزیک
نام پدر: احمد
```

---

## ⚡ دستورات سریع

### اجرا
```bash
# داخل Docker
docker-compose exec backend npm run seed

# مستقیم (اگر backend روی host اجرا می‌شود)
cd backend && npm run seed
```

### پاکسازی
```bash
docker-compose exec mysql mysql -u root -proot lms -e "
  DELETE FROM student_profiles WHERE studentCode LIKE 'S%';
  DELETE FROM teacher_profiles WHERE personnelCode LIKE 'T%';
  DELETE FROM users WHERE email LIKE '%@school.edu';
"
```

---

## ✅ چک‌لیست

قبل از اجرا:
- [ ] Docker Desktop در حال اجرا است
- [ ] `docker-compose up -d` اجرا شده
- [ ] MySQL آماده است (بعد از 30 ثانیه)

بعد از اجرا:
- [ ] پیام موفقیت نمایش داده شد
- [ ] تست ورود با یک معلم
- [ ] تست ورود با یک دانش‌آموز

---

## 🆘 حل مشکلات

### خطا: Connection refused
```bash
docker-compose up -d
# صبر کنید 30 ثانیه
seed-data.bat
```

### خطا: Duplicate entry
```bash
# ابتدا داده‌های قبلی را پاک کنید
docker-compose exec mysql mysql -u root -proot lms -e "DELETE FROM users WHERE email LIKE '%@school.edu';"
```

---

## 📚 مستندات کامل

برای اطلاعات بیشتر:
- [SEED_DATA_GUIDE.md](./SEED_DATA_GUIDE.md) - راهنمای جامع
- [SEED_SUMMARY.md](./SEED_SUMMARY.md) - خلاصه کامل پروژه

---

**آخرین بروزرسانی**: ژانویه 2026
