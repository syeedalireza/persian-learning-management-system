# Contributing to LMS Project

> راهنمای مشارکت در پروژه سیستم مدیریت آموزشی

از اینکه به بهبود این پروژه علاقه‌مند هستید سپاسگزاریم! این سند راهنمایی‌های لازم برای مشارکت در پروژه را ارائه می‌دهد.

---

## 📋 فهرست مطالب

- [Code of Conduct](#code-of-conduct)
- [شروع کار](#شروع-کار)
- [فرآیند توسعه](#فرآیند-توسعه)
- [استانداردهای کدنویسی](#استانداردهای-کدنویسی)
- [Commit Guidelines](#commit-guidelines)
- [Pull Request Process](#pull-request-process)
- [Testing Guidelines](#testing-guidelines)
- [Documentation](#documentation)

---

## 📜 Code of Conduct

لطفا [Code of Conduct](CODE_OF_CONDUCT.md) را مطالعه کنید. انتظار داریم همه مشارکت‌کنندگان این قوانین را رعایت کنند.

---

## 🚀 شروع کار

### پیش‌نیازها

قبل از شروع، مطمئن شوید که موارد زیر را نصب کرده‌اید:

- **Node.js** >= 18.x
- **npm** >= 9.x
- **Docker Desktop** (for Windows/Mac) or **Docker Engine** (for Linux)
- **Git**

### راه‌اندازی محیط توسعه

1. **Fork کردن Repository:**
   ```bash
   # در GitHub روی دکمه Fork کلیک کنید
   ```

2. **Clone کردن Repository:**
   ```bash
   git clone https://github.com/YOUR_USERNAME/lms.git
   cd lms
   ```

3. **اضافه کردن upstream remote:**
   ```bash
   git remote add upstream https://github.com/ORIGINAL_OWNER/lms.git
   ```

4. **راه‌اندازی با Docker:**
   ```bash
   # کپی کردن environment variables
   cp env.example .env
   
   # ویرایش .env و قرار دادن مقادیر مناسب
   # سپس اجرای Docker Compose
   docker-compose up --build
   ```

5. **دسترسی به سرویس‌ها:**
   - Frontend: http://localhost
   - Backend API: http://localhost/api
   - Swagger Docs: http://localhost/api/docs
   - MinIO Console: http://localhost:9001

---

## 🔄 فرآیند توسعه

### 1. ایجاد Branch جدید

```bash
# همیشه از main به‌روز شده شروع کنید
git checkout main
git pull upstream main

# ایجاد branch جدید
git checkout -b feat/your-feature-name
```

### Branch Naming Convention

```
feat/       - ویژگی جدید
fix/        - رفع باگ
docs/       - تغییرات مستندات
refactor/   - بازنویسی کد
test/       - اضافه کردن تست
chore/      - تغییرات config/dependencies
perf/       - بهبود عملکرد
style/      - فرمت کد
```

**مثال‌ها:**
- `feat/add-student-attendance`
- `fix/login-validation-error`
- `docs/update-api-documentation`
- `refactor/user-service-optimization`

### 2. توسعه

1. **نوشتن کد:**
   - کد تمیز و خوانا بنویسید
   - از اصول SOLID پیروی کنید
   - Comment‌های مفید اضافه کنید (فقط جایی که کد self-explanatory نیست)

2. **Testing:**
   ```bash
   # Backend tests
   cd backend
   npm test
   
   # Frontend tests (آینده)
   cd frontend
   npm test
   ```

3. **Linting:**
   ```bash
   # Backend
   cd backend
   npm run lint
   
   # Frontend
   cd frontend
   npm run lint
   ```

### 3. Commit کردن تغییرات

```bash
git add .
git commit -m "feat(auth): implement refresh token mechanism"
```

**نکته:** از [Commit Guidelines](#commit-guidelines) پیروی کنید.

### 4. Push کردن

```bash
git push origin feat/your-feature-name
```

### 5. ایجاد Pull Request

1. به repository خود در GitHub بروید
2. روی "Compare & pull request" کلیک کنید
3. Template را پر کنید
4. منتظر بررسی بمانید

---

## 📝 استانداردهای کدنویسی

### Backend (NestJS/TypeScript)

#### 1. File Naming

```
- Controllers: *.controller.ts
- Services: *.service.ts
- Entities: *.entity.ts
- DTOs: *.dto.ts
- Guards: *.guard.ts
- Tests: *.spec.ts (unit), *.e2e-spec.ts (e2e)
```

#### 2. Class Naming

```typescript
// PascalCase for classes
export class UsersController { }
export class UsersService { }
export class CreateUserDto { }
```

#### 3. Function Naming

```typescript
// camelCase for functions
async findAll(): Promise<User[]> { }
async findOne(id: string): Promise<User> { }
async create(createUserDto: CreateUserDto): Promise<User> { }
```

#### 4. Variable Naming

```typescript
// camelCase for variables
const userName = 'John';
let isActive = true;

// UPPER_SNAKE_CASE for constants
const MAX_RETRY_COUNT = 3;
const API_BASE_URL = 'http://localhost:3000';
```

#### 5. TypeScript Best Practices

```typescript
// ✅ خوب - با type annotation
async findUser(id: string): Promise<User | null> {
  return this.usersRepository.findOne({ where: { id } });
}

// ❌ بد - بدون type
async findUser(id) {
  return this.usersRepository.findOne({ where: { id } });
}

// ✅ خوب - استفاده از interface
interface CreateUserParams {
  email: string;
  password: string;
  role: Role;
}

// ✅ خوب - استفاده از enum
enum Role {
  ADMIN = 'admin',
  TEACHER = 'teacher',
  STUDENT = 'student',
}
```

#### 6. Error Handling

```typescript
// ✅ خوب
try {
  const user = await this.usersService.findOne(id);
  if (!user) {
    throw new NotFoundException(`User with ID ${id} not found`);
  }
  return user;
} catch (error) {
  if (error instanceof NotFoundException) {
    throw error;
  }
  throw new InternalServerErrorException('Failed to fetch user');
}

// ❌ بد - عدم مدیریت خطا
const user = await this.usersService.findOne(id);
return user;
```

#### 7. Validation با DTOs

```typescript
// ✅ خوب - استفاده کامل از validators
export class CreateUserDto {
  @ApiProperty({ example: 'user@example.com' })
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @ApiProperty({ example: '123456' })
  @IsString()
  @MinLength(6)
  @IsNotEmpty()
  password: string;

  @ApiProperty({ enum: Role })
  @IsEnum(Role)
  role: Role;
}
```

### Frontend (Next.js/React/TypeScript)

#### 1. Component Naming

```typescript
// PascalCase for components
export default function LoginPage() { }
export function TeacherModal() { }
```

#### 2. Props Interface

```typescript
// ✅ خوب - با interface
interface TeacherModalProps {
  isOpen: boolean;
  onClose: () => void;
  teacher: Teacher | null;
  mode: 'view' | 'edit' | 'create';
}

export function TeacherModal({ isOpen, onClose, teacher, mode }: TeacherModalProps) {
  // ...
}
```

#### 3. Hooks

```typescript
// camelCase با prefix "use"
function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  // ...
  return { user, setUser };
}
```

#### 4. Event Handlers

```typescript
// Prefix با "handle"
const handleSubmit = (e: React.FormEvent) => {
  e.preventDefault();
  // ...
};

const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
  // ...
};
```

#### 5. Async Operations

```typescript
// ✅ خوب - با error handling
const handleLogin = async (credentials: LoginCredentials) => {
  try {
    setLoading(true);
    const response = await api.post('/auth/login', credentials);
    setUser(response.data.user);
    router.push('/dashboard');
  } catch (error) {
    setError('Login failed. Please check your credentials.');
    console.error(error);
  } finally {
    setLoading(false);
  }
};
```

---

## 📦 Commit Guidelines

### Commit Message Format

```
<type>(<scope>): <subject>

<body>

<footer>
```

### Type

- **feat**: ویژگی جدید
- **fix**: رفع باگ
- **docs**: تغییرات مستندات
- **style**: فرمت کد (بدون تغییر منطق)
- **refactor**: بازنویسی کد
- **perf**: بهبود عملکرد
- **test**: اضافه کردن تست
- **chore**: تغییرات build/config

### Scope

بخشی از کد که تغییر کرده:

- `auth` - Authentication/Authorization
- `users` - User management
- `courses` - Courses
- `teachers` - Teachers
- `students` - Students
- `api` - API changes
- `ui` - UI components
- `docs` - Documentation

### Subject

- از حال ساده استفاده کنید ("add" نه "added")
- حداکثر 50 کاراکتر
- بدون نقطه در انتها

### Body (اختیاری)

- توضیح کامل تغییرات
- چرایی تغییر (نه چگونگی)
- هر خط حداکثر 72 کاراکتر

### Footer (اختیاری)

- Breaking changes
- Issue references

### مثال‌ها

#### مثال ساده:
```
feat(auth): add refresh token support
```

#### مثال کامل:
```
feat(auth): implement refresh token mechanism

- Add refresh token endpoint to auth controller
- Store refresh tokens in Redis with 7-day TTL
- Implement token blacklist for logout functionality
- Update login response to include both tokens

This improves security by allowing short-lived access tokens
while maintaining user sessions.

Closes #123
Refs #124
```

#### مثال‌های دیگر:
```
fix(users): correct email validation regex

docs(readme): update installation instructions

refactor(courses): simplify query logic in findAll method

test(auth): add unit tests for jwt strategy

chore(deps): upgrade nestjs to v11.0.1
```

---

## 🔀 Pull Request Process

### قبل از ایجاد PR

- [ ] همه tests موفق هستند
- [ ] کد lint شده است (بدون خطا)
- [ ] مستندات به‌روز شده‌اند
- [ ] Commits پیروی از guidelines می‌کنند
- [ ] Branch از main به‌روز است

### PR Template

```markdown
## توضیحات
<!-- توضیح کاملی از تغییرات -->

## نوع تغییر
- [ ] Bug fix (تغییری که یک مشکل را حل می‌کند)
- [ ] New feature (تغییری که قابلیت جدید اضافه می‌کند)
- [ ] Breaking change (تغییری که سازگاری را می‌شکند)
- [ ] Documentation update

## تست شده در
- [ ] Chrome
- [ ] Firefox
- [ ] Safari
- [ ] Mobile

## Checklist
- [ ] کد از استانداردهای پروژه پیروی می‌کند
- [ ] Self-review انجام شده
- [ ] کد comment شده (جایی که لازم است)
- [ ] مستندات به‌روز شده
- [ ] تست‌های جدید اضافه شده‌اند
- [ ] همه tests موفق هستند
- [ ] Swagger docs به‌روز شده (برای backend)

## Screenshots (اگر مربوط به UI است)
<!-- اسکرین‌شات‌های قبل و بعد -->

## مسائل مرتبط
Closes #(issue number)
```

### بررسی PR

PR شما توسط maintainers بررسی می‌شود. ممکن است:

1. **تایید شود:** PR merge می‌شود
2. **نیاز به تغییر:** تغییرات درخواستی را اعمال کنید
3. **رد شود:** دلایل توضیح داده می‌شود

### بعد از Merge

```bash
# به‌روز کردن main branch
git checkout main
git pull upstream main

# حذف branch محلی
git branch -d feat/your-feature-name

# حذف branch remote
git push origin --delete feat/your-feature-name
```

---

## 🧪 Testing Guidelines

### Backend Testing

#### Unit Tests

```typescript
// users.service.spec.ts
describe('UsersService', () => {
  let service: UsersService;
  let repository: Repository<User>;

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      providers: [
        UsersService,
        {
          provide: getRepositoryToken(User),
          useValue: {
            find: jest.fn(),
            findOne: jest.fn(),
            create: jest.fn(),
            save: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<UsersService>(UsersService);
    repository = module.get<Repository<User>>(getRepositoryToken(User));
  });

  describe('findAll', () => {
    it('should return an array of users', async () => {
      const result = [{ id: '1', email: 'test@test.com' }];
      jest.spyOn(repository, 'find').mockResolvedValue(result as any);

      expect(await service.findAll()).toBe(result);
    });
  });
});
```

#### E2E Tests

```typescript
// auth.e2e-spec.ts
describe('Auth (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleFixture = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  it('/auth/login (POST)', () => {
    return request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: 'test@test.com', password: '123456' })
      .expect(200)
      .expect((res) => {
        expect(res.body).toHaveProperty('accessToken');
      });
  });
});
```

### Test Coverage

- Unit tests: حداقل 80%
- E2E tests: حداقل یک test برای هر endpoint اصلی

---

## 📚 Documentation

### JSDoc Comments

```typescript
/**
 * Creates a new user in the system.
 * 
 * @param createUserDto - User data for creation
 * @returns The created user object
 * @throws {ConflictException} If email already exists
 * @throws {BadRequestException} If validation fails
 * 
 * @example
 * const user = await usersService.create({
 *   email: 'user@example.com',
 *   password: '123456',
 *   role: Role.STUDENT
 * });
 */
async create(createUserDto: CreateUserDto): Promise<User> {
  // Implementation
}
```

### Swagger Documentation

```typescript
@ApiTags('Users')
@Controller('users')
export class UsersController {
  
  @Post()
  @ApiOperation({ summary: 'Create a new user' })
  @ApiResponse({ 
    status: 201, 
    description: 'User successfully created',
    type: User 
  })
  @ApiResponse({ 
    status: 400, 
    description: 'Invalid input' 
  })
  @ApiResponse({ 
    status: 409, 
    description: 'Email already exists' 
  })
  async create(@Body() createUserDto: CreateUserDto) {
    return this.usersService.create(createUserDto);
  }
}
```

---

## ❓ سوالات متداول

### چگونه محیط توسعه را ریست کنم؟

```bash
docker-compose down -v
docker-compose up --build
```

### چگونه database را reset کنم؟

```bash
docker-compose down mysql
docker volume rm lms_mysql_data
docker-compose up mysql
```

### چگونه seed data اجرا کنم؟

```bash
docker-compose exec backend npm run seed
```

---

## 📞 کمک و پشتیبانی

اگر سوال یا مشکلی دارید:

1. ابتدا [Documentation](README.md) را مطالعه کنید
2. [Issues](https://github.com/YOUR_USERNAME/lms/issues) موجود را بررسی کنید
3. Issue جدید ایجاد کنید
4. با maintainers تماس بگیرید: alireza@aryait.net

---

## 🙏 تشکر

از مشارکت شما متشکریم! هر contribution، کوچک یا بزرگ، ارزشمند است.

---

**آخرین بروزرسانی:** 26 ژانویه 2026  
**نسخه:** 1.0.0
