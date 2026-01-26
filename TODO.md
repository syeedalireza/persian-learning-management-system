# TODO List - کارهای باقی‌مانده

> لیست اولویت‌بندی شده کارهای آینده برای توسعه پروژه LMS

**آخرین بروزرسانی:** 26 ژانویه 2026

---

## 🔴 اولویت بالا (High Priority)

### Backend

- [ ] **Refresh Token Mechanism**
  - پیاده‌سازی refresh token endpoint
  - ذخیره refresh tokens در Redis
  - Token blacklist برای logout

- [ ] **Environment Validation در Production**
  - تست کامل validation در production
  - بررسی همه environment variables

- [ ] **Database Migrations**
  - Generate initial migration
  - تست migrations در development
  - Documentation برای migration workflow

- [ ] **Email Service Integration**
  - پیاده‌سازی NodeMailer
  - تنظیم SMTP
  - ایجاد email templates
  - ارسال واقعی emails از queue

- [ ] **File Processing**
  - نصب Sharp برای image optimization
  - Thumbnail generation
  - File type validation بهتر
  - Virus scanning با ClamAV (optional)

### Frontend

- [ ] **Migrate Forms to React Hook Form**
  - Login form
  - Teacher modal
  - Student modal
  - Profile forms
  - همه فرم‌های باقی‌مانده

- [ ] **Implement Shadcn UI Components**
  - نصب و setup shadcn/ui
  - جایگزینی custom buttons با shadcn Button
  - جایگزینی custom inputs
  - جایگزینی modals با Dialog
  - جایگزینی tables

- [ ] **React Query Hooks**
  - useTeachers hook
  - useStudents hook
  - useCourses hook
  - useProfile hook
  - Optimistic updates

### Testing

- [ ] **افزایش Test Coverage**
  - Unit tests برای services باقی‌مانده
  - Controller tests کامل
  - E2E tests برای secretariat module
  - E2E tests برای archives module
  - Frontend component tests

- [ ] **Integration Tests**
  - File upload integration test
  - Authentication flow test
  - Payment flow test (آینده)

### DevOps

- [ ] **Docker Production Optimization**
  - Multi-stage builds
  - Image size optimization
  - Non-root users
  - Security scanning

- [ ] **Monitoring Dashboards**
  - Grafana dashboard برای API metrics
  - Grafana dashboard برای database
  - Alert rules در Prometheus

---

## 🟡 اولویت متوسط (Medium Priority)

### Features

- [ ] **Attendance System**
  - ثبت حضور و غیاب
  - گزارش حضور روزانه
  - گزارش حضور ماهانه
  - Alert برای غیبت‌های متوالی

- [ ] **Grading System Enhancement**
  - Gradebook UI بهتر
  - Grade calculation automation
  - GPA calculation
  - Grade reports PDF export

- [ ] **Search Functionality**
  - Full-text search با Elasticsearch
  - Auto-complete
  - Advanced filters
  - Search analytics

- [ ] **Notification System**
  - In-app notifications UI
  - Email notifications
  - SMS notifications (Kavenegar)
  - Push notifications (PWA)

- [ ] **Report Generation**
  - Student performance PDF
  - Attendance Excel export
  - Grade sheets
  - Custom report builder

### Infrastructure

- [ ] **Elasticsearch Integration**
  - نصب Elasticsearch
  - Index configuration
  - Search implementation
  - Performance tuning

- [ ] **Logging Stack (ELK)**
  - Elasticsearch
  - Logstash
  - Kibana
  - Log aggregation

- [ ] **Error Tracking**
  - Sentry integration
  - Error reporting
  - Performance monitoring

---

## 🟢 اولویت پایین (Low Priority)

### Advanced Features

- [ ] **Video Streaming**
  - Upload video lessons
  - HLS streaming
  - Video transcoding
  - Video progress tracking

- [ ] **Live Classes**
  - WebRTC integration
  - Virtual classroom
  - Screen sharing
  - Recording

- [ ] **Gamification**
  - Badges system
  - Achievements
  - Leaderboard
  - Points and rewards

- [ ] **Mobile App**
  - React Native app
  - iOS build
  - Android build
  - Push notifications

- [ ] **AI Features**
  - Chatbot با OpenAI
  - Auto-grading essays
  - Personalized learning paths
  - Recommendation engine

### Microservices

- [ ] **Service Decomposition**
  - Auth Service
  - User Service
  - Course Service
  - Notification Service
  - File Service

- [ ] **Message Bus**
  - RabbitMQ یا Kafka
  - Event-driven architecture
  - CQRS pattern

### Advanced Architecture

- [ ] **Multi-tenancy**
  - Support for multiple schools
  - Tenant isolation
  - Subdomain routing

- [ ] **Payment Integration**
  - Stripe/Zarinpal
  - Course payments
  - Subscription management

- [ ] **Blockchain Certificates**
  - Digital certificates
  - Blockchain verification
  - NFT certificates (optional)

---

## ✅ کامل شده (Completed)

### فاز 1: Documentation
- [x] ROADMAP.md
- [x] ARCHITECTURE.md
- [x] CONTRIBUTING.md
- [x] CODE_OF_CONDUCT.md
- [x] CHANGELOG.md
- [x] SECURITY.md
- [x] TESTING.md
- [x] GitHub PR template

### فاز 2: Security
- [x] .env.example
- [x] Docker-compose security hardening
- [x] Global Exception Filter
- [x] Logging Interceptor
- [x] Environment validation

### فاز 3: API Documentation
- [x] Swagger setup
- [x] Swagger decorators for controllers

### فاز 4: Testing
- [x] Unit tests (8+ files)
- [x] E2E tests (6+ files)
- [x] Frontend testing setup (Vitest, Playwright)

### فاز 5-7: Performance
- [x] TypeORM Migrations setup
- [x] Redis Caching module
- [x] BullMQ Background jobs

### فاز 8: Monitoring
- [x] Prometheus + Grafana setup

### فاز 9: Frontend
- [x] React Query
- [x] Zustand state management

### فاز 10: CI/CD
- [x] GitHub Actions workflows
- [x] CodeQL security scanning

### فاز 11: Real-time
- [x] WebSocket gateway
- [x] Socket.io client

---

## 📊 Progress Overview

**کل Tasks:** 80+  
**کامل شده:** 35 (44%)  
**در حال اجرا:** 0  
**باقی‌مانده:** 45 (56%)

### تخمین زمان باقی‌مانده

- اولویت بالا: 3-4 هفته
- اولویت متوسط: 4-6 هفته  
- اولویت پایین: 8-12 هفته

**مجموع:** 15-22 هفته (3.5-5 ماه)

---

## 🎯 برنامه هفته آینده

1. **هفته 1-2:**
   - Implement refresh token
   - Complete form migration to React Hook Form
   - Add more E2E tests
   - Setup Shadcn UI

2. **هفته 3-4:**
   - Elasticsearch integration
   - Email service completion
   - Attendance system
   - Report generation basics

3. **هفته 5-6:**
   - ELK Stack
   - Sentry integration
   - Advanced search
   - Notification system

---

**نگهداری شده توسط:** Alireza Aminzadeh  
**Repository:** https://github.com/YOUR_USERNAME/lms
