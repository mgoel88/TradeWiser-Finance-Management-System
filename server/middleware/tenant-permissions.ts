import { Request, Response, NextFunction } from 'express';
import { storage } from '../storage';

/**
 * Middleware to check if a user belongs to a tenant
 * @param tenantId Optional tenant ID to check against, if not provided uses the user's tenantId
 * @returns Middleware function
 */
export function isTenantMember(tenantId?: number) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: 'Authentication required' });
    }
    
    // Admin users can access any tenant
    if (req.user.role === 'admin') {
      return next();
    }
    
    const targetTenantId = tenantId || req.user.tenantId;
    
    // Check if user belongs to the target tenant
    if (!targetTenantId || req.user.tenantId !== targetTenantId) {
      return res.status(403).json({ 
        message: 'You do not have access to this tenant'
      });
    }
    
    next();
  };
}

/**
 * Middleware to check if a user has specific tenant role
 * @param roles Array of roles that are allowed to access the resource
 * @returns Middleware function
 */
export function hasTenantRole(roles: string[]) {
  return async (req: Request, res: Response, next: NextFunction) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: 'Authentication required' });
    }
    
    // Admin or managing_director users have access to all roles
    if (req.user.role === 'admin' || req.user.role === 'managing_director') {
      return next();
    }
    
    if (!req.user.tenantId) {
      return res.status(403).json({ message: 'No tenant association found for user' });
    }
    
    try {
      // If system role matches any of the required roles
      if (roles.includes(req.user.role)) {
        return next();
      }
      
      // Check tenant-specific roles
      const tenantRoles = await storage.getTenantRoles(req.user.tenantId);
      
      // Get the matching role for the user if it exists
      const matchingRole = tenantRoles.find(role => role.name === req.user.role);
      
      if (!matchingRole) {
        return res.status(403).json({ 
          message: `Role '${req.user.role}' does not have permission to access this resource` 
        });
      }
      
      // Check if the role is in the allowed roles list
      if (!roles.includes(matchingRole.name)) {
        return res.status(403).json({ 
          message: `Role '${matchingRole.name}' does not have permission to access this resource`
        });
      }
      
      next();
    } catch (error) {
      console.error('Error checking tenant role:', error);
      res.status(500).json({ message: 'Error checking permissions' });
    }
  };
}

/**
 * Middleware to check if a user has specific tenant permissions
 * @param permissions Array of permissions required to access the resource
 * @returns Middleware function
 */
export function hasTenantPermission(permissions: string[]) {
  return async (req: Request, res: Response, next: NextFunction) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: 'Authentication required' });
    }
    
    // Admin users have all permissions
    if (req.user.role === 'admin') {
      return next();
    }
    
    if (!req.user.tenantId) {
      return res.status(403).json({ message: 'No tenant association found for user' });
    }
    
    try {
      // Special handling for managing director
      if (req.user.role === 'managing_director') {
        // Check if the required permissions are in the managing director's default permissions
        const mdPermissions = [
          "dashboard:view", "reports:view", "loans:approve", 
          "warehouse_receipts:view", "users:view", "pricing:view"
        ];
        
        const hasPermission = permissions.some(permission => 
          mdPermissions.includes(permission) || permission.startsWith('view_')
        );
        
        if (hasPermission) {
          return next();
        }
      }
      
      // Get tenant role for the user
      const tenantRoles = await storage.getTenantRoles(req.user.tenantId);
      const userRole = tenantRoles.find(role => role.name === req.user.role);
      
      if (!userRole) {
        // Fall back to checking custom permissions
        let customPermissions: string[] = [];
        if (req.user.customPermissions) {
          try {
            customPermissions = typeof req.user.customPermissions === 'string'
              ? JSON.parse(req.user.customPermissions)
              : (Array.isArray(req.user.customPermissions) 
                  ? req.user.customPermissions 
                  : []);
          } catch (e) {
            console.error('Error parsing custom permissions:', e);
          }
        }
          
        const hasCustomPermission = permissions.some(permission => 
          customPermissions.includes(permission)
        );
        
        if (hasCustomPermission) {
          return next();
        }
        
        return res.status(403).json({ message: 'Unable to find role permissions' });
      }
      
      // Parse the role permissions from JSONB
      const rolePermissions = Array.isArray(userRole.permissions) ? userRole.permissions : [];
      
      // Users with wildcard permission "*" have access to everything
      if (rolePermissions.includes("*")) {
        return next();
      }
      
      // Custom permissions at the user level (overrides)
      let customPermissions: string[] = [];
      if (req.user.customPermissions) {
        try {
          customPermissions = typeof req.user.customPermissions === 'string'
            ? JSON.parse(req.user.customPermissions)
            : (Array.isArray(req.user.customPermissions) 
                ? req.user.customPermissions 
                : []);
        } catch (e) {
          console.error('Error parsing custom permissions:', e);
        }
      }
      
      // Check if any of the required permissions match the user's permissions
      const hasPermission = permissions.some(permission => {
        // Check wildcard permissions per category (e.g., "loans:*")
        const category = permission.split(':')[0];
        if (rolePermissions.includes(`${category}:*`)) {
          return true;
        }
        
        // Check specific permissions
        if (rolePermissions.includes(permission)) {
          return true;
        }
        
        // Check custom permissions
        if (customPermissions.includes(permission)) {
          return true;
        }
        
        return false;
      });
      
      if (!hasPermission) {
        return res.status(403).json({ 
          message: 'You do not have the required permissions to access this resource'
        });
      }
      
      next();
    } catch (error) {
      console.error('Error checking tenant permissions:', error);
      res.status(500).json({ message: 'Error checking permissions' });
    }
  };
}