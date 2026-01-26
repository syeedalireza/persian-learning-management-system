import { DataSource } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User } from './users/entities/user.entity';
import { StudentProfile } from './users/entities/student-profile.entity';
import { TeacherProfile } from './users/entities/teacher-profile.entity';
import { Role } from './common/enums/role.enum';
import { AcademicYear } from './school/entities/academic-year.entity';
import { GradeLevel } from './school/entities/grade-level.entity';
import { Classroom } from './school/entities/classroom.entity';
import { ClassEnrollment } from './school/entities/class-enrollment.entity';
import { Subject } from './courses/entities/subject.entity';
import { Lesson, LessonType } from './courses/entities/lesson.entity';

// لیست نام‌های فارسی
const persianFirstNames = {
  male: [
    'علی', 'رضا', 'محمد', 'حسین', 'مهدی', 'امیر', 'سعید', 'حمید', 'مجید', 'کیان',
    'آرمین', 'آرش', 'پویا', 'سینا', 'سامان', 'امین', 'بهزاد', 'فرهاد', 'کامران', 'داریوش',
    'پوریا', 'سهیل', 'شایان', 'شاهین', 'مانی', 'نیما', 'هادی', 'یاسین', 'ایمان', 'محسن',
    'میلاد', 'احسان', 'فرشاد', 'بردیا', 'سروش', 'آریا', 'پارسا', 'روزبه', 'سیاوش', 'کاوه',
    'فرزاد', 'مسعود', 'جواد', 'ناصر', 'اکبر', 'اصغر', 'رحمان', 'رحیم', 'کریم', 'عباس'
  ],
  female: [
    'فاطمه', 'زهرا', 'مریم', 'سارا', 'نرگس', 'ندا', 'نیلوفر', 'مهسا', 'مبینا', 'نگار',
    'پریسا', 'پریناز', 'شیدا', 'شبنم', 'ساناز', 'سمیرا', 'سمیه', 'زینب', 'نسیم', 'نسرین',
    'الهه', 'مهناز', 'منیژه', 'ملیکا', 'مائده', 'هانیه', 'هدی', 'هستی', 'یاسمن', 'رویا',
    'ریحانه', 'رعنا', 'راحله', 'طاهره', 'سکینه', 'مرضیه', 'معصومه', 'نازنین', 'نیکی', 'آناهیتا',
    'آرزو', 'آتنا', 'بهاره', 'پروانه', 'تینا', 'ترانه', 'ثمین', 'جمیله', 'خدیجه', 'دریا'
  ]
};

const persianLastNames = [
  'احمدی', 'محمدی', 'رضایی', 'حسینی', 'علوی', 'کریمی', 'جعفری', 'موسوی', 'هاشمی', 'رحمانی',
  'صادقی', 'طاهری', 'نجفی', 'باقری', 'مرادی', 'اسدی', 'ملکی', 'شریفی', 'رستمی', 'غلامی',
  'زارعی', 'حیدری', 'فتحی', 'امینی', 'صالحی', 'قاسمی', 'سلیمانی', 'عبدی', 'نوری', 'یوسفی',
  'کاظمی', 'خسروی', 'امیری', 'حسنی', 'سعیدی', 'اکبری', 'تقی‌زاده', 'میرزایی', 'خلیلی', 'اصغری',
  'جلالی', 'فروتن', 'کمالی', 'نصیری', 'بهرامی', 'فرهادی', 'پورعلی', 'سلطانی', 'اکرمی', 'داوری'
];

const fatherNames = [
  'احمد', 'محمد', 'علی', 'رضا', 'حسین', 'حسن', 'مهدی', 'جواد', 'ابراهیم', 'اسماعیل',
  'یوسف', 'موسی', 'عیسی', 'داود', 'سلیمان', 'یعقوب', 'اسحاق', 'نوح', 'آدم', 'ابوالفضل'
];

// نام‌های والدین (نسل قدیمی‌تر)
const parentFirstNames = {
  male: [
    'محمد', 'علی', 'حسین', 'رضا', 'احمد', 'حسن', 'مهدی', 'عباس', 'جواد', 'ابراهیم',
    'اسماعیل', 'ناصر', 'اکبر', 'اصغر', 'مرتضی', 'مجتبی', 'محمود', 'مصطفی', 'منصور', 'کریم',
    'رحیم', 'رحمان', 'صادق', 'طاهر', 'ظاهر', 'غلام', 'فرهاد', 'قاسم', 'کاظم', 'مسعود',
    'نادر', 'یوسف', 'داود', 'سلیمان', 'موسی', 'عیسی', 'هادی', 'باقر', 'تقی', 'نقی'
  ],
  female: [
    'فاطمه', 'زهرا', 'مریم', 'زینب', 'خدیجه', 'سکینه', 'طاهره', 'معصومه', 'مرضیه', 'راحله',
    'فهیمه', 'کبری', 'صغری', 'عصمت', 'عفت', 'عزت', 'فریده', 'فریبا', 'فرشته', 'قدسی',
    'گلناز', 'لیلا', 'منیژه', 'مهری', 'مهناز', 'ناهید', 'نرگس', 'نسرین', 'پروین', 'پری',
    'شهلا', 'شکوه', 'صدیقه', 'ثریا', 'جمیله', 'حمیده', 'رقیه', 'سمیه', 'کوثر', 'مهین'
  ]
};

const majors = [
  'ریاضی فیزیک',
  'علوم تجربی',
  'علوم انسانی',
  'ادبیات و علوم انسانی',
  'هنر'
];

const teacherDegrees = [
  'کارشناسی',
  'کارشناسی ارشد',
  'دکتری'
];

const teacherSpecializations = [
  'ریاضیات',
  'فیزیک',
  'شیمی',
  'زیست‌شناسی',
  'زبان و ادبیات فارسی',
  'زبان انگلیسی',
  'عربی',
  'دین و زندگی',
  'تاریخ',
  'جغرافیا',
  'فلسفه',
  'علوم اجتماعی',
  'تربیت بدنی',
  'هنر',
  'کامپیوتر'
];

// پایه‌های تحصیلی
const gradeLevels = [
  { title: 'هفتم', description: 'پایه هفتم دوره اول متوسطه' },
  { title: 'هشتم', description: 'پایه هشتم دوره اول متوسطه' },
  { title: 'نهم', description: 'پایه نهم دوره اول متوسطه' },
  { title: 'دهم', description: 'پایه دهم دوره دوم متوسطه' },
  { title: 'یازدهم', description: 'پایه یازدهم دوره دوم متوسطه' },
  { title: 'دوازدهم', description: 'پایه دوازدهم دوره دوم متوسطه' }
];

// نام کلاس‌ها (الف، ب، ج، ...)
const classNames = ['الف', 'ب', 'ج', 'د'];

// دروس
const subjects = [
  { title: 'ریاضی', code: 'MATH', unitCount: 4 },
  { title: 'فیزیک', code: 'PHYS', unitCount: 3 },
  { title: 'شیمی', code: 'CHEM', unitCount: 3 },
  { title: 'زیست‌شناسی', code: 'BIOL', unitCount: 3 },
  { title: 'زبان و ادبیات فارسی', code: 'PERS', unitCount: 4 },
  { title: 'زبان انگلیسی', code: 'ENGL', unitCount: 3 },
  { title: 'عربی', code: 'ARAB', unitCount: 2 },
  { title: 'دین و زندگی', code: 'RELI', unitCount: 2 },
  { title: 'تاریخ', code: 'HIST', unitCount: 2 },
  { title: 'جغرافیا', code: 'GEOG', unitCount: 2 },
  { title: 'علوم اجتماعی', code: 'SOCS', unitCount: 2 },
  { title: 'تفکر و سبک زندگی', code: 'LIFE', unitCount: 1 },
  { title: 'تربیت بدنی', code: 'SPRT', unitCount: 1 },
  { title: 'هنر', code: 'ARTS', unitCount: 1 },
  { title: 'کار و فناوری', code: 'TECH', unitCount: 2 }
];

// تابع تولید کد ملی تصادفی (فرمت ساده - برای تست)
function generateNationalCode(): string {
  return String(Math.floor(Math.random() * 9000000000) + 1000000000);
}

// تابع تولید شماره تلفن تصادفی
function generatePhone(): string {
  const prefixes = ['0912', '0913', '0914', '0915', '0916', '0917', '0918', '0919', '0921', '0922'];
  const prefix = prefixes[Math.floor(Math.random() * prefixes.length)];
  const number = String(Math.floor(Math.random() * 10000000)).padStart(7, '0');
  return prefix + number;
}

// تابع انتخاب تصادفی از آرایه
function randomChoice<T>(array: T[]): T {
  return array[Math.floor(Math.random() * array.length)];
}

