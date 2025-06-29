import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { TimeUtils } from '../utils/time.utils';

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger('GlobalExceptionFilter');

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    // Determine status and message
    const status =
      exception instanceof HttpException
        ? exception.getStatus()
        : HttpStatus.INTERNAL_SERVER_ERROR;

    let message = 'Internal server error';
    if (exception instanceof HttpException) {
      const response = exception.getResponse();
      message = typeof response === 'string' ? response : response['message'] || message;
    } else if (exception instanceof Error) {
      message = exception.message;
    }

    // Extract file path (dev-only)
    const isProduction = process.env.NODE_ENV === 'production';
    const filePath = !isProduction && this.extractFilePath(exception);

    // Send clean response
    response.status(status).json({
      statusCode: status,
      message, // Flattened (no nested "message" object)
      ...(filePath && { filePath }), // Only include in dev
      path: request.url,
    });
  }

  private extractFilePath(exception: unknown): string | null {
    if (!(exception instanceof Error) || !exception.stack) return null;

    const stackLines = exception.stack.split('\n');
    for (const line of stackLines) {
      if (line.includes('node_modules') || line.includes('internal/')) continue;
      const match = line.match(/[\\/]([^\\/]+\.(ts|js))(?::\d+)?/);
      if (match) return match[1]; // Returns filename only (e.g., "order.service.ts")
    }
    return null;
  }
}