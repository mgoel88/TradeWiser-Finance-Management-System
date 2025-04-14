import { Request, Response, NextFunction } from 'express';
import { SessionData } from 'express-session';

// Extend SessionData with our custom fields
declare module 'express-session' {
  interface SessionData {
    tenantId?: number;
    tenantCode?: string;
  }
}
import { storage } from '../storage';

/**
 * Middleware to load tenant context and information
 * Enhances request object with tenant-specific data
 */
export async function loadTenantContext(req: Request, res: Response, next: NextFunction) {
  // Skip if not authenticated - check if user object exists instead of using isAuthenticated()
  if (!req.user || !req.user.tenantId) {
    return next();
  }

  try {
    // Load tenant information
    const tenant = await storage.getTenant(req.user.tenantId);
    
    if (tenant) {
      // Add tenant to request object for easy access
      (req as any).tenant = tenant;
      
      // Store tenant information in session for persistence
      if (req.session) {
        req.session.tenantId = tenant.id;
        req.session.tenantCode = tenant.code;
      }
      
      // Load tenant-specific roles if user is not an admin
      if (req.user.role !== 'admin') {
        const tenantRoles = await storage.getTenantRoles(tenant.id);
        (req as any).tenantRoles = tenantRoles;
      }
      
      // Load tenant-specific permissions if they exist
      if (req.user.customPermissions) {
        try {
          const customPerms = typeof req.user.customPermissions === 'string'
            ? JSON.parse(req.user.customPermissions)
            : req.user.customPermissions;
            
          (req as any).tenantPermissions = customPerms;
        } catch (e) {
          console.error('Error parsing custom permissions:', e);
          (req as any).tenantPermissions = [];
        }
      } else {
        (req as any).tenantPermissions = [];
      }
      
      // Load tenant modules configuration if the feature is available
      try {
        const tenantModules = await storage.getTenantModules(tenant.id);
        (req as any).tenantModules = tenantModules;
      } catch (moduleError) {
        // If tenant_modules table doesn't exist yet, use modules from tenant.allowedModules
        console.log('Tenant modules table not found, using allowedModules from tenant');
        if (tenant.allowedModules && Array.isArray(tenant.allowedModules)) {
          (req as any).tenantModules = tenant.allowedModules.map(moduleName => ({
            moduleName,
            displayName: moduleName.charAt(0).toUpperCase() + moduleName.slice(1),
            enabled: true
          }));
        } else {
          (req as any).tenantModules = []; // Default to empty array if no modules defined
        }
      }
    }
  } catch (error) {
    console.error('Error loading tenant context:', error);
    // Don't fail the request, just continue without tenant context
  }
  
  next();
}

/**
 * Gets active tenant modules for the current tenant
 * @param req Express request object
 * @returns Array of active modules or empty array if not available
 */
export function getActiveTenantModules(req: Request): string[] {
  if (!(req as any).tenantModules) {
    return [];
  }
  
  return (req as any).tenantModules
    .filter((module: any) => module.enabled)
    .map((module: any) => module.moduleName);
}

/**
 * Checks if a module is enabled for the current tenant
 * @param req Express request object
 * @param moduleName Name of the module to check
 * @returns Boolean indicating if module is enabled
 */
export function isModuleEnabled(req: Request, moduleName: string): boolean {
  const activeModules = getActiveTenantModules(req);
  return activeModules.includes(moduleName);
}

/**
 * Middleware to ensure a specific module is enabled for the tenant
 * @param moduleName Name of the required module
 * @returns Middleware function
 */
export function requireModule(moduleName: string) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ message: 'Authentication required' });
    }
    
    // Admin can access all modules
    if (req.user.role === 'admin') {
      return next();
    }
    
    if (!isModuleEnabled(req, moduleName)) {
      return res.status(403).json({ 
        message: `Module "${moduleName}" is not enabled for your tenant`
      });
    }
    
    next();
  };
}