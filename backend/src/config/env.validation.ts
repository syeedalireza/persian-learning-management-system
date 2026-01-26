import { plainToInstance } from 'class-transformer';
import {
  IsString,
  IsNumber,
  IsEnum,
  IsOptional,
  validateSync,
  IsNotEmpty,
  Min,
  Max,
} from 'class-validator';

/**
 * Environment Variables Validation
 * 
 * Validates all environment variables at application startup.
 * Ensures required variables are present and have correct types/formats.
 * Prevents runtime errors due to missing or invalid configuration.
 * 
 * @author Alireza Aminzadeh
 * @created 2026-01-26
 */

enum Environment {
  Development = 'development',
  Production = 'production',
  Test = 'test',
  Staging = 'staging',
}

export class EnvironmentVariables {
  // Application
  @IsEnum(Environment)
  @IsOptional()
  NODE_ENV: Environment = Environment.Development;

  @IsNumber()
  @Min(1000)
  @Max(65535)
  @IsOptional()
  PORT: number = 3000;

  // Database
  @IsString()
  @IsNotEmpty()
  DATABASE_HOST: string;

  @IsNumber()
  @IsOptional()
  DATABASE_PORT: number = 3306;

  @IsString()
  @IsNotEmpty()
  DATABASE_USERNAME: string;

  @IsString()
  @IsNotEmpty()
  DATABASE_PASSWORD: string;

  @IsString()
  @IsNotEmpty()
  DATABASE_NAME: string;

  // Redis
  @IsString()
  @IsNotEmpty()
  REDIS_HOST: string;

  @IsNumber()
  @IsOptional()
  REDIS_PORT: number = 6379;

  @IsString()
  @IsNotEmpty()
  REDIS_PASSWORD: string;

  @IsNumber()
  @IsOptional()
  REDIS_DB: number = 0;

  // MinIO / S3
  @IsString()
  @IsNotEmpty()
  MINIO_ENDPOINT: string;

  @IsNumber()
  @IsOptional()
  MINIO_PORT: number = 9000;

  @IsString()
  @IsNotEmpty()
  MINIO_ACCESS_KEY: string;

  @IsString()
  @IsNotEmpty()
  MINIO_SECRET_KEY: string;

  @IsString()
  @IsOptional()
  MINIO_BUCKET: string = 'lms-files';

  // JWT
  @IsString()
  @IsNotEmpty()
  JWT_SECRET: string;

  @IsString()
  @IsOptional()
  JWT_EXPIRATION: string = '1h';

  @IsString()
  @IsNotEmpty()
  JWT_REFRESH_SECRET: string;

  @IsString()
  @IsOptional()
  JWT_REFRESH_EXPIRATION: string = '7d';
}

/**
 * Validate environment variables
 * 
 * @param config - Raw environment configuration
 * @returns Validated configuration
 * @throws Error if validation fails
 */
export function validate(config: Record<string, unknown>) {
  // Convert string numbers to actual numbers
  const processedConfig = { ...config };
  
  // Convert numeric strings to numbers
  if (typeof processedConfig.PORT === 'string') {
    processedConfig.PORT = parseInt(processedConfig.PORT, 10);
  }
  if (typeof processedConfig.DATABASE_PORT === 'string') {
    processedConfig.DATABASE_PORT = parseInt(processedConfig.DATABASE_PORT, 10);
  }
  if (typeof processedConfig.REDIS_PORT === 'string') {
    processedConfig.REDIS_PORT = parseInt(processedConfig.REDIS_PORT, 10);
  }
  if (typeof processedConfig.REDIS_DB === 'string') {
    processedConfig.REDIS_DB = parseInt(processedConfig.REDIS_DB, 10);
  }
  if (typeof processedConfig.MINIO_PORT === 'string') {
    processedConfig.MINIO_PORT = parseInt(processedConfig.MINIO_PORT, 10);
  }

  const validatedConfig = plainToInstance(EnvironmentVariables, processedConfig, {
    enableImplicitConversion: true,
  });

  const errors = validateSync(validatedConfig, {
    skipMissingProperties: false,
  });

  if (errors.length > 0) {
    const errorMessages = errors
      .map((error) => {
        const constraints = error.constraints;
        return constraints
          ? Object.values(constraints).join(', ')
          : 'Unknown validation error';
      })
      .join('\n');

    throw new Error(
      `Environment validation failed:\n${errorMessages}\n\n` +
        `Please check your .env file and ensure all required variables are set correctly.\n` +
        `See .env.example for reference.`,
    );
  }

  return validatedConfig;
}
