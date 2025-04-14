import { Request, Response, NextFunction } from 'express';
import { ApiResource, API_ACCESS_MAP, Permission, UserRole, hasPermission } from '@shared/identity';
import { storage } from '../storage';

/**
 * Middleware to check if user is authenticated
 */
export function isAuthenticated(req: Request, res: Response, next: NextFunction) {
  if (req.isAuthenticated()) {
    if (req.session.twoFactorVerified || !req.user.twoFactorEnabled) {
      return next();
    } else {
      return res.status(403).json({ 
        message: "Two-factor authentication required", 
        requiresTwoFactor: true 
      });
    }
  }
  
  res.status(401).json({ message: "Not authenticated" });
}

/**
 * Middleware to check if user has a specific role
 */
export function hasRole(role: UserRole) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: "Not authenticated" });
    }
    
    if (req.user.role === UserRole.ADMIN || req.user.role === role) {
      return next();
    }
    
    res.status(403).json({ message: "Insufficient privileges" });
  };
}

/**
 * Middleware to check if user has a specific permission or one of multiple permissions
 */
export function hasPermissionMiddleware(permissionOrPermissions: Permission | Permission[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: "Not authenticated" });
    }
    
    if (req.user.role === UserRole.ADMIN) {
      return next(); // Admin has all permissions
    }

    // Convert single permission to array for consistent handling
    const permissions = Array.isArray(permissionOrPermissions) 
      ? permissionOrPermissions 
      : [permissionOrPermissions];
    
    // Parse custom permissions if available
    let customPermissions: string[] = [];
    try {
      if (req.user.customPermissions) {
        if (typeof req.user.customPermissions === 'string') {
          customPermissions = JSON.parse(req.user.customPermissions);
        } else if (Array.isArray(req.user.customPermissions)) {
          customPermissions = req.user.customPermissions;
        }
      }
    } catch (e) {
      console.error('Error parsing custom permissions:', e);
    }
    
    // Check if user has ANY of the required permissions
    const hasRequiredPermission = permissions.some(permission => 
      hasPermission(req.user.role as UserRole, permission, customPermissions)
    );
    
    if (hasRequiredPermission) {
      return next();
    }
    
    // Log access denial
    storage.createAuditLog({
      userId: req.user.id,
      action: "PERMISSION_DENIED",
      entityType: "permission",
      entityId: null,
      details: { 
        requiredPermissions: permissions,
        requestedUrl: req.originalUrl,
        method: req.method
      },
      ipAddress: req.ip
    }).catch(err => console.error("Failed to log permission denial:", err));
    
    res.status(403).json({ 
      message: "Insufficient privileges", 
      requiredPermissions: permissions 
    });
  };
}

/**
 * Middleware for API access control based on resource and HTTP method
 */
export function apiAccessControl(resource: ApiResource) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: "Not authenticated" });
    }
    
    const method = req.method;
    const requiredPermission = API_ACCESS_MAP[resource][method];
    
    // If no permission is defined for this method+resource, deny access
    if (!requiredPermission) {
      return res.status(405).json({ 
        message: `Method ${method} not allowed for resource ${resource}` 
      });
    }
    
    // Parse custom permissions if available
    const customPermissions = req.user.customPermissions 
      ? JSON.parse(req.user.customPermissions) 
      : [];
    
    if (
      hasPermission(req.user.role as UserRole, requiredPermission, customPermissions) ||
      req.user.role === UserRole.ADMIN
    ) {
      return next();
    }
    
    // Log access denial
    storage.createAuditLog({
      userId: req.user.id,
      action: "API_ACCESS_DENIED",
      entityType: "resource",
      entityId: null,
      details: { 
        resource,
        method,
        requiredPermission,
        requestedUrl: req.originalUrl
      },
      ipAddress: req.ip
    }).catch(err => console.error("Failed to log API access denial:", err));
    
    res.status(403).json({ 
      message: "Insufficient privileges", 
      requiredPermission 
    });
  };
}

