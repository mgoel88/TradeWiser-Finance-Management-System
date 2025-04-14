/**
 * API Utilities
 * Common functions and middlewares for the API modules
 */

import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { fromZodError } from 'zod-validation-error';
import { ActivityType } from '@shared/identity';
import { storage } from '../storage';

/**
 * Generic API response structure for consistent formatting
 */
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: any;
  };
  meta?: {
    page?: number;
    pageSize?: number;
    totalCount?: number;
    totalPages?: number;
  };
}

/**
 * Create a standardized success response
 */
export function successResponse<T>(data: T, meta?: ApiResponse<T>['meta']): ApiResponse<T> {
  return {
    success: true,
    data,
    meta
  };
}

/**
 * Create a standardized error response
 */
export function errorResponse(code: string, message: string, details?: any): ApiResponse<never> {
  return {
    success: false,
    error: {
      code,
      message,
      details
    }
  };
}

/**
 * Middleware to handle validation errors
 */
export function validateRequest(schema: z.ZodType<any, any>) {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      const validated = schema.parse(req.body);
      req.body = validated;
      next();
    } catch (error) {
      if (error instanceof z.ZodError) {
        const validationError = fromZodError(error);
        res.status(400).json(errorResponse('VALIDATION_ERROR', validationError.message, error.format()));
      } else {
        next(error);
      }
    }
  };
}

/**
 * Middleware to create audit logs consistently
 */
export function auditLog(action: ActivityType, entityType: string) {
  return async (req: Request, res: Response, next: NextFunction) => {
    const originalJson = res.json;
    res.json = function(body) {
      // Only log successful operations
      if (res.statusCode >= 200 && res.statusCode < 300 && body?.success === true) {
        const entityId = body.data?.id;
        try {
          storage.createAuditLog({
            userId: req.user?.id,
            action,
            entityType,
            entityId,
            details: req.body,
            ipAddress: req.ip,
          });
        } catch (error) {
          console.error("Failed to create audit log:", error);
        }
      }
      return originalJson.call(this, body);
    };
    next();
  };
}

/**
 * Pagination utility function
 */
export function getPaginationParams(req: Request) {
  const page = parseInt(req.query.page as string) || 1;
  const pageSize = parseInt(req.query.pageSize as string) || 20;
  const skip = (page - 1) * pageSize;
  
  return {
    page,
    pageSize,
    skip
  };
}

/**
 * Format error for logging
 */
export function formatError(error: any): string {
  return `${error.message || 'Unknown error'}\n${error.stack || ''}`;
}

/**
 * Generate a unique reference ID for transactions, loans, etc.
 */
export function generateReferenceId(prefix: string): string {
  const timestamp = Date.now().toString(36);
  const randomStr = Math.random().toString(36).substring(2, 8).toUpperCase();
  return `${prefix}-${timestamp}-${randomStr}`;
}

/**
 * Parse a comma-separated query parameter into an array
 */
export function parseArrayParam(param?: string): string[] {
  if (!param) return [];
  return param.split(',').map(value => value.trim()).filter(Boolean);
}