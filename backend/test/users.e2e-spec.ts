import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../src/app.module';

describe('Users (e2e)', () => {
  let app: INestApplication;
  let adminToken: string;
  let userId: string;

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

    // Login as teacher (admin rights)
    const loginResponse = await request(app.getHttpServer())
      .post('/auth/login')
      .send({
        email: 'teacher1@school.edu',
        password: '123456',
      });

    adminToken = loginResponse.body.accessToken;
  });

  afterAll(async () => {
    await app.close();
  });

  describe('/users (GET)', () => {
    it('should return all users', () => {
      return request(app.getHttpServer())
        .get('/users')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200)
        .expect((res) => {
          expect(Array.isArray(res.body)).toBeTruthy();
        });
    });

    it('should filter users by role', () => {
      return request(app.getHttpServer())
        .get('/users?role=teacher')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200)
        .expect((res) => {
          expect(Array.isArray(res.body)).toBeTruthy();
          if (res.body.length > 0) {
            expect(res.body[0].roles).toContain('teacher');
          }
        });
    });
  });

  describe('/users/students (GET)', () => {
    it('should return paginated students', () => {
      return request(app.getHttpServer())
        .get('/users/students?page=1&limit=10')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200)
        .expect((res) => {
          expect(res.body).toHaveProperty('data');
          expect(res.body).toHaveProperty('total');
          expect(res.body).toHaveProperty('page');
          expect(res.body).toHaveProperty('limit');
        });
    });

    it('should search students by name', () => {
      return request(app.getHttpServer())
        .get('/users/students?search=علی')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200)
        .expect((res) => {
          expect(res.body).toHaveProperty('data');
        });
    });
  });

  describe('/users/profile/me (GET)', () => {
    it('should return current user profile', () => {
      return request(app.getHttpServer())
        .get('/users/profile/me')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200)
        .expect((res) => {
          expect(res.body).toHaveProperty('id');
          expect(res.body).toHaveProperty('email');
        });
    });

    it('should return 401 without token', () => {
      return request(app.getHttpServer())
        .get('/users/profile/me')
        .expect(401);
    });
  });

  describe('/users/profile/me (PATCH)', () => {
    it('should update current user profile', () => {
      const updateDto = {
        firstName: 'Updated',
        lastName: 'Name',
        phone: '09123456789',
      };

      return request(app.getHttpServer())
        .patch('/users/profile/me')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(updateDto)
        .expect(200)
        .expect((res) => {
          expect(res.body).toHaveProperty('message');
        });
    });
  });

  describe('/users/students (POST)', () => {
    it('should create a new student', () => {
      const createStudentDto = {
        nationalCode: `${Math.floor(1000000000 + Math.random() * 9000000000)}`,
        firstName: 'E2E',
        lastName: 'Student',
        studentCode: `S-E2E-${Date.now()}`,
        fatherName: 'Test Father',
        field: 'ریاضی',
        email: `student.e2e.${Date.now()}@school.edu`,
        password: '123456',
      };

      return request(app.getHttpServer())
        .post('/users/students')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(createStudentDto)
        .expect(201)
        .expect((res) => {
          expect(res.body).toHaveProperty('id');
          expect(res.body.email).toBe(createStudentDto.email);
          expect(res.body).toHaveProperty('studentProfile');
        });
    });

    it('should return 400 for invalid student data', () => {
      const invalidDto = {
        nationalCode: '123', // Too short
        firstName: 'Test',
      };

      return request(app.getHttpServer())
        .post('/users/students')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(invalidDto)
        .expect(400);
    });
  });
});
