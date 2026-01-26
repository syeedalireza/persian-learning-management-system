import { Module, CacheModule as NestCacheModule } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import * as redisStore from 'cache-manager-redis-store';

/**
 * Cache Module
 * 
 * Provides Redis-based caching functionality for the application.
 * Improves performance by caching frequently accessed data.
 * 
 * @author Alireza Aminzadeh
 * @created 2026-01-26
 */
@Module({
  imports: [
    NestCacheModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: async (configService: ConfigService) => ({
        store: redisStore,
        host: configService.get('REDIS_HOST') || 'localhost',
        port: configService.get('REDIS_PORT') || 6379,
        password: configService.get('REDIS_PASSWORD'),
        ttl: parseInt(configService.get('CACHE_TTL_DEFAULT') || '3600'), // 1 hour default
        max: 100, // Maximum number of items in cache
        db: parseInt(configService.get('REDIS_DB') || '0'),
      }),
      isGlobal: true,
    }),
  ],
})
export class CacheModule {}
