import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  Inject,
  CACHE_MANAGER,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import type { Cache } from 'cache-manager';

/**
 * Cache Invalidation Interceptor
 * 
 * Automatically invalidates cache when data is modified.
 * Used for POST, PATCH, PUT, DELETE operations.
 * 
 * @author Alireza Aminzadeh
 * @created 2026-01-26
 */
@Injectable()
export class CacheInvalidationInterceptor implements NestInterceptor {
  constructor(@Inject(CACHE_MANAGER) private cacheManager: Cache) {}

  async intercept(
    context: ExecutionContext,
    next: CallHandler,
  ): Promise<Observable<any>> {
    return next.handle().pipe(
      tap(async () => {
        const request = context.switchToHttp().getRequest();
        const method = request.method;

        // Only invalidate on mutating operations
        if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(method)) {
          const url = request.url;

          // Determine which cache keys to invalidate based on URL
          const cacheKeys = this.getCacheKeysToInvalidate(url);

          for (const key of cacheKeys) {
            await this.cacheManager.del(key);
          }
        }
      }),
    );
  }

  /**
   * Determine which cache keys to invalidate based on URL
   */
  private getCacheKeysToInvalidate(url: string): string[] {
    const keys: string[] = [];

    if (url.includes('/users')) {
      keys.push('users_*', 'students_*', 'dashboard_*');
    }

    if (url.includes('/teachers')) {
      keys.push('teachers_*', 'users_*', 'dashboard_*');
    }

    if (url.includes('/courses')) {
      keys.push('courses_*', 'dashboard_*');
    }

    if (url.includes('/lessons')) {
      keys.push('lessons_*', 'courses_*');
    }

    if (url.includes('/notices')) {
      keys.push('notices_*');
    }

    // Add more mappings as needed

    return keys;
  }
}
