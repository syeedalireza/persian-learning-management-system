# Testing Guide

> راهنمای جامع تست‌نویسی در پروژه LMS

## 📋 فهرست مطالب

- [نمای کلی](#نمای-کلی)
- [Backend Testing](#backend-testing)
- [Frontend Testing](#frontend-testing)
- [E2E Testing](#e2e-testing)
- [Test Coverage](#test-coverage)
- [Best Practices](#best-practices)

---

## 🎯 نمای کلی

این پروژه از استراتژی تست چندلایه استفاده می‌کند:

```
Test Pyramid:
    E2E Tests (10%)          ←  Slow, Expensive
    ───────────
   Integration (20%)         ←  Medium
   ─────────────────
  Unit Tests (70%)          ←  Fast, Cheap
  ──────────────────────
```

### هدف Coverage

- **Backend:** >80%
- **Frontend:** >70%
- **E2E:** حداقل یک test برای هر user flow اصلی

---

## 🔧 Backend Testing

### Unit Tests

#### ساختار

```
backend/src/
└── module-name/
    ├── module.service.ts
    ├── module.service.spec.ts  ←  Unit test
    ├── module.controller.ts
    └── module.controller.spec.ts  ←  Controller test
```

#### اجرای Tests

```bash
cd backend

# اجرای همه tests
npm test

# Watch mode
npm run test:watch

# Coverage report
npm run test:cov

# Debug mode
npm run test:debug
```

#### Template - Service Test

```typescript
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UsersService } from './users.service';
import { User } from './entities/user.entity';

describe('UsersService', () => {
  let service: UsersService;
  let repository: Repository<User>;

  // Mock repository
  const mockRepository = {
    find: jest.fn(),
    findOne: jest.fn(),
    create: jest.fn(),
    save: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        {
          provide: getRepositoryToken(User),
          useValue: mockRepository,
        },
      ],
    }).compile();

    service = module.get<UsersService>(UsersService);
    repository = module.get<Repository<User>>(getRepositoryToken(User));
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('findAll', () => {
    it('should return array of users', async () => {
      const mockUsers = [
        { id: '1', email: 'user1@test.com' },
        { id: '2', email: 'user2@test.com' },
      ];

      mockRepository.find.mockResolvedValue(mockUsers);

      const result = await service.findAll();

      expect(result).toEqual(mockUsers);
      expect(repository.find).toHaveBeenCalled();
      expect(result).toHaveLength(2);
    });

    it('should return empty array if no users', async () => {
      mockRepository.find.mockResolvedValue([]);

      const result = await service.findAll();

      expect(result).toEqual([]);
      expect(result).toHaveLength(0);
    });
  });

  describe('findOne', () => {
    it('should return a user by id', async () => {
      const mockUser = {
        id: 'uuid-123',
        email: 'test@test.com',
      };

      mockRepository.findOne.mockResolvedValue(mockUser);

      const result = await service.findOne('uuid-123');

      expect(result).toEqual(mockUser);
      expect(repository.findOne).toHaveBeenCalledWith({
        where: { id: 'uuid-123' },
      });
    });

    it('should throw NotFoundException if user not found', async () => {
      mockRepository.findOne.mockResolvedValue(null);

      await expect(service.findOne('non-existent')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('create', () => {
    it('should create a new user', async () => {
      const createDto = {
        email: 'new@test.com',
        password: '123456',
      };

      const mockUser = {
        id: 'new-uuid',
        ...createDto,
        password: 'hashed-password',
      };

      mockRepository.create.mockReturnValue(mockUser);
      mockRepository.save.mockResolvedValue(mockUser);

      const result = await service.create(createDto);

      expect(result).toEqual(mockUser);
      expect(repository.create).toHaveBeenCalled();
      expect(repository.save).toHaveBeenCalled();
    });

    it('should throw ConflictException if email exists', async () => {
      const createDto = {
        email: 'existing@test.com',
        password: '123456',
      };

      mockRepository.save.mockRejectedValue({
        code: 'ER_DUP_ENTRY',
      });

      await expect(service.create(createDto)).rejects.toThrow(
        ConflictException,
      );
    });
  });
});
```

#### Template - Controller Test

```typescript
import { Test, TestingModule } from '@nestjs/testing';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';

describe('UsersController', () => {
  let controller: UsersController;
  let service: UsersService;

  const mockService = {
    findAll: jest.fn(),
    findOne: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    remove: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [UsersController],
      providers: [
        {
          provide: UsersService,
          useValue: mockService,
        },
      ],
    }).compile();

    controller = module.get<UsersController>(UsersController);
    service = module.get<UsersService>(UsersService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('findAll', () => {
    it('should return all users', async () => {
      const mockUsers = [{ id: '1' }, { id: '2' }];
      mockService.findAll.mockResolvedValue(mockUsers);

      const result = await controller.findAll();

      expect(result).toEqual(mockUsers);
      expect(service.findAll).toHaveBeenCalled();
    });
  });
});
```

---

## 🌐 E2E Testing

### ساختار

```
backend/test/
├── auth.e2e-spec.ts
├── users.e2e-spec.ts
├── teachers.e2e-spec.ts
└── ... (یک file برای هر module)
```

### اجرا

```bash
cd backend

# اجرای E2E tests
npm run test:e2e

# تک test
npm run test:e2e -- auth.e2e-spec.ts
```

### Template - E2E Test

```typescript
import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../src/app.module';

describe('Users (e2e)', () => {
  let app: INestApplication;
  let authToken: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    
    // Apply same config as main.ts
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        transform: true,
      }),
    );

    await app.init();

    // Login to get token
    const loginResponse = await request(app.getHttpServer())
      .post('/auth/login')
      .send({
        email: 'test@test.com',
        password: '123456',
      });

    authToken = loginResponse.body.accessToken;
  });

  afterAll(async () => {
    await app.close();
  });

  describe('/users (GET)', () => {
    it('should return users list', () => {
      return request(app.getHttpServer())
        .get('/users')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200)
        .expect((res) => {
          expect(Array.isArray(res.body)).toBeTruthy();
        });
    });

    it('should return 401 without token', () => {
      return request(app.getHttpServer())
        .get('/users')
        .expect(401);
    });
  });

  describe('/users (POST)', () => {
    it('should create a new user', () => {
      const createDto = {
        email: `test${Date.now()}@test.com`,
        password: '123456',
        nationalCode: '1234567890',
      };

      return request(app.getHttpServer())
        .post('/users')
        .set('Authorization', `Bearer ${authToken}`)
        .send(createDto)
        .expect(201)
        .expect((res) => {
          expect(res.body).toHaveProperty('id');
          expect(res.body.email).toBe(createDto.email);
        });
    });
  });
});
```

---

## 🎨 Frontend Testing (Planned)

### Tools

- **Vitest** - Unit testing
- **Testing Library** - Component testing
- **Playwright** - E2E testing

### Setup

```bash
cd frontend
npm install -D vitest @testing-library/react @testing-library/jest-dom
npm install -D @playwright/test
```

### Component Test Example

```typescript
import { render, screen, fireEvent } from '@testing-library/react';
import { LoginPage } from './page';

describe('LoginPage', () => {
  it('should render login form', () => {
    render(<LoginPage />);
    
    expect(screen.getByLabelText('ایمیل')).toBeInTheDocument();
    expect(screen.getByLabelText('رمز عبور')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'ورود' })).toBeInTheDocument();
  });

  it('should submit form with credentials', async () => {
    const mockLogin = jest.fn();
    render(<LoginPage onLogin={mockLogin} />);

    fireEvent.change(screen.getByLabelText('ایمیل'), {
      target: { value: 'test@test.com' },
    });
    fireEvent.change(screen.getByLabelText('رمز عبور'), {
      target: { value: '123456' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'ورود' }));

    await waitFor(() => {
      expect(mockLogin).toHaveBeenCalledWith({
        email: 'test@test.com',
        password: '123456',
      });
    });
  });
});
```

---

## 📊 Test Coverage

### مشاهده Coverage Report

```bash
cd backend
npm run test:cov

# Browser view
open coverage/lcov-report/index.html
```

### معیارهای قبولی

| Metric | Threshold |
|--------|-----------|
| Statements | >80% |
| Branches | >75% |
| Functions | >80% |
| Lines | >80% |

---

## ✅ Best Practices

### 1. Test Naming

```typescript
// ✅ خوب - توصیفی و واضح
it('should return user when valid ID is provided', () => {});
it('should throw NotFoundException when user does not exist', () => {});

// ❌ بد - مبهم
it('works', () => {});
it('test 1', () => {});
```

### 2. AAA Pattern

```typescript
it('should calculate total price', () => {
  // Arrange (آماده‌سازی)
  const items = [
    { price: 100, quantity: 2 },
    { price: 50, quantity: 1 },
  ];

  // Act (اجرا)
  const total = calculateTotal(items);

  // Assert (بررسی)
  expect(total).toBe(250);
});
```

### 3. Test Isolation

```typescript
// ✅ خوب - هر test مستقل است
describe('UsersService', () => {
  let service: UsersService;

  beforeEach(() => {
    service = new UsersService();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('test 1', () => {
    // This test doesn't affect test 2
  });

  it('test 2', () => {
    // Independent from test 1
  });
});
```

### 4. Mock External Dependencies

```typescript
// ✅ خوب - mock کردن database
const mockRepository = {
  find: jest.fn(),
  save: jest.fn(),
};

// ✅ خوب - mock کردن external services
jest.mock('../services/email.service');
```

### 5. Test Edge Cases

```typescript
describe('divide', () => {
  it('should divide two numbers', () => {
    expect(divide(10, 2)).toBe(5);
  });

  it('should handle decimal results', () => {
    expect(divide(10, 3)).toBeCloseTo(3.33, 2);
  });

  it('should throw error when dividing by zero', () => {
    expect(() => divide(10, 0)).toThrow('Division by zero');
  });

  it('should handle negative numbers', () => {
    expect(divide(-10, 2)).toBe(-5);
  });
});
```

---

## 🐛 Debugging Tests

### دستورات مفید

```bash
# اجرای یک test خاص
npm test -- users.service.spec.ts

# اجرای با describe خاص
npm test -- -t "findAll"

# Verbose output
npm test -- --verbose

# Debug با Node.js debugger
npm run test:debug
```

### در VSCode

```json
// .vscode/launch.json
{
  "type": "node",
  "request": "launch",
  "name": "Jest Debug",
  "program": "${workspaceFolder}/node_modules/.bin/jest",
  "args": ["--runInBand", "${file}"],
  "console": "integratedTerminal",
  "internalConsoleOptions": "neverOpen"
}
```

---

## 📈 CI/CD Integration

### GitHub Actions

```yaml
# .github/workflows/test.yml
name: Tests

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - name: Setup Node
        uses: actions/setup-node@v3
        with:
          node-version: '18'
      - name: Install dependencies
        run: npm ci
      - name: Run tests
        run: npm test
      - name: Upload coverage
        uses: codecov/codecov-action@v3
        with:
          files: ./coverage/lcov.info
```

---

## 🎯 Test Scenarios

### باید تست شوند

#### Authentication
- ✅ Login با credentials صحیح
- ✅ Login با credentials نادرست
- ✅ Token validation
- ✅ Token expiration
- ✅ Role-based access

#### CRUD Operations
- ✅ Create با data معتبر
- ✅ Create با data نامعتبر
- ✅ Read single item
- ✅ Read list (با pagination)
- ✅ Update موجود
- ✅ Update غیرموجود
- ✅ Delete موجود
- ✅ Delete غیرموجود

#### Edge Cases
- ✅ Empty results
- ✅ Duplicate entries
- ✅ Invalid IDs
- ✅ Missing required fields
- ✅ Boundary values
- ✅ Race conditions

---

## 📚 منابع

### Jest
- [Jest Documentation](https://jestjs.io/)
- [Testing NestJS](https://docs.nestjs.com/fundamentals/testing)

### Testing Library
- [Testing Library Docs](https://testing-library.com/)
- [React Testing Library](https://testing-library.com/docs/react-testing-library/intro/)

### Best Practices
- [Test Desiderata](https://kentcdodds.com/blog/test-desiderata)
- [Testing Best Practices](https://github.com/goldbergyoni/javascript-testing-best-practices)

---

## ✨ نکات پایانی

1. **Test First:** در صورت امکان TDD (Test-Driven Development) را دنبال کنید
2. **Keep Tests Simple:** tests باید ساده و قابل فهم باشند
3. **Fast Feedback:** tests باید سریع اجرا شوند
4. **Meaningful Names:** نام‌های توصیفی برای tests
5. **One Assertion:** هر test یک چیز را بررسی کند
6. **Independent Tests:** tests نباید به هم وابسته باشند

---

**آخرین بروزرسانی:** 26 ژانویه 2026  
**نسخه:** 1.0.0
