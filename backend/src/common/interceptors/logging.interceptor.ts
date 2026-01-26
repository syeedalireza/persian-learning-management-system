import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  Logger,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { Request, Response } from 'express';

/**
 * Logging Interceptor
 * 
 * Logs all incoming requests and outgoing responses.
 * Tracks response time and provides detailed logging for monitoring.
 * Helps with debugging and performance analysis.
 * 
 * Features:
 * - Request logging (method, URL, user, IP)
 * - Response logging (status code, response time)
 * - Performance timing
 * - User identification (if authenticated)
 * - Request ID tracking
 * 
 * @author Alireza Aminzadeh
 * @created 2026-01-26
 */
@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  private readonly logger = new Logger('HTTP');

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest<Request>();
    const response = context.switchToHttp().getResponse<Response>();
    const { method, url, ip, headers } = request;
    const userAgent = headers['user-agent'] || 'Unknown';
    const startTime = Date.now();

    // Generate or get request ID
    const requestId = headers['x-request-id'] || this.generateRequestId();
    
    // Get user information if authenticated
    const user = (request as any).user;
    const userId = user?.id || 'anonymous';
    const userRole = user?.roles?.[0] || 'guest';

    // Log incoming request
    const requestLog = {
      requestId,
      method,
      url,
      ip,
      userId,
      userRole,
      userAgent: this.truncate(userAgent, 100),
      timestamp: new Date().toISOString(),
    };

    this.logger.log(`➜ ${method} ${url} [${userId}]`, 'Incoming Request');
    
    if (process.env.NODE_ENV === 'development') {
      this.logger.verbose(JSON.stringify(requestLog, null, 2));
    }

    return next.handle().pipe(
      tap({
        next: (data) => {
          const responseTime = Date.now() - startTime;
          const { statusCode } = response;

          const responseLog = {
            requestId,
            method,
            url,
            statusCode,
            responseTime: `${responseTime}ms`,
            userId,
            timestamp: new Date().toISOString(),
          };

          // Log with appropriate level based on status code
          const logMessage = `✓ ${method} ${url} ${statusCode} - ${responseTime}ms [${userId}]`;

          if (statusCode >= 500) {
            this.logger.error(logMessage, 'Response');
          } else if (statusCode >= 400) {
            this.logger.warn(logMessage, 'Response');
          } else {
            this.logger.log(logMessage, 'Response');
          }

          if (process.env.NODE_ENV === 'development') {
            this.logger.verbose(JSON.stringify(responseLog, null, 2));
          }

          // Performance warning for slow requests
          if (responseTime > 1000) {
            this.logger.warn(
              `Slow request detected: ${method} ${url} took ${responseTime}ms`,
              'Performance',
            );
          }
        },
        error: (error) => {
          const responseTime = Date.now() - startTime;
          const statusCode = error?.status || 500;

          const errorLog = {
            requestId,
            method,
            url,
            statusCode,
            responseTime: `${responseTime}ms`,
            userId,
            error: error?.message || 'Unknown error',
            timestamp: new Date().toISOString(),
          };

          this.logger.error(
            `✗ ${method} ${url} ${statusCode} - ${responseTime}ms [${userId}] - ${error?.message}`,
            error?.stack,
            'Response Error',
          );

          if (process.env.NODE_ENV === 'development') {
            this.logger.verbose(JSON.stringify(errorLog, null, 2));
          }
        },
      }),
    );
  }

  /**
   * Generate a unique request ID
   */
  private generateRequestId(): string {
    return `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Truncate string to specified length
   */
  private truncate(str: string, maxLength: number): string {
    return str.length > maxLength ? str.substring(0, maxLength) + '...' : str;
  }
}
