// src/common/decorators/api-response.decorator.ts
import { applyDecorators, Type } from '@nestjs/common';
import { ApiExtraModels, ApiOkResponse, getSchemaPath } from '@nestjs/swagger';

export const ApiSuccessResponse = <TModel extends Type<any>>(
  model: TModel,
  isArray = false,
) => {
  return applyDecorators(
    ApiExtraModels(model),
    ApiOkResponse({
      schema: {
        allOf: [
          {
            properties: {
              success: { type: 'boolean', example: true },
              statusCode: { type: 'number', example: 200 },
              message: { type: 'string', example: 'Success' },
              data: isArray
                ? {
                    type: 'array',
                    items: { $ref: getSchemaPath(model) },
                  }
                : { $ref: getSchemaPath(model) },
              timestamp: { type: 'string', example: '2025-10-23T14:00:00.000Z' },
            },
          },
        ],
      },
    }),
  );
};

// 📌 WHERE TO USE:
// Swagger documentation for successful responses
// Example:
// @ApiSuccessResponse(UserResponseDto)
// @Get('users/:id')
// getUser(@Param('id') id: string) { ... }