/**
 * Middleware to restrict access to entity owners
 * Only allows entity owners or users with the specified override permission
 */
export function isEntityOwnerOrHasPermission(
  getEntityOwnerId: (req: Request) => Promise<number | null>,
  overridePermission: Permission
) {
  return async (req: Request, res: Response, next: NextFunction) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: "Not authenticated" });
    }
    
    // Parse custom permissions if available
    const customPermissions = req.user.customPermissions 
      ? JSON.parse(req.user.customPermissions) 
      : [];
    
    // Admins and users with override permission can access any entity
    if (req.user.role === UserRole.ADMIN || 
        hasPermission(req.user.role as UserRole, overridePermission, customPermissions)) {
      return next();
    }
    
    try {
      // Get the owner ID of the requested entity
      const ownerId = await getEntityOwnerId(req);
      
      // If no owner found, deny access
      if (ownerId === null) {
        return res.status(404).json({ message: "Entity not found" });
      }
      
      // If user is the owner, allow access
      if (ownerId === req.user.id) {
        return next();
      }
      
      // If we reach here, the user is not the owner and doesn't have override permission
      res.status(403).json({ message: "Insufficient privileges" });
    } catch (error) {
      console.error("Error in isEntityOwnerOrHasPermission middleware:", error);
      res.status(500).json({ message: "Server error" });
    }
  };
}

/**
 * Rate limiter middleware for API endpoints
 */
export function rateLimiter(
  maxRequests: number = 100,
  windowMs: number = 60 * 1000 // 1 minute
) {
  // Store request counts per IP
  const requestCounts = new Map<string, { count: number, resetTime: number }>();
  
  return (req: Request, res: Response, next: NextFunction) => {
    const ip = req.ip || 'unknown';
    const now = Date.now();
    
    // Get or create request count for this IP
    let requestInfo = requestCounts.get(ip);
    if (!requestInfo || now > requestInfo.resetTime) {
      requestInfo = { count: 0, resetTime: now + windowMs };
      requestCounts.set(ip, requestInfo);
    }
    
    // Increment request count
    requestInfo.count++;
    
    // Check if rate limit exceeded
    if (requestInfo.count > maxRequests) {
      // Set rate limit headers
      res.setHeader('X-RateLimit-Limit', maxRequests.toString());
      res.setHeader('X-RateLimit-Remaining', '0');
      res.setHeader('X-RateLimit-Reset', Math.ceil(requestInfo.resetTime / 1000).toString());
      
      return res.status(429).json({ 
        message: 'Too many requests, please try again later',
        retryAfter: Math.ceil((requestInfo.resetTime - now) / 1000)
      });
    }
    
    // Set rate limit headers
    res.setHeader('X-RateLimit-Limit', maxRequests.toString());
    res.setHeader('X-RateLimit-Remaining', (maxRequests - requestInfo.count).toString());
    res.setHeader('X-RateLimit-Reset', Math.ceil(requestInfo.resetTime / 1000).toString());
    
    next();
  };
}

/**
 * Security headers middleware
 */
export function securityHeaders(req: Request, res: Response, next: NextFunction) {
  // Set security headers
  res.setHeader('X-XSS-Protection', '1; mode=block');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  
  // Set strict Content Security Policy in production
  if (process.env.NODE_ENV === 'production') {
    res.setHeader(
      'Content-Security-Policy',
      "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'self'"
    );
  }
  
  next();
}

/**
 * CSRF token validation middleware
 */
export function validateCsrfToken(req: Request, res: Response, next: NextFunction) {
  // Skip for GET, HEAD, OPTIONS
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) {
    return next();
  }
  
  const csrfToken = req.headers['x-csrf-token'];
  
  if (!csrfToken || csrfToken !== req.session.csrfToken) {
    return res.status(403).json({ message: 'Invalid or missing CSRF token' });
  }
  
  next();
}