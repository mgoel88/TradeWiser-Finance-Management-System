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
    
    // Admin users have all roles
    if (req.user.role === 'admin') {
      return next();
    }
    
    if (!req.user.tenantId) {
      return res.status(403).json({ message: 'No tenant association found for user' });
    }
    
    try {
      // Get user's tenant role
      if (!req.user.tenantRoleId) {
        return res.status(403).json({ message: 'User has no assigned tenant role' });
      }
      
      const role = await storage.getTenantRole(req.user.tenantRoleId);
      
      if (!role) {
        return res.status(403).json({ message: 'Unable to find assigned tenant role' });
      }
      
      // Check if the role is in the allowed roles list
      if (!roles.includes(role.name)) {
        return res.status(403).json({ 
          message: `Role '${role.name}' does not have permission to access this resource`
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
      // Get user's tenant role permissions
      if (!req.user.tenantRoleId) {
        return res.status(403).json({ message: 'User has no assigned tenant role' });
      }
      
      const role = await storage.getTenantRole(req.user.tenantRoleId);
      
      if (!role) {
        return res.status(403).json({ message: 'Unable to find assigned tenant role' });
      }
      
      // Get permissions for this role
      const tenantPermissions = await storage.getTenantPermissions(req.user.tenantId);
      const rolePermissions = tenantPermissions.filter(p => p.roleId === role.id);
      
      // Check if the user has custom permissions
      const customPermissions = req.user.customPermissions 
        ? JSON.parse(req.user.customPermissions) 
        : [];
      
      // Check if any of the required permissions match the user's permissions
      const hasPermission = permissions.some(permission => {
        // Check role permissions
        if (rolePermissions.some(p => p.permission === permission)) {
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