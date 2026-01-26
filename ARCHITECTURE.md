# LMS System Architecture

> معماری سیستم مدیریت آموزشی (Learning Management System)

**نسخه:** 1.0.0  
**آخرین بروزرسانی:** 26 ژانویه 2026  
**وضعیت:** در حال توسعه

---

## 📌 فهرست مطالب

- [نمای کلی](#نمای-کلی)
- [معماری High-Level](#معماری-high-level)
- [Backend Architecture](#backend-architecture)
- [Frontend Architecture](#frontend-architecture)
- [Database Schema](#database-schema)
- [Security Architecture](#security-architecture)
- [Deployment Architecture](#deployment-architecture)
- [Data Flow](#data-flow)

---

## 🎯 نمای کلی

سیستم LMS یک پلتفرم جامع برای مدیریت فرآیندهای آموزشی است که شامل مدیریت کاربران، دوره‌ها، کلاس‌ها، نمرات، حضور و غیاب و سایر فعالیت‌های آموزشی می‌باشد.

### ویژگی‌های اصلی

- 🎓 مدیریت دانش‌آموزان و معلمان
- 📚 مدیریت دوره‌ها و دروس
- 📊 سیستم نمره‌دهی و گزارش‌گیری
- 📁 سیستم بایگانی و مدیریت اسناد
- 💼 دبیرخانه الکترونیک
- 🔔 سیستم اعلانات
- 📅 برنامه‌ریزی کلاس‌های هفتگی

---

## 🏗️ معماری High-Level

```mermaid
graph TB
    subgraph clients [Client Layer]
        WebApp[Web Application<br/>Next.js]
        MobileApp[Mobile App<br/>Future: React Native]
    end
    
    subgraph gateway [API Gateway]
        Nginx[Nginx Reverse Proxy]
    end
    
    subgraph backend [Backend Services]
        API[NestJS API Server<br/>Port 3000]
    end
    
    subgraph data [Data Layer]
        MySQL[(MySQL 8.0<br/>Relational Data)]
        Redis[(Redis<br/>Cache & Sessions)]
        MinIO[(MinIO<br/>File Storage)]
    end
    
    subgraph monitoring [Monitoring & Logging]
        Prometheus[Prometheus<br/>Metrics]
        Grafana[Grafana<br/>Dashboards]
        ELK[ELK Stack<br/>Logs]
    end
    
    WebApp -->|HTTP/HTTPS| Nginx
    MobileApp -->|HTTP/HTTPS| Nginx
    Nginx -->|Proxy Pass| API
    
    API -->|TypeORM| MySQL
    API -->|Cache| Redis
    API -->|S3 API| MinIO
    
    API -.->|Metrics| Prometheus
    Prometheus -->|Query| Grafana
    API -.->|Logs| ELK
```

---

## 🔧 Backend Architecture

### Layered Architecture

```mermaid
graph LR
    subgraph presentation [Presentation Layer]
        Controllers[Controllers<br/>HTTP Endpoints]
        Guards[Guards<br/>Auth & Authorization]
        Interceptors[Interceptors<br/>Logging & Transform]
    end
    
    subgraph business [Business Layer]
        Services[Services<br/>Business Logic]
        DTOs[DTOs<br/>Data Transfer Objects]
        Validators[Validators<br/>Input Validation]
    end
    
    subgraph data_access [Data Access Layer]
        Repositories[Repositories<br/>TypeORM]
        Entities[Entities<br/>Database Models]
    end
    
    subgraph external [External Services]
        MinIO_Service[MinIO Service]
        Email_Service[Email Service]
        SMS_Service[SMS Service]
    end
    
    Controllers --> Guards
    Guards --> Interceptors
    Interceptors --> Services
    Services --> DTOs
    Services --> Validators
    Services --> Repositories
    Repositories --> Entities
    Services --> MinIO_Service
    Services --> Email_Service
    Services --> SMS_Service
```

### Module Structure

```
backend/src/
├── auth/                    # Authentication & Authorization
│   ├── guards/              # JWT, Local, Roles guards
│   ├── strategies/          # Passport strategies
│   └── dto/                 # Login, Register DTOs
│
├── users/                   # User Management
│   ├── entities/            # User, Student, Teacher profiles
│   ├── dto/                 # Create, Update DTOs
│   ├── teachers.controller.ts
│   ├── teachers.service.ts
│   ├── parents.controller.ts
│   └── parents.service.ts
│
├── courses/                 # Course Management
│   ├── entities/            # Course, Lesson, Assignment
│   ├── dto/                 # Course DTOs
│   ├── courses.controller.ts
│   ├── lessons.controller.ts
│   └── sections.controller.ts
│
├── school/                  # School Administration
│   ├── entities/            # Classroom, Academic Year, Schedule
│   └── dto/                 # School DTOs
│
├── secretariat/             # Office Management
│   ├── entities/            # Letter, Document, Workflow
│   └── dto/                 # Secretariat DTOs
│
├── archives/                # Archive Management
│   ├── entities/            # Archive, Folder, Document
│   └── dto/                 # Archive DTOs
│
├── files/                   # File Upload & Management
│   ├── files.service.ts     # MinIO integration
│   └── entities/            # File metadata
│
├── notices/                 # Notice Board
│   ├── entities/            # Notice
│   └── dto/                 # Notice DTOs
│
├── dashboard/               # Dashboard & Analytics
│   └── dashboard.service.ts # KPIs and statistics
│
├── common/                  # Shared Components
│   ├── decorators/          # Custom decorators
│   ├── guards/              # Shared guards
│   ├── filters/             # Exception filters
│   ├── interceptors/        # Logging, Transform
│   ├── validators/          # Custom validators
│   └── enums/               # Enums (Role, Gender, etc.)
│
├── config/                  # Configuration
│   ├── env.validation.ts    # Environment validation
│   └── typeorm.config.ts    # Database config
│
└── main.ts                  # Application entry point
```

### Design Patterns

#### 1. Repository Pattern
```typescript
// Entity
@Entity()
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;
  
  @Column({ unique: true })
  email: string;
}

// Service
@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>,
  ) {}
  
  async findByEmail(email: string): Promise<User> {
    return this.usersRepository.findOne({ where: { email } });
  }
}
```

#### 2. Dependency Injection
```typescript
@Module({
  imports: [TypeOrmModule.forFeature([User])],
  providers: [UsersService],
  controllers: [UsersController],
  exports: [UsersService],
})
export class UsersModule {}
```

#### 3. Guards & Interceptors
```typescript
// Guard
@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {}

// Usage
@Controller('users')
@UseGuards(JwtAuthGuard)
export class UsersController {
  // Protected routes
}
```

---

## 🎨 Frontend Architecture

### Component Structure

```mermaid
graph TD
    subgraph pages [Pages - App Router]
        HomePage[Home Page]
        LoginPage[Login Page]
        AdminPages[Admin Pages]
        TeacherPages[Teacher Pages]
        StudentPages[Student Pages]
    end
    
    subgraph components [Shared Components]
        Navbar[Navbar]
        Footer[Footer]
        Modals[Modals]
        Dashboard[Dashboard Components]
        UI[UI Components]
    end
    
    subgraph services [Services & Utils]
        API[API Client - Axios]
        Auth[Auth Utils]
        Stores[State Management<br/>Future: Zustand]
    end
    
    pages --> components
    components --> services
    pages --> services
```

### Folder Structure

```
frontend/src/
├── app/                     # Next.js App Router
│   ├── (auth)/
│   │   └── login/
│   │       └── page.tsx     # Login page
│   │
│   ├── admin/               # Admin panel
│   │   ├── layout.tsx       # Admin layout
│   │   ├── page.tsx         # Admin dashboard
│   │   ├── teachers/        # Teachers management
│   │   ├── students/        # Students management
│   │   ├── classes/         # Classes management
│   │   ├── lessons/         # Lessons management
│   │   ├── profile/         # User profile
│   │   ├── archives/        # Archive system
│   │   ├── cartable/        # Office workflow
│   │   └── settings/        # Settings
│   │
│   ├── teacher/             # Teacher panel
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   ├── lessons/
│   │   ├── classes/
│   │   └── schedule/
│   │
│   ├── student/             # Student panel
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   └── lessons/
│   │
│   └── page.tsx             # Home page
│
├── components/              # Reusable components
│   ├── dashboard/
│   │   ├── KPICard.tsx
│   │   ├── AcademicCharts.tsx
│   │   └── student/
│   │       ├── GradesCard.tsx
│   │       └── HomeworkHub.tsx
│   │
│   ├── school-landing/
│   │   ├── HeroSection.tsx
│   │   ├── SchoolNews.tsx
│   │   └── HallOfFame.tsx
│   │
│   ├── ui/                  # UI primitives
│   │   ├── modal.tsx
│   │   ├── toast.tsx
│   │   └── skeleton.tsx
│   │
│   ├── TeacherModal.tsx
│   ├── StudentModal.tsx
│   ├── ParentModal.tsx
│   └── NoticeManagement.tsx
│
├── utils/
│   └── api.ts               # API client
│
└── stores/                  # State management (Future)
    ├── auth.store.ts
    ├── teachers.store.ts
    └── ui.store.ts
```

### State Management Strategy

**Current:**
- Local state با `useState`
- Props drilling برای data sharing

**Planned:**
- Zustand برای global state
- React Query برای server state
- Context API برای theme/i18n

---

## 💾 Database Schema

### Core Entities

```mermaid
erDiagram
    User ||--o{ StudentProfile : has
    User ||--o{ TeacherProfile : has
    User {
        uuid id PK
        string nationalCode UK
        string email UK
        string password
        string phone
        string address
        string profileImage
        enum roles
        boolean isActive
        datetime createdAt
        datetime updatedAt
    }
    
    StudentProfile {
        uuid id PK
        uuid userId FK
        string firstName
        string lastName
        string studentCode UK
        string fatherName
        string field
        string parentPhone
    }
    
    TeacherProfile {
        uuid id PK
        uuid userId FK
        string firstName
        string lastName
        string personnelCode UK
        string degree
        string specialization
    }
    
    Course ||--o{ Lesson : contains
    Course {
        uuid id PK
        string title
        string description
        datetime createdAt
    }
    
    Lesson {
        uuid id PK
        uuid courseId FK
        string title
        text content
        datetime publishDate
    }
    
    User ||--o{ Enrollment : enrolls
    Course ||--o{ Enrollment : has
    Enrollment {
        uuid id PK
        uuid userId FK
        uuid courseId FK
        datetime enrolledAt
    }
```

### Additional Schemas

**School Management:**
- AcademicYear
- GradeLevel
- Classroom
- ClassEnrollment
- StudentGrade
- DisciplineLog
- Schedule

**Secretariat:**
- Letter
- LetterTemplate
- LetterWorkflow
- LetterAttachment
- AdministrativeRequest
- IndicatorBook

**Archives:**
- Archive
- ArchiveFolder
- Document
- PhysicalLocation

**Files:**
- File (metadata for MinIO objects)

---

## 🔒 Security Architecture

### Authentication Flow

```mermaid
sequenceDiagram
    participant Client
    participant API
    participant DB
    participant Redis
    
    Client->>API: POST /auth/login {email, password}
    API->>DB: Find user by email
    DB-->>API: User data
    API->>API: Verify password (bcrypt)
    API->>API: Generate JWT token
    API->>Redis: Store session
    API-->>Client: {accessToken, user}
    
    Client->>API: GET /users/profile (Authorization: Bearer token)
    API->>API: Validate JWT
    API->>Redis: Check session
    Redis-->>API: Session valid
    API->>DB: Get user data
    DB-->>API: User data
    API-->>Client: User profile
```

### Security Layers

```mermaid
graph TB
    subgraph network [Network Security]
        Firewall[Firewall]
        SSL[SSL/TLS Encryption]
    end
    
    subgraph application [Application Security]
        CORS[CORS Policy]
        Helmet[Helmet - Security Headers]
        RateLimit[Rate Limiting]
        CSRF[CSRF Protection]
    end
    
    subgraph authentication [Authentication & Authorization]
        JWT[JWT Tokens]
        Guards[Route Guards]
        RBAC[Role-Based Access Control]
    end
    
    subgraph data_security [Data Security]
        Encryption[Password Hashing - bcrypt]
        Validation[Input Validation]
        Sanitization[Data Sanitization]
    end
    
    network --> application
    application --> authentication
    authentication --> data_security
```

### Role-Based Access Control (RBAC)

```typescript
enum Role {
  ADMIN = 'admin',
  TEACHER = 'teacher',
  STUDENT = 'student',
  PARENT = 'parent',
}

// Usage
@Roles(Role.ADMIN)
@UseGuards(JwtAuthGuard, RolesGuard)
@Get('users')
getAllUsers() {
  // Only admins can access
}
```

---

## 🚀 Deployment Architecture

### Docker Compose Setup

```mermaid
graph TB
    subgraph docker [Docker Environment]
        subgraph frontend_container [Frontend Container]
            NextJS[Next.js App<br/>Port 3000]
        end
        
        subgraph backend_container [Backend Container]
            NestJS[NestJS API<br/>Port 3000]
        end
        
        subgraph nginx_container [Nginx Container]
            Nginx[Nginx<br/>Port 80/443]
        end
        
        subgraph db_container [MySQL Container]
            MySQL[MySQL 8.0<br/>Internal Only]
        end
        
        subgraph cache_container [Redis Container]
            Redis[Redis<br/>localhost:6379]
        end
        
        subgraph storage_container [MinIO Container]
            MinIO[MinIO<br/>Port 9000/9001]
        end
    end
    
    Client[Client Browser] -->|HTTP/HTTPS| Nginx
    Nginx -->|/| NextJS
    Nginx -->|/api| NestJS
    NestJS -->|TypeORM| MySQL
    NestJS -->|Cache| Redis
    NestJS -->|S3 API| MinIO
    NextJS -->|API Calls| NestJS
```

### Network Configuration

**Internal Network:**
- All services در یک bridge network قرار دارند
- Service-to-service communication از طریق service names

**Exposed Ports:**
- **80**: Nginx (HTTP)
- **443**: Nginx (HTTPS - Production)
- **9000**: MinIO API (Development only)
- **9001**: MinIO Console (Development only)
- **127.0.0.1:6379**: Redis (localhost only)

**Internal Only:**
- MySQL (3306)
- Backend internal port

---

## 🔄 Data Flow

### User Authentication Flow

```mermaid
sequenceDiagram
    participant U as User
    participant FE as Frontend
    participant Nginx as Nginx
    participant BE as Backend
    participant DB as MySQL
    participant Cache as Redis
    
    U->>FE: Enter credentials
    FE->>Nginx: POST /api/auth/login
    Nginx->>BE: Forward request
    BE->>DB: Query user
    DB-->>BE: User data
    BE->>BE: Validate password
    BE->>BE: Generate JWT
    BE->>Cache: Store session
    BE-->>Nginx: Return token
    Nginx-->>FE: Forward response
    FE->>FE: Store token in localStorage
    FE-->>U: Redirect to dashboard
```

### File Upload Flow

```mermaid
sequenceDiagram
    participant U as User
    participant FE as Frontend
    participant BE as Backend
    participant MinIO as MinIO Storage
    participant DB as MySQL
    
    U->>FE: Select file
    FE->>BE: POST /api/files/upload (multipart)
    BE->>BE: Validate file
    BE->>MinIO: Upload file
    MinIO-->>BE: File URL
    BE->>DB: Save file metadata
    DB-->>BE: Confirmation
    BE-->>FE: File URL & metadata
    FE-->>U: Show success
```

### Real-time Notification Flow (Future)

```mermaid
sequenceDiagram
    participant Admin as Admin
    participant BE as Backend
    participant WS as WebSocket Server
    participant Students as Students
    
    Admin->>BE: Create notice
    BE->>BE: Save to database
    BE->>WS: Emit event
    WS->>Students: Push notification
    Students->>Students: Show toast
```

---

## 📊 Caching Strategy (Planned)

### Cache Layers

```mermaid
graph LR
    subgraph client [Client Side]
        Browser[Browser Cache]
        ReactQuery[React Query Cache]
    end
    
    subgraph server [Server Side]
        Redis[Redis Cache]
        DBQuery[Database Query Cache]
    end
    
    client -->|Fallback| server
    server -->|Cache Miss| DB[(MySQL Database)]
```

### Cache TTL Strategy

| Data Type | TTL | Invalidation |
|-----------|-----|--------------|
| User Profile | 15 min | On update |
| Courses List | 1 hour | On create/update/delete |
| Teachers List | 30 min | On create/update/delete |
| Students List | 30 min | On create/update/delete |
| Dashboard Stats | 5 min | On data change |
| Static Content | 24 hours | Manual |

---

## 🔮 Future Architecture Enhancements

### Microservices Migration Plan

```mermaid
graph TB
    subgraph current [Current - Monolith]
        Monolith[NestJS Monolith<br/>All modules together]
    end
    
    subgraph future [Future - Microservices]
        Gateway[API Gateway]
        
        AuthService[Auth Service]
        UserService[User Service]
        CourseService[Course Service]
        NotificationService[Notification Service]
        FileService[File Service]
        
        MessageBus[Message Bus<br/>RabbitMQ/Kafka]
    end
    
    current -.->|Migration| future
    
    Gateway --> AuthService
    Gateway --> UserService
    Gateway --> CourseService
    Gateway --> NotificationService
    Gateway --> FileService
    
    AuthService -.->|Events| MessageBus
    UserService -.->|Events| MessageBus
    CourseService -.->|Events| MessageBus
```

### Event-Driven Architecture (Planned)

**Domain Events:**
- UserCreatedEvent
- CourseEnrolledEvent
- GradeUpdatedEvent
- NotificationSentEvent
- FileUploadedEvent

**Event Handlers:**
- Send welcome email on UserCreated
- Update cache on data changes
- Trigger notifications on important events

---

## 📚 مراجع و منابع

### Backend
- [NestJS Documentation](https://docs.nestjs.com/)
- [TypeORM Documentation](https://typeorm.io/)
- [Passport.js](http://www.passportjs.org/)

### Frontend
- [Next.js Documentation](https://nextjs.org/docs)
- [React Documentation](https://react.dev/)
- [Tailwind CSS](https://tailwindcss.com/)

### Infrastructure
- [Docker Documentation](https://docs.docker.com/)
- [MySQL Documentation](https://dev.mysql.com/doc/)
- [Redis Documentation](https://redis.io/documentation)
- [MinIO Documentation](https://min.io/docs/minio/linux/index.html)

---

**نسخه:** 1.0.0  
**توسعه‌دهنده:** Alireza Aminzadeh  
**تاریخ:** 26 ژانویه 2026
