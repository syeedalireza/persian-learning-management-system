import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../src/app.module';

describe('Dashboard (e2e)', () => {
  let app: INestApplication;
  let adminToken: string;
  let teacherToken: string;
  let studentToken: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        transform: true,
      }),
    );

    await app.init();

    // Get tokens for different roles
    const teacherLogin = await request(app.getHttpServer())
      .post('/auth/login')
      .send({
        email: 'teacher1@school.edu',
        password: '123456',
      });
    teacherToken = teacherLogin.body.accessToken;

    const studentLogin = await request(app.getHttpServer())
      .post('/auth/login')
      .send({
        email: 'student1@school.edu',
        password: '123456',
      });
    studentToken = studentLogin.body.accessToken;
  });

  afterAll(async () => {
    await app.close();
  });

  describe('/dashboard/kpi (GET)', () => {
    it('should return KPI metrics for admin', () => {
      return request(app.getHttpServer())
        .get('/dashboard/kpi')
        .set('Authorization', `Bearer ${teacherToken}`)
        .expect(200)
        .expect((res) => {
          expect(res.body).toHaveProperty('totalStudents');
          expect(res.body).toHaveProperty('totalTeachers');
          expect(typeof res.body.totalStudents).toBe('number');
        });
    });
  });

  describe('/dashboard/teacher (GET)', () => {
    it('should return teacher dashboard data', () => {
      return request(app.getHttpServer())
        .get('/dashboard/teacher')
        .set('Authorization', `Bearer ${teacherToken}`)
        .expect(200)
        .expect((res) => {
          expect(res.body).toBeDefined();
        });
    });

    it('should return 403 for non-teacher role', () => {
      return request(app.getHttpServer())
        .get('/dashboard/teacher')
        .set('Authorization', `Bearer ${studentToken}`)
        .expect(403);
    });
  });

  describe('/dashboard/student (GET)', () => {
    it('should return student dashboard data', () => {
      return request(app.getHttpServer())
        .get('/dashboard/student')
        .set('Authorization', `Bearer ${studentToken}`)
        .expect(200)
        .expect((res) => {
          expect(res.body).toBeDefined();
        });
    });

    it('should return 403 for non-student role', () => {
      return request(app.getHttpServer())
        .get('/dashboard/student')
        .set('Authorization', `Bearer ${teacherToken}`)
        .expect(403);
    });
  });

  describe('/dashboard/live-schedule (GET)', () => {
    it('should return live schedule', () => {
      return request(app.getHttpServer())
        .get('/dashboard/live-schedule')
        .set('Authorization', `Bearer ${teacherToken}`)
        .expect(200)
        .expect((res) => {
          expect(res.body).toBeDefined();
        });
    });
  });

  describe('/dashboard/operations (GET)', () => {
    it('should return operations data', () => {
      return request(app.getHttpServer())
        .get('/dashboard/operations')
        .set('Authorization', `Bearer ${teacherToken}`)
        .expect(200)
        .expect((res) => {
          expect(res.body).toBeDefined();
        });
    });
  });

  describe('/dashboard/academic (GET)', () => {
    it('should return academic monitoring data', () => {
      return request(app.getHttpServer())
        .get('/dashboard/academic')
        .set('Authorization', `Bearer ${teacherToken}`)
        .expect(200)
        .expect((res) => {
          expect(res.body).toBeDefined();
        });
    });
  });
});
