import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe, Logger } from '@nestjs/common';
import helmet from 'helmet';
import { join } from 'path';
import { NestExpressApplication } from '@nestjs/platform-express';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';
import { LoggingInterceptor } from './common/interceptors/logging.interceptor';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

async function bootstrap() {
  const logger = new Logger('Bootstrap');

  // #region agent log
  fetch('http://127.0.0.1:7243/ingest/e7bb482a-bbb4-46d5-9863-9ad3d0ea45a6',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'backend/src/main.ts:start',message:'Bootstrap started',data:{port: process.env.PORT, node_env: process.env.NODE_ENV},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'A'})}).catch(()=>{});
  logger.log('Bootstrap started...');
  // #endregion

  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  // Security: Helmet for HTTP headers
  app.use(helmet());

  // Global Exception Filter
  app.useGlobalFilters(new HttpExceptionFilter());
  logger.log('Global Exception Filter enabled');

  // Global Logging Interceptor
  app.useGlobalInterceptors(new LoggingInterceptor());
  logger.log('Global Logging Interceptor enabled');

  // Global API Prefix
  app.setGlobalPrefix('api');

  // Serve static files (uploads)
  app.useStaticAssets(join(__dirname, '..', 'uploads'), {
    prefix: '/uploads/',
  });

  // Security: CORS configuration
  const corsOrigins = process.env.CORS_ORIGINS
    ? process.env.CORS_ORIGINS.split(',')
    : process.env.NODE_ENV === 'production'
    ? [
        'https://lms.khatamonline.com',
        'https://khatamonline.com',
        'https://www.khatamonline.com',
        'https://localhost',
        process.env.DOMAIN_NAME ? `https://${process.env.DOMAIN_NAME}` : '',
      ].filter(Boolean)
    : ['http://localhost:3000', 'http://localhost', 'http://127.0.0.1:3000', 'http://127.0.0.1'];

  app.enableCors({
    origin: corsOrigins,
    credentials: true,
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
    allowedHeaders: 'Content-Type, Accept, Authorization',
  });
  logger.log(`CORS enabled for origins: ${corsOrigins.join(', ')}`);

  // Validation: Global Pipe
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // Strip properties that are not in the DTO
      transform: true, // Automatically transform payloads to be objects typed according to their DTO classes
      forbidNonWhitelisted: false, // Don't throw error on extra props, just strip them (better for dev)
      transformOptions: {
        enableImplicitConversion: true, // Convert string to number/boolean automatically
      },
    }),
  );
  logger.log('Global Validation Pipe enabled');

  const port = process.env.PORT ?? 3000;
  
  await app.listen(port, '0.0.0.0');

  // #region agent log
  fetch('http://127.0.0.1:7243/ingest/e7bb482a-bbb4-46d5-9863-9ad3d0ea45a6',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'backend/src/main.ts:listen',message:'App listening',data:{port},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'B'})}).catch(()=>{});
  // #endregion

  logger.log(`🚀 Application is running on: http://localhost:${port}/api`);
  logger.log(`📚 API Documentation: http://localhost:${port}/api/docs`);
  logger.log(`📝 Environment: ${process.env.NODE_ENV || 'development'}`);
  logger.log(`🔒 Security features enabled: Helmet, CORS, Global Filters`);
}

bootstrap().catch((error) => {
  console.error('❌ Failed to start application:', error);
  process.exit(1);
});
