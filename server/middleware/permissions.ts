import { Request, Response, NextFunction } from 'express';
import { UserRole } from '@shared/identity';
import { User } from '@shared/schema';

// Helper function to check if a user has a required permission
function hasPermission(user: User, requiredPermission: string): boolean {
  // If user has custom permissions set, check those
  if (user.customPermissions) {
    try {
      const customPerms = JSON.parse(user.customPermissions);
      if (customPerms[requiredPermission] === true) {
        return true;
      }
    } catch (e) {
      console.error('Error parsing custom permissions:', e);
    }
  }

  // Otherwise, check role-based permissions
  const rolePermissions = getPermissionsForRole(user.role);
  return rolePermissions.includes(requiredPermission);
}

// Get the default permissions for a role
function getPermissionsForRole(role: string): string[] {
  switch (role as UserRole) {
    case UserRole.ADMIN:
      return ['*']; // All permissions
    case UserRole.UNDERWRITER:
      return [
        'borrower:read',
        'borrower:update',
        'loan:read',
        'loan:create',
        'loan:update',
        'creditLine:read',
        'creditLine:create',
        'creditLine:update',
        'warehouseReceipt:read',
        'warehouseReceipt:verify',
        'commodityPrice:read'
      ];
    case UserRole.LOAN_OFFICER:
      return [
        'borrower:read',
        'loan:read',
        'loan:create',
        'loan:update',
        'creditLine:read',
        'warehouseReceipt:read',
        'commodityPrice:read'
      ];
    case UserRole.BORROWER:
      return [
        'borrower:read:self',
        'loan:read:self',
        'loan:request',
        'creditLine:read:self',
        'warehouseReceipt:read:self',
        'warehouseReceipt:create',
        'commodityPrice:read'
      ];
    case UserRole.AUDITOR:
      return [
        'borrower:read',
        'loan:read',
        'creditLine:read',
        'warehouseReceipt:read',
        'transaction:read',
        'auditLog:read'
      ];
    default:
      return [];
  }
}

// Middleware to check if user is authenticated
export function isAuthenticated(requiredRoles?: string[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    // Check if user is authenticated
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: 'Authentication required' });
    }

    // If specific roles are required, check them
    if (requiredRoles && requiredRoles.length > 0) {
      const userRole = req.user.role;
      if (!requiredRoles.includes(userRole)) {
        return res.status(403).json({ message: 'Insufficient permissions' });
      }
    }

    // Check tenant context if user has a tenant
    if (req.user.tenantId) {
      // If the request is for a specific tenant (from URL or body)
      const requestTenantId = parseInt(req.params.tenantId) || req.body.tenantId;
      
      if (requestTenantId && req.user.role !== UserRole.ADMIN) {
        // Non-admin users can only access their own tenant's data
        if (requestTenantId !== req.user.tenantId) {
          return res.status(403).json({ 
            message: 'Access denied: You can only access data from your own tenant'
          });
        }
      }
    }

    next();
  };
}

// Middleware to check for specific permissions
export function hasRequiredPermission(requiredPermission: string) {
  return (req: Request, res: Response, next: NextFunction) => {
    // Check if user is authenticated
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: 'Authentication required' });
    }

    // Admin can do anything
    if (req.user.role === UserRole.ADMIN) {
      return next();
    }

    // Check for specific permission
    if (hasPermission(req.user, requiredPermission)) {
      return next();
    }

    return res.status(403).json({ message: `Insufficient permissions: ${requiredPermission} required` });
  };
}

// Middleware to ensure tenant-specific data access
export function isTenantMember(paramName = 'tenantId') {
  return (req: Request, res: Response, next: NextFunction) => {
    // Check if user is authenticated
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: 'Authentication required' });
    }

    // Admin can see any tenant's data
    if (req.user.role === UserRole.ADMIN) {
      return next();
    }

    // Get tenant ID from request parameters
    const tenantId = parseInt(req.params[paramName] || '') || null;
    
    // Check if user belongs to the requested tenant
    if (!tenantId || req.user.tenantId !== tenantId) {
      return res.status(403).json({ 
        message: 'Access denied: You can only access data from your own tenant'
      });
    }

    next();
  };
}