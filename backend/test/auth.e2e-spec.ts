import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { getRepositoryToken } from '@nestjs/typeorm';
import { User } from '../src/users/entities/user.entity';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { Role } from '../src/common/enums/role.enum';

describe('Authentication (e2e)', () => {
  let app: INestApplication;
  let usersRepository: Repository<User>;

  // Test user credentials
  const testUser = {
    nationalCode: '9876543210',
    email: 'test.integration@example.com',
    firstName: 'تست',
    lastName: 'یکپارچه‌سازی',
    password: 'TestPassword123!',
    roles: [Role.STUDENT],
  };

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    
    // Apply same pipes as main app
    app.useGlobalPipes(new ValidationPipe({
      whitelist: true,
      transform: true,
    }));

    await app.init();

    // Get repository to setup test data
    usersRepository = moduleFixture.get<Repository<User>>(getRepositoryToken(User));
  });

  afterAll(async () => {
    // Cleanup: remove test user
    if (usersRepository) {
      await usersRepository.delete({ nationalCode: testUser.nationalCode });
    }
    await app.close();
  });

  describe('POST /auth/login', () => {
    beforeAll(async () => {
      // Create test user before login tests
      const existingUser = await usersRepository.findOne({ 
        where: { nationalCode: testUser.nationalCode } 
      });

      if (!existingUser) {
        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash(testUser.password, salt);

        const user = usersRepository.create({
          nationalCode: testUser.nationalCode,
          email: testUser.email,
          firstName: testUser.firstName,
          lastName: testUser.lastName,
          passwordHash,
          roles: testUser.roles,
          isActive: true,
        });

        await usersRepository.save(user);
      }
    });

    it('should login successfully with valid national code', () => {
      return request(app.getHttpServer())
        .post('/auth/login')
        .send({
          username: testUser.nationalCode,
          password: testUser.password,
        })
        .expect(201)
        .expect((res) => {
          expect(res.body).toHaveProperty('access_token');
          expect(res.body).toHaveProperty('user');
          expect(res.body.user.nationalCode).toBe(testUser.nationalCode);
          // Password should never be in response
          expect(res.body.user.passwordHash).toBeUndefined();
        });
    });

    it('should login successfully with email', () => {
      return request(app.getHttpServer())
        .post('/auth/login')
        .send({
          username: testUser.email,
          password: testUser.password,
        })
        .expect(201)
        .expect((res) => {
          expect(res.body).toHaveProperty('access_token');
          expect(res.body.user.email).toBe(testUser.email);
        });
    });

    it('should return 401 with invalid password', () => {
      return request(app.getHttpServer())
        .post('/auth/login')
        .send({
          username: testUser.nationalCode,
          password: 'WrongPassword123',
        })
        .expect(401);
    });

    it('should return 401 with non-existent user', () => {
      return request(app.getHttpServer())
        .post('/auth/login')
        .send({
          username: 'nonexistent@test.com',
          password: 'SomePassword123',
        })
        .expect(401);
    });

    it('should return 401 when username is missing', () => {
      return request(app.getHttpServer())
        .post('/auth/login')
        .send({
          password: testUser.password,
        })
        .expect(401);
    });

    it('should return 401 when password is missing', () => {
      return request(app.getHttpServer())
        .post('/auth/login')
        .send({
          username: testUser.nationalCode,
        })
        .expect(401);
    });

    it('should return valid JWT token structure', async () => {
      const response = await request(app.getHttpServer())
        .post('/auth/login')
        .send({
          username: testUser.nationalCode,
          password: testUser.password,
        })
        .expect(201);

      const token = response.body.access_token;
      
      // JWT should have 3 parts separated by dots
      expect(token.split('.')).toHaveLength(3);
    });

    it('should update lastLogin timestamp on successful login', async () => {
      // Get user before login
      const userBefore = await usersRepository.findOne({ 
        where: { nationalCode: testUser.nationalCode } 
      });
      const lastLoginBefore = userBefore?.lastLogin;

      // Wait a bit to ensure timestamp difference
      await new Promise(resolve => setTimeout(resolve, 100));

      // Login
      await request(app.getHttpServer())
        .post('/auth/login')
        .send({
          username: testUser.nationalCode,
          password: testUser.password,
        })
        .expect(201);

      // Check user after login
      const userAfter = await usersRepository.findOne({ 
        where: { nationalCode: testUser.nationalCode } 
      });

      expect(userAfter?.lastLogin).toBeDefined();
      // Last login should be updated (either new or different from before)
      if (lastLoginBefore) {
        expect(userAfter?.lastLogin?.getTime()).toBeGreaterThan(lastLoginBefore.getTime());
      }
    });
  });

  describe('GET /auth/profile', () => {
    let authToken: string;

    beforeAll(async () => {
      // Login to get auth token
      const response = await request(app.getHttpServer())
        .post('/auth/login')
        .send({
          username: testUser.nationalCode,
          password: testUser.password,
        });

      authToken = response.body.access_token;
    });

    it('should get user profile with valid token', () => {
      return request(app.getHttpServer())
        .get('/auth/profile')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200)
        .expect((res) => {
          expect(res.body).toHaveProperty('id');
          expect(res.body).toHaveProperty('nationalCode');
          expect(res.body).toHaveProperty('email');
          expect(res.body.nationalCode).toBe(testUser.nationalCode);
          // Sensitive data should not be returned
          expect(res.body.passwordHash).toBeUndefined();
        });
    });

    it('should return 401 without authorization header', () => {
      return request(app.getHttpServer())
        .get('/auth/profile')
        .expect(401);
    });

    it('should return 401 with invalid token', () => {
      return request(app.getHttpServer())
        .get('/auth/profile')
        .set('Authorization', 'Bearer invalid.token.here')
        .expect(401);
    });

    it('should return 401 with malformed authorization header', () => {
      return request(app.getHttpServer())
        .get('/auth/profile')
        .set('Authorization', authToken) // Missing "Bearer " prefix
        .expect(401);
    });

    it('should return 401 with expired/tampered token', () => {
      // Create a fake token structure (will fail validation)
      const fakeToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c';
      
      return request(app.getHttpServer())
        .get('/auth/profile')
        .set('Authorization', `Bearer ${fakeToken}`)
        .expect(401);
    });
  });

  describe('Authentication Flow Integration', () => {
    it('should complete full authentication flow: login -> get profile -> use token', async () => {
      // Step 1: Login
      const loginResponse = await request(app.getHttpServer())
        .post('/auth/login')
        .send({
          username: testUser.nationalCode,
          password: testUser.password,
        })
        .expect(201);

      const token = loginResponse.body.access_token;
      const userId = loginResponse.body.user.id;

      expect(token).toBeDefined();
      expect(userId).toBeDefined();

      // Step 2: Get profile with token
      const profileResponse = await request(app.getHttpServer())
        .get('/auth/profile')
        .set('Authorization', `Bearer ${token}`)
        .expect(200);

      expect(profileResponse.body.id).toBe(userId);
      expect(profileResponse.body.nationalCode).toBe(testUser.nationalCode);

      // Step 3: Verify token can be reused (stateless JWT)
      const secondProfileRequest = await request(app.getHttpServer())
        .get('/auth/profile')
        .set('Authorization', `Bearer ${token}`)
        .expect(200);

      expect(secondProfileRequest.body.id).toBe(userId);
    });

    it('should handle concurrent login requests from same user', async () => {
      const loginRequest = () => request(app.getHttpServer())
        .post('/auth/login')
        .send({
          username: testUser.nationalCode,
          password: testUser.password,
        });

      // Send 3 concurrent login requests
      const [res1, res2, res3] = await Promise.all([
        loginRequest(),
        loginRequest(),
        loginRequest(),
      ]);

      // All should succeed
      expect(res1.status).toBe(201);
      expect(res2.status).toBe(201);
      expect(res3.status).toBe(201);

      // All tokens should be valid (may be different)
      expect(res1.body.access_token).toBeDefined();
      expect(res2.body.access_token).toBeDefined();
      expect(res3.body.access_token).toBeDefined();
    });
  });
});
