// src/common/filters/http-exception.filter.ts
import {
    ExceptionFilter,
    Catch,
    ArgumentsHost,
    HttpException,
    HttpStatus,
    Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';

// @Catch() with no parameter = catches ALL exceptions
@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
    private readonly logger = new Logger(AllExceptionsFilter.name);

    // This method is called whenever an exception is thrown
    catch(exception: unknown, host: ArgumentsHost) {
        // Step 1: Get HTTP context (request/response objects)
        const ctx = host.switchToHttp();
        const response = ctx.getResponse<Response>();
        const request = ctx.getRequest<Request>();

        // Step 2: Initialize default error values
        let status = HttpStatus.INTERNAL_SERVER_ERROR; // 500
        let message: string | object = 'Internal server error';
        let error = 'Internal Server Error';

        // Step 3: Check if it's a known HttpException
        if (exception instanceof HttpException) {
            // Get status code from HttpException (404, 400, etc.)
            status = exception.getStatus();
            const exceptionResponse = exception.getResponse();

            // Extract message from exception response
            if (typeof exceptionResponse === 'object') {
                message = (exceptionResponse as any).message || message;
                error = (exceptionResponse as any).error || error;
            } else {
                message = exceptionResponse;
            }
        }
        // Step 4: Handle generic JavaScript Error
        else if (exception instanceof Error) {
            message = exception.message;
            error = exception.name;
        }

        // Step 5: Log the error for debugging
        this.logger.error(
            `${request.method} ${request.url} - ${status} - ${JSON.stringify(message)}`,
            exception instanceof Error ? exception.stack : '',
        );

        // Step 6: Send formatted error response to client
        response.status(status).json({
            success: false,
            statusCode: status,
            timestamp: new Date().toISOString(),
            path: request.url,
            method: request.method,
            error,
            message,
        });
    }
}
