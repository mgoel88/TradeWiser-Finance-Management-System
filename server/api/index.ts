/**
 * Standardized API module for cross-module connectivity
 * This provides consistent API endpoints with proper documentation and validation
 */

import { Express, Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { fromZodError } from 'zod-validation-error';
import { ActivityType, Permission } from '@shared/identity';
import { storage } from '../storage';
import { isAuthenticated, hasPermissionMiddleware } from '../middleware/auth';

/**
 * Generic API response structure for consistent formatting
 */
interface ApiResponse<T> {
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
function successResponse<T>(data: T, meta?: ApiResponse<T>['meta']): ApiResponse<T> {
  return {
    success: true,
    data,
    meta
  };
}

/**
 * Create a standardized error response
 */
function errorResponse(code: string, message: string, details?: any): ApiResponse<never> {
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
function validateRequest(schema: z.ZodType<any, any>) {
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
function auditLog(action: ActivityType, entityType: string) {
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
 * Register standardized API endpoints
 */
export function registerApiRoutes(app: Express) {
  // API versioning middleware
  app.use('/api/v1', (req, res, next) => {
    res.setHeader('X-API-Version', '1.0');
    next();
  });

  // Health check endpoint (publicly accessible)
  app.get('/api/v1/health', (req, res) => {
    res.json(successResponse({
      status: 'healthy',
      timestamp: new Date().toISOString(),
      version: '1.0'
    }));
  });

  // Example of a standardized endpoint
  app.get('/api/v1/borrowers', 
    isAuthenticated, 
    hasPermissionMiddleware(Permission.VIEW_BORROWERS), 
    async (req, res) => {
      try {
        // Get query parameters for pagination
        const page = parseInt(req.query.page as string) || 1;
        const pageSize = parseInt(req.query.pageSize as string) || 20;
        const skip = (page - 1) * pageSize;
        
        // This is a simplified example - in real implementation, 
        // storage would handle pagination properly
        const borrowers = []; // Would be replaced with actual data fetch
        const totalCount = 0; // Would be from actual count
        
        res.json(successResponse(
          borrowers, 
          {
            page,
            pageSize,
            totalCount,
            totalPages: Math.ceil(totalCount / pageSize)
          }
        ));
      } catch (error) {
        console.error('Error fetching borrowers:', error);
        res.status(500).json(errorResponse(
          'INTERNAL_SERVER_ERROR',
          'Failed to fetch borrowers'
        ));
      }
    }
  );

  // Example of a POST endpoint with validation
  const createBorrowerSchema = z.object({
    name: z.string().min(3).max(100),
    email: z.string().email(),
    phoneNumber: z.string().regex(/^\d{10}$/),
    address: z.string(),
    documentType: z.enum(['aadhar', 'pan', 'voter_id']),
    documentNumber: z.string()
  });

  app.post('/api/v1/borrowers',
    isAuthenticated,
    hasPermissionMiddleware(Permission.CREATE_BORROWERS),
    validateRequest(createBorrowerSchema),
    auditLog('CREATE', 'borrower'),
    async (req, res) => {
      try {
        // In real implementation, this would create a borrower
        const newBorrower = { id: 1, ...req.body }; 
        
        res.status(201).json(successResponse(newBorrower));
      } catch (error) {
        console.error('Error creating borrower:', error);
        res.status(500).json(errorResponse(
          'INTERNAL_SERVER_ERROR',
          'Failed to create borrower'
        ));
      }
    }
  );

  // Error handling for API routes
  app.use('/api/v1', (err: any, req: Request, res: Response, next: NextFunction) => {
    console.error('API Error:', err);
    
    res.status(err.status || 500).json(errorResponse(
      err.code || 'INTERNAL_SERVER_ERROR',
      err.message || 'An unexpected error occurred',
      process.env.NODE_ENV === 'development' ? err.stack : undefined
    ));
  });
}