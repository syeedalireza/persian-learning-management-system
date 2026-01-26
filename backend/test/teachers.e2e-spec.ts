import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../src/app.module';

describe('Teachers (e2e)', () => {
  let app: INestApplication;
  let authToken: string;
  let teacherId: string;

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

    // Login as admin to get token
    const loginResponse = await request(app.getHttpServer())
      .post('/auth/login')
      .send({
        email: 'teacher1@school.edu',
        password: '123456',
      });

    authToken = loginResponse.body.accessToken;
  });

  afterAll(async () => {
    await app.close();
  });

  describe('/teachers (GET)', () => {
    it('should return all teachers', () => {
      return request(app.getHttpServer())
        .get('/teachers')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200)
        .expect((res) => {
          expect(Array.isArray(res.body)).toBeTruthy();
        });
    });

    it('should return 401 without auth token', () => {
      return request(app.getHttpServer())
        .get('/teachers')
        .expect(401);
    });
  });

  describe('/teachers/statistics (GET)', () => {
    it('should return teacher statistics', () => {
      return request(app.getHttpServer())
        .get('/teachers/statistics')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200)
        .expect((res) => {
          expect(res.body).toHaveProperty('totalTeachers');
          expect(res.body).toHaveProperty('activeTeachers');
          expect(res.body).toHaveProperty('degreeGroups');
        });
    });
  });

  describe('/teachers (POST)', () => {
    it('should create a new teacher', () => {
      const createTeacherDto = {
        nationalCode: '9999999999',
        firstName: 'Test',
        lastName: 'Teacher',
        personnelCode: 'T-TEST-001',
        degree: 'کارشناسی ارشد',
        specialization: 'تست',
        email: `test.teacher.${Date.now()}@school.edu`,
        password: '123456',
      };

      return request(app.getHttpServer())
        .post('/teachers')
        .set('Authorization', `Bearer ${authToken}`)
        .send(createTeacherDto)
        .expect(201)
        .expect((res) => {
          expect(res.body).toHaveProperty('id');
          expect(res.body.email).toBe(createTeacherDto.email);
          teacherId = res.body.id; // Save for later tests
        });
    });

    it('should return 400 for invalid data', () => {
      const invalidDto = {
        nationalCode: '123', // Too short
        email: 'invalid-email',
      };

      return request(app.getHttpServer())
        .post('/teachers')
        .set('Authorization', `Bearer ${authToken}`)
        .send(invalidDto)
        .expect(400);
    });
  });

  describe('/teachers/:id (GET)', () => {
    it('should return a specific teacher', async () => {
      // First create a teacher
      const createDto = {
        nationalCode: '8888888888',
        firstName: 'Find',
        lastName: 'Me',
        personnelCode: 'T-FIND-001',
        degree: 'کارشناسی',
        email: `find.me.${Date.now()}@school.edu`,
      };

      const createRes = await request(app.getHttpServer())
        .post('/teachers')
        .set('Authorization', `Bearer ${authToken}`)
        .send(createDto);

      const id = createRes.body.id;

      return request(app.getHttpServer())
        .get(`/teachers/${id}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200)
        .expect((res) => {
          expect(res.body.id).toBe(id);
          expect(res.body.email).toBe(createDto.email);
        });
    });

    it('should return 404 for non-existent teacher', () => {
      return request(app.getHttpServer())
        .get('/teachers/non-existent-uuid')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(404);
    });
  });

  describe('/teachers/:id (PATCH)', () => {
    it('should update teacher information', async () => {
      // Create teacher first
      const createDto = {
        nationalCode: '7777777777',
        firstName: 'Update',
        lastName: 'Test',
        personnelCode: 'T-UPD-001',
        degree: 'کارشناسی',
        email: `update.test.${Date.now()}@school.edu`,
      };

      const createRes = await request(app.getHttpServer())
        .post('/teachers')
        .set('Authorization', `Bearer ${authToken}`)
        .send(createDto);

      const id = createRes.body.id;

      const updateDto = {
        degree: 'دکتری',
        specialization: 'فیزیک',
      };

      return request(app.getHttpServer())
        .patch(`/teachers/${id}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send(updateDto)
        .expect(200)
        .expect((res) => {
          expect(res.body.teacherProfile.degree).toBe(updateDto.degree);
        });
    });
  });

  describe('/teachers/:id (DELETE)', () => {
    it('should soft delete (deactivate) a teacher', async () => {
      // Create teacher first
      const createDto = {
        nationalCode: '6666666666',
        firstName: 'Delete',
        lastName: 'Me',
        personnelCode: 'T-DEL-001',
        degree: 'کارشناسی',
        email: `delete.me.${Date.now()}@school.edu`,
      };

      const createRes = await request(app.getHttpServer())
        .post('/teachers')
        .set('Authorization', `Bearer ${authToken}`)
        .send(createDto);

      const id = createRes.body.id;

      return request(app.getHttpServer())
        .delete(`/teachers/${id}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200)
        .expect((res) => {
          expect(res.body).toHaveProperty('message');
        });
    });
  });
});
