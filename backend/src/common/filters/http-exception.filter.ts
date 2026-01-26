import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';

/**
 * Global HTTP Exception Filter
 * 
 * Catches all HTTP exceptions and formats them consistently.
 * Provides detailed error information in development and sanitized errors in production.
 * Logs all exceptions for monitoring and debugging.
 * 
 * @author Alireza Aminzadeh
 * @created 2026-01-26
 */
@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    const status =
      exception instanceof HttpException
        ? exception.getStatus()
        : HttpStatus.INTERNAL_SERVER_ERROR;

    const message =
      exception instanceof HttpException
        ? exception.message
        : 'Internal server error';

    // Get detailed error response
    const exceptionResponse =
      exception instanceof HttpException
        ? exception.getResponse()
        : null;

    // Extract error details
    let errorDetails: any = {
      statusCode: status,
      message: message,
      timestamp: new Date().toISOString(),
      path: request.url,
      method: request.method,
    };

    // In development, include stack trace and more details
    if (process.env.NODE_ENV === 'development') {
      errorDetails = {
        ...errorDetails,
        stack: exception instanceof Error ? exception.stack : undefined,
        details: exceptionResponse,
      };
    }

    // If exceptionResponse is an object with message array (validation errors)
    if (
      typeof exceptionResponse === 'object' &&
      exceptionResponse !== null &&
      'message' in exceptionResponse
    ) {
      errorDetails.message = exceptionResponse['message'];
      if ('error' in exceptionResponse) {
        errorDetails.error = exceptionResponse['error'];
      }
    }

    // Log the exception
    const logMessage = `${request.method} ${request.url} ${status} - ${message}`;
    
    if (status >= 500) {
      this.logger.error(
        logMessage,
        exception instanceof Error ? exception.stack : undefined,
      );
    } else if (status >= 400) {
      this.logger.warn(logMessage);
    } else {
      this.logger.log(logMessage);
    }

    // Send response
    response.status(status).json(errorDetails);
  }
}
