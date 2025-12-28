import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from './../src/app.module';

describe('Profile Change Password (e2e)', () => {
  let app: INestApplication;
  let authToken: string;

  const adminCredentials = {
    email: 'syeedalireza@yahoo.com',
    password: 'Shashpp7397',
  };

  const newPassword = 'NewPassword123!';

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new ValidationPipe());
    await app.init();

    // Login to get token
    const loginResponse = await request(app.getHttpServer())
      .post('/auth/login')
      .send(adminCredentials)
      .expect(201);

    authToken = loginResponse.body.access_token;
    expect(authToken).toBeDefined();
  });

  afterAll(async () => {
    // Restore original password
    const loginResponse = await request(app.getHttpServer())
      .post('/auth/login')
      .send({
        email: adminCredentials.email,
        password: newPassword
      });

    if (loginResponse.status === 201) {
        const tempToken = loginResponse.body.access_token;
        await request(app.getHttpServer())
        .post('/users/profile/change-password')
        .set('Authorization', `Bearer ${tempToken}`)
        .send({
            currentPassword: newPassword,
            newPassword: adminCredentials.password,
            confirmPassword: adminCredentials.password,
        })
        .expect(201);
    }

    await app.close();
  });

  it('/users/profile/change-password (POST) - should fail with wrong current password', () => {
    return request(app.getHttpServer())
      .post('/users/profile/change-password')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        currentPassword: 'WrongPassword',
        newPassword: newPassword,
        confirmPassword: newPassword,
      })
      .expect(401);
  });

  it('/users/profile/change-password (POST) - should fail if passwords do not match', () => {
    return request(app.getHttpServer())
      .post('/users/profile/change-password')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        currentPassword: adminCredentials.password,
        newPassword: newPassword,
        confirmPassword: 'MismatchPassword',
      })
      .expect(400); // BadRequest
  });

  it('/users/profile/change-password (POST) - should change password successfully', async () => {
    // 1. Change password
    await request(app.getHttpServer())
      .post('/users/profile/change-password')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        currentPassword: adminCredentials.password,
        newPassword: newPassword,
        confirmPassword: newPassword,
      })
      .expect(201);

    // 2. Try login with OLD password (should fail)
    await request(app.getHttpServer())
      .post('/auth/login')
      .send(adminCredentials)
      .expect(401);

    // 3. Login with NEW password (should succeed)
    const loginResponse = await request(app.getHttpServer())
      .post('/auth/login')
      .send({
        email: adminCredentials.email,
        password: newPassword,
      })
      .expect(201);
      
    expect(loginResponse.body.access_token).toBeDefined();
  });
});