// تابع انتخاب جنسیت تصادفی
function randomGender(): 'male' | 'female' {
  return Math.random() > 0.5 ? 'male' : 'female';
}

async function seed() {
  // اتصال به دیتابیس
  const dataSource = new DataSource({
    type: 'mysql',
    host: process.env.DATABASE_HOST || 'localhost',
    port: parseInt(process.env.DATABASE_PORT || '3306'),
    username: process.env.DATABASE_USERNAME || 'root',
    password: process.env.DATABASE_PASSWORD || 'root',
    database: process.env.DATABASE_NAME || 'lms',
    entities: [__dirname + '/**/*.entity{.ts,.js}'],
    synchronize: false,
  });

  await dataSource.initialize();
  console.log('✅ اتصال به دیتابیس برقرار شد');

  const userRepository = dataSource.getRepository(User);
  const studentRepository = dataSource.getRepository(StudentProfile);
  const teacherRepository = dataSource.getRepository(TeacherProfile);
  const academicYearRepository = dataSource.getRepository(AcademicYear);
  const gradeLevelRepository = dataSource.getRepository(GradeLevel);
  const classroomRepository = dataSource.getRepository(Classroom);
  const classEnrollmentRepository = dataSource.getRepository(ClassEnrollment);
  const subjectRepository = dataSource.getRepository(Subject);
  const lessonRepository = dataSource.getRepository(Lesson);

  // رمز عبور پیش‌فرض برای همه کاربران
  const defaultPassword = await bcrypt.hash('123456', 10);

  try {
    // ایجاد 30 معلم
    console.log('🎓 در حال ایجاد معلمان...');
    const teachers: User[] = [];
    
    for (let i = 1; i <= 30; i++) {
      const gender = randomGender();
      const firstName = randomChoice(persianFirstNames[gender]);
      const lastName = randomChoice(persianLastNames);
      const nationalCode = generateNationalCode();
      const personnelCode = `T${String(i).padStart(4, '0')}`;

      const teacher = userRepository.create({
        nationalCode,
        email: `teacher${i}@school.edu`,
        passwordHash: defaultPassword,
        firstName,
        lastName,
        phone: generatePhone(),
        address: `تهران، منطقه ${Math.floor(Math.random() * 22) + 1}`,
        roles: [Role.TEACHER],
        isActive: true,
      });

      const savedTeacher = await userRepository.save(teacher);

      const teacherProfile = teacherRepository.create({
        userId: savedTeacher.id,
        firstName,
        lastName,
        personnelCode,
        degree: randomChoice(teacherDegrees),
        specialization: randomChoice(teacherSpecializations),
        user: savedTeacher,
      });

      await teacherRepository.save(teacherProfile);
      teachers.push(savedTeacher);
      
      if (i % 10 === 0) {
        console.log(`   ✓ ${i} معلم ایجاد شد`);
      }
    }
    console.log(`✅ ${teachers.length} معلم با موفقیت ایجاد شدند`);

    // ایجاد 300 دانش‌آموز
    console.log('👨‍🎓 در حال ایجاد دانش‌آموزان...');
    const students: User[] = [];
    
    for (let i = 1; i <= 300; i++) {
      const gender = randomGender();
      const firstName = randomChoice(persianFirstNames[gender]);
      const lastName = randomChoice(persianLastNames);
      const fatherName = randomChoice(fatherNames);
      const nationalCode = generateNationalCode();
      const studentCode = `S${String(i).padStart(5, '0')}`;

      const student = userRepository.create({
        nationalCode,
        email: `student${i}@school.edu`,
        passwordHash: defaultPassword,
        firstName,
        lastName,
        phone: generatePhone(),
        address: `تهران، منطقه ${Math.floor(Math.random() * 22) + 1}، خیابان ${['ولیعصر', 'آزادی', 'انقلاب', 'شریعتی', 'رسالت'][Math.floor(Math.random() * 5)]}`,
        roles: [Role.STUDENT],
        isActive: true,
      });

      const savedStudent = await userRepository.save(student);

      const studentProfile = studentRepository.create({
        userId: savedStudent.id,
        firstName,
        lastName,
        fatherName,
        major: randomChoice(majors),
        studentCode,
        parentPhone: generatePhone(),
        user: savedStudent,
      });

      await studentRepository.save(studentProfile);
      students.push(savedStudent);
      
      if (i % 50 === 0) {
        console.log(`   ✓ ${i} دانش‌آموز ایجاد شد`);
      }
    }
    console.log(`✅ ${students.length} دانش‌آموز با موفقیت ایجاد شدند`);

    // ایجاد والدین و ارتباط با دانش‌آموزان
    console.log('👨‍👩‍👧‍👦 در حال ایجاد والدین و خانواده‌ها...');
    const parents: User[] = [];
    let parentCounter = 1;
    let studentIndex = 0;
    let totalFamilies = 0;

    while (studentIndex < students.length) {
      // تعداد فرزندان در این خانواده (1 تا 3)
      const siblingCount = Math.floor(Math.random() * 3) + 1;
      const actualSiblingCount = Math.min(siblingCount, students.length - studentIndex);
      
      // انتخاب نام خانوادگی برای این خانواده
      const familyLastName = randomChoice(persianLastNames);
      
      // ایجاد پدر
      const fatherFirstName = randomChoice(parentFirstNames.male);
      const fatherNationalCode = generateNationalCode();
      
      const father = userRepository.create({
        nationalCode: fatherNationalCode,
        email: `parent${parentCounter}@school.edu`,
        passwordHash: defaultPassword,
        firstName: fatherFirstName,
        lastName: familyLastName,
        phone: generatePhone(),
        address: students[studentIndex].address, // آدرس مشترک با فرزندان
        roles: [Role.PARENT],
        isActive: true,
      });

      const savedFather = await userRepository.save(father);
      parents.push(savedFather);
      parentCounter++;

      // ایجاد مادر (90% خانواده‌ها دو والد دارند)
      let savedMother: User | null = null;
      if (Math.random() > 0.1) {
        const motherFirstName = randomChoice(parentFirstNames.female);
        const motherNationalCode = generateNationalCode();
        
        const mother = userRepository.create({
          nationalCode: motherNationalCode,
          email: `parent${parentCounter}@school.edu`,
          passwordHash: defaultPassword,
          firstName: motherFirstName,
          lastName: familyLastName,
          phone: generatePhone(),
          address: students[studentIndex].address,
          roles: [Role.PARENT],
          isActive: true,
        });

        savedMother = await userRepository.save(mother);
        parents.push(savedMother);
        parentCounter++;
      }

      // ارتباط والدین با فرزندان
      const siblings: User[] = [];
      for (let i = 0; i < actualSiblingCount && studentIndex < students.length; i++) {
        const student = students[studentIndex];
        siblings.push(student);
        
        // به‌روزرسانی نام خانوادگی دانش‌آموز
        student.lastName = familyLastName;
        
        // اتصال پدر به فرزند
        if (!student.parents) {
          student.parents = [];
        }
        student.parents.push(savedFather);
        
        // اتصال مادر به فرزند (اگر وجود دارد)
        if (savedMother) {
          student.parents.push(savedMother);
        }
        
        await userRepository.save(student);
        
        // به‌روزرسانی پروفایل دانش‌آموز
        const studentProfile = await studentRepository.findOne({
          where: { userId: student.id }
        });
        if (studentProfile) {
          studentProfile.lastName = familyLastName;
          studentProfile.fatherName = fatherFirstName;
          await studentRepository.save(studentProfile);
        }
        
        studentIndex++;
      }

      totalFamilies++;
      
      if (totalFamilies % 50 === 0) {
        console.log(`   ✓ ${totalFamilies} خانواده ایجاد شد (${parentCounter - 1} والد)`);
      }
    }
    
    console.log(`✅ ${totalFamilies} خانواده با موفقیت ایجاد شدند`);
    console.log(`✅ ${parents.length} والد با موفقیت ایجاد و به فرزندان متصل شدند`);

    // ایجاد سال‌های تحصیلی (گذشته، جاری، آینده)
    console.log('📅 در حال ایجاد سال‌های تحصیلی...');
    const currentYear = new Date().getFullYear();
    const academicYears: AcademicYear[] = [];
    
    // ایجاد 3 سال گذشته، 1 سال جاری، 1 سال آینده
    const yearsToCreate = [
      { year: currentYear - 3, isCurrent: false, label: 'گذشته' },
      { year: currentYear - 2, isCurrent: false, label: 'گذشته' },
      { year: currentYear - 1, isCurrent: false, label: 'گذشته' },
      { year: currentYear, isCurrent: true, label: 'جاری' },
      { year: currentYear + 1, isCurrent: false, label: 'آینده' },
    ];

    for (const yearData of yearsToCreate) {
      const year = yearData.year;
      const nextYear = year + 1;
      
      const academicYear = academicYearRepository.create({
        title: `${year}-${nextYear}`,
        isCurrent: yearData.isCurrent,
        startDate: new Date(`${year}-09-23`), // اول مهر
        endDate: new Date(`${nextYear}-06-22`), // آخر خرداد
      });
      
      const savedYear = await academicYearRepository.save(academicYear);
      academicYears.push(savedYear);
      console.log(`   ✓ سال تحصیلی ${savedYear.title} ایجاد شد (${yearData.label})`);
    }
    
    console.log(`✅ ${academicYears.length} سال تحصیلی ایجاد شدند`);
    
    // سال جاری را برای استفاده در کلاس‌ها انتخاب می‌کنیم
    const savedAcademicYear = academicYears.find(y => y.isCurrent)!;

    // ایجاد پایه‌های تحصیلی
    console.log('🎓 در حال ایجاد پایه‌های تحصیلی...');
    const savedGradeLevels: GradeLevel[] = [];
    
    for (const gradeData of gradeLevels) {
      const grade = gradeLevelRepository.create(gradeData);
      const savedGrade = await gradeLevelRepository.save(grade);
      savedGradeLevels.push(savedGrade);
    }
    console.log(`✅ ${savedGradeLevels.length} پایه تحصیلی ایجاد شدند`);

    // ایجاد کلاس‌ها
    console.log('🏫 در حال ایجاد کلاس‌ها...');
    const classrooms: Classroom[] = [];
    
    for (const gradeLevel of savedGradeLevels) {
      for (const className of classNames) {
        const classroom = classroomRepository.create({
          title: `${gradeLevel.title}-${className}`,
          gradeLevel: gradeLevel,
          academicYear: savedAcademicYear,
        });
        const savedClassroom = await classroomRepository.save(classroom);
        classrooms.push(savedClassroom);
      }
    }
    console.log(`✅ ${classrooms.length} کلاس ایجاد شد (${savedGradeLevels.length} پایه × ${classNames.length} کلاس)`);

    // اختصاص دانش‌آموزان به کلاس‌ها
    console.log('📝 در حال اختصاص دانش‌آموزان به کلاس‌ها...');
    const studentsPerClass = Math.floor(students.length / classrooms.length);
    let classStudentIndex = 0;
    let enrollmentCount = 0;

    for (const classroom of classrooms) {
      // تعداد دانش‌آموزان در هر کلاس (20-25 نفر)
      const classSize = Math.min(
        studentsPerClass + Math.floor(Math.random() * 5),
        students.length - classStudentIndex
      );

      for (let i = 0; i < classSize && classStudentIndex < students.length; i++) {
        const student = students[classStudentIndex];
        
        // ثبت در جدول class_enrollments
        const enrollment = classEnrollmentRepository.create({
          classroom: classroom,
          classroomId: classroom.id,
          student: student,
          studentId: student.id,
        });
        await classEnrollmentRepository.save(enrollment);
        
        classStudentIndex++;
        enrollmentCount++;
      }
    }
    console.log(`✅ ${enrollmentCount} دانش‌آموز به کلاس‌ها اختصاص یافتند`);

    // ایجاد دروس (Subjects)
    console.log('📚 در حال ایجاد دروس پایه...');
    const savedSubjects: Subject[] = [];
    
    // ایجاد دروس برای هر پایه تحصیلی
    for (const gradeLevel of savedGradeLevels) {
      for (const subjectData of subjects) {
        const subject = subjectRepository.create({
          ...subjectData,
          code: `${subjectData.code}-${gradeLevel.id}`, // کد یکتا برای هر ترکیب درس و پایه
          gradeLevel: gradeLevel,
          gradeLevelId: gradeLevel.id,
        });
        const savedSubject = await subjectRepository.save(subject);
        savedSubjects.push(savedSubject);
      }
    }
    console.log(`✅ ${savedSubjects.length} درس پایه ایجاد شد (${subjects.length} درس × ${savedGradeLevels.length} پایه)`);

    // ایجاد Lessons (جلسات درسی)
    console.log('🎯 در حال ایجاد جلسات درسی...');
    const lessonsData: Lesson[] = [];
    const lessonTopics = [
      'مقدمه و آشنایی',
      'مفاهیم پایه',
      'تمرین و تکرار',
      'حل مسئله',
      'آزمون و ارزیابی',
      'مرور و جمع‌بندی',
      'پروژه عملی',
      'کار گروهی',
      'تحقیق و پژوهش',
      'ارائه و نمایش'
    ];

    // ایجاد 5-10 Lesson برای هر ترکیب کلاس
    for (const classroom of classrooms) {
      // انتخاب 3-5 معلم تصادفی برای هر کلاس
      const classTeachersCount = Math.floor(Math.random() * 3) + 3;
      const shuffledTeachers = [...teachers].sort(() => Math.random() - 0.5);
      const classTeachers = shuffledTeachers.slice(0, classTeachersCount);

      for (const teacher of classTeachers) {
        // ایجاد 2-4 درس برای هر معلم در هر کلاس
        const lessonCount = Math.floor(Math.random() * 3) + 2;
        
        for (let i = 0; i < lessonCount; i++) {
          const lessonType = Math.random() > 0.7 ? LessonType.QUIZ : 
                            Math.random() > 0.5 ? LessonType.ARTICLE : LessonType.VIDEO;
          
          const topic = randomChoice(lessonTopics);
          const subjectTitle = teacher.teacherProfile?.specialization || randomChoice(subjects).title;
          
          const lesson = lessonRepository.create({
            title: `${subjectTitle} - ${topic}`,
            description: `جلسه ${subjectTitle} با موضوع ${topic} برای کلاس ${classroom.title}`,
            type: lessonType,
            gradeLevel: classroom.gradeLevel,
            teacher: teacher,
            classroom: classroom,
            durationMinutes: Math.floor(Math.random() * 60) + 30, // 30-90 دقیقه
            isFreePreview: Math.random() > 0.8, // 20% رایگان
            order: i + 1,
          });

          lessonsData.push(lesson);
        }
      }
    }

    // ذخیره همه Lessons
    let lessonsSaved = 0;
    for (const lesson of lessonsData) {
      await lessonRepository.save(lesson);
      lessonsSaved++;
      if (lessonsSaved % 50 === 0) {
        console.log(`   ✓ ${lessonsSaved} جلسه درسی ایجاد شد`);
      }
    }
    console.log(`✅ ${lessonsSaved} جلسه درسی ایجاد شد`);

    console.log('\n📊 خلاصه:');
    console.log(`   👨‍🏫 تعداد معلمان: ${teachers.length}`);
    console.log(`   👨‍🎓 تعداد دانش‌آموزان: ${students.length}`);
    console.log(`   👨‍👩‍👧 تعداد والدین: ${parents.length}`);
    console.log(`   👨‍👩‍👧‍👦 تعداد خانواده‌ها: ${totalFamilies}`);
    console.log(`   📅 تعداد سال‌های تحصیلی: ${academicYears.length} (جاری: ${savedAcademicYear.title})`);
    console.log(`   🎓 تعداد پایه‌ها: ${savedGradeLevels.length}`);
    console.log(`   🏫 تعداد کلاس‌ها: ${classrooms.length}`);
    console.log(`   📚 تعداد دروس پایه: ${savedSubjects.length}`);
    console.log(`   🎯 تعداد جلسات درسی: ${lessonsSaved}`);
    console.log(`   📝 تعداد ثبت‌نام‌های کلاسی: ${enrollmentCount}`);
    console.log(`   🔐 رمز عبور پیش‌فرض همه کاربران: 123456`);
    console.log(`   📧 ایمیل معلمان: teacher1@school.edu تا teacher30@school.edu`);
    console.log(`   📧 ایمیل دانش‌آموزان: student1@school.edu تا student300@school.edu`);
    console.log(`   📧 ایمیل والدین: parent1@school.edu تا parent${parentCounter - 1}@school.edu`);

  } catch (error) {
    console.error('❌ خطا در ایجاد داده‌ها:', error);
    throw error;
  } finally {
    await dataSource.destroy();
    console.log('\n✅ اتصال به دیتابیس بسته شد');
  }
}

// اجرای seed
seed()
  .then(() => {
    console.log('✅ عملیات Seed با موفقیت انجام شد');
    process.exit(0);
  })
  .catch((error) => {
    console.error('❌ خطا در عملیات Seed:', error);
    process.exit(1);
  });
