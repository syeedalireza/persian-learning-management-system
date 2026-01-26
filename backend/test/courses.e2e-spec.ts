import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../src/app.module';

describe('Courses (e2e)', () => {
  let app: INestApplication;
  let authToken: string;
  let courseId: string;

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

    // Login to get token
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

  describe('/courses (GET)', () => {
    it('should return all courses', () => {
      return request(app.getHttpServer())
        .get('/courses')
        .expect(200)
        .expect((res) => {
          expect(Array.isArray(res.body)).toBeTruthy();
        });
    });
  });

  describe('/courses (POST)', () => {
    it('should create a new course', () => {
      const createCourseDto = {
        title: `Test Course ${Date.now()}`,
        description: 'E2E test course description',
      };

      return request(app.getHttpServer())
        .post('/courses')
        .set('Authorization', `Bearer ${authToken}`)
        .send(createCourseDto)
        .expect(201)
        .expect((res) => {
          expect(res.body).toHaveProperty('id');
          expect(res.body.title).toBe(createCourseDto.title);
          courseId = res.body.id;
        });
    });

    it('should return 401 without authentication', () => {
      return request(app.getHttpServer())
        .post('/courses')
        .send({ title: 'Test' })
        .expect(401);
    });
  });

  describe('/courses/:id (GET)', () => {
    it('should return a specific course', async () => {
      // First create a course
      const createDto = {
        title: `Find Me Course ${Date.now()}`,
        description: 'Test',
      };

      const createRes = await request(app.getHttpServer())
        .post('/courses')
        .set('Authorization', `Bearer ${authToken}`)
        .send(createDto);

      const id = createRes.body.id;

      return request(app.getHttpServer())
        .get(`/courses/${id}`)
        .expect(200)
        .expect((res) => {
          expect(res.body.id).toBe(id);
          expect(res.body.title).toBe(createDto.title);
        });
    });

    it('should return 404 for non-existent course', () => {
      return request(app.getHttpServer())
        .get('/courses/non-existent-uuid')
        .expect(404);
    });
  });

  describe('/courses/:id/enroll (POST)', () => {
    it('should enroll student in course', async () => {
      // Login as student
      const studentLogin = await request(app.getHttpServer())
        .post('/auth/login')
        .send({
          email: 'student1@school.edu',
          password: '123456',
        });

      const studentToken = studentLogin.body.accessToken;

      // Create a course first
      const createDto = {
        title: `Enroll Test ${Date.now()}`,
        description: 'Test',
      };

      const createRes = await request(app.getHttpServer())
        .post('/courses')
        .set('Authorization', `Bearer ${authToken}`)
        .send(createDto);

      const id = createRes.body.id;

      return request(app.getHttpServer())
        .post(`/courses/${id}/enroll`)
        .set('Authorization', `Bearer ${studentToken}`)
        .expect(200)
        .expect((res) => {
          expect(res.body).toHaveProperty('message');
        });
    });
  });
});
