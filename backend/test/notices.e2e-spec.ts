import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../src/app.module';

describe('Notices (e2e)', () => {
  let app: INestApplication;
  let authToken: string;
  let noticeId: number;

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

  describe('/notices (GET)', () => {
    it('should return public notices', () => {
      return request(app.getHttpServer())
        .get('/notices')
        .expect(200)
        .expect((res) => {
          expect(Array.isArray(res.body)).toBeTruthy();
        });
    });
  });

  describe('/notices (POST)', () => {
    it('should create a new notice', () => {
      const createNoticeDto = {
        title: `Test Notice ${Date.now()}`,
        content: 'E2E test notice content',
        priority: 'high',
        targetAudience: 'all',
        isPublished: true,
      };

      return request(app.getHttpServer())
        .post('/notices')
        .set('Authorization', `Bearer ${authToken}`)
        .send(createNoticeDto)
        .expect(201)
        .expect((res) => {
          expect(res.body).toHaveProperty('id');
          expect(res.body.title).toBe(createNoticeDto.title);
          noticeId = res.body.id;
        });
    });

    it('should return 401 without authentication', () => {
      return request(app.getHttpServer())
        .post('/notices')
        .send({ title: 'Test', content: 'Test' })
        .expect(401);
    });

    it('should return 400 for invalid data', () => {
      const invalidDto = {
        title: '', // Empty title
      };

      return request(app.getHttpServer())
        .post('/notices')
        .set('Authorization', `Bearer ${authToken}`)
        .send(invalidDto)
        .expect(400);
    });
  });

  describe('/notices/:id (GET)', () => {
    it('should return a specific notice', async () => {
      // Create notice first
      const createDto = {
        title: `Find Me Notice ${Date.now()}`,
        content: 'Test content',
        priority: 'medium',
        isPublished: true,
      };

      const createRes = await request(app.getHttpServer())
        .post('/notices')
        .set('Authorization', `Bearer ${authToken}`)
        .send(createDto);

      const id = createRes.body.id;

      return request(app.getHttpServer())
        .get(`/notices/${id}`)
        .expect(200)
        .expect((res) => {
          expect(res.body.id).toBe(id);
          expect(res.body.title).toBe(createDto.title);
        });
    });
  });

  describe('/notices/:id (PATCH)', () => {
    it('should update a notice', async () => {
      // Create notice first
      const createDto = {
        title: 'Original Title',
        content: 'Original content',
        priority: 'low',
        isPublished: false,
      };

      const createRes = await request(app.getHttpServer())
        .post('/notices')
        .set('Authorization', `Bearer ${authToken}`)
        .send(createDto);

      const id = createRes.body.id;

      const updateDto = {
        title: 'Updated Title',
        priority: 'high',
        isPublished: true,
      };

      return request(app.getHttpServer())
        .patch(`/notices/${id}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send(updateDto)
        .expect(200)
        .expect((res) => {
          expect(res.body.title).toBe(updateDto.title);
          expect(res.body.priority).toBe(updateDto.priority);
        });
    });
  });

  describe('/notices/:id (DELETE)', () => {
    it('should delete a notice', async () => {
      // Create notice first
      const createDto = {
        title: `Delete Me ${Date.now()}`,
        content: 'Will be deleted',
        priority: 'low',
      };

      const createRes = await request(app.getHttpServer())
        .post('/notices')
        .set('Authorization', `Bearer ${authToken}`)
        .send(createDto);

      const id = createRes.body.id;

      return request(app.getHttpServer())
        .delete(`/notices/${id}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);
    });
  });

  describe('/notices/admin (GET)', () => {
    it('should return all notices including unpublished for admin', () => {
      return request(app.getHttpServer())
        .get('/notices/admin')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200)
        .expect((res) => {
          expect(Array.isArray(res.body)).toBeTruthy();
        });
    });
  });
});
