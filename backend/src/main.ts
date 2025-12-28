import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import helmet from 'helmet';
import { join } from 'path';
import { NestExpressApplication } from '@nestjs/platform-express';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  // Security: Helmet for HTTP headers
  app.use(helmet());

  // Global API Prefix
  app.setGlobalPrefix('api');

  // Serve static files (uploads)
  app.useStaticAssets(join(__dirname, '..', 'uploads'), {
    prefix: '/uploads/',
  });

  // Security: CORS configuration
  app.enableCors({
    origin: process.env.NODE_ENV === 'production' 
      ? [
          'https://lms.khatamonline.com', 
          'https://khatamonline.com', 
          'https://www.khatamonline.com',
          'https://localhost',
          process.env.DOMAIN_NAME ? `https://${process.env.DOMAIN_NAME}` : ''
        ].filter(Boolean)
      : ['http://localhost:3000', 'http://localhost', 'http://127.0.0.1:3000', 'http://127.0.0.1'], // Development domains
    credentials: true,
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
    allowedHeaders: 'Content-Type, Accept, Authorization',
  });

  // Validation: Global Pipe
  app.useGlobalPipes(new ValidationPipe({
    whitelist: true, // Strip properties that are not in the DTO
    transform: true, // Automatically transform payloads to be objects typed according to their DTO classes
    forbidNonWhitelisted: false, // Don't throw error on extra props, just strip them (better for dev)
  }));

  await app.listen(process.env.PORT ?? 3000, '0.0.0.0');
}
bootstrap();
