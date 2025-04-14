import { Request, Response, NextFunction } from "express";
import { UserRole, Permission } from "@shared/identity";

/**
 * Middleware to check if user has specific roles
 * @param roles Array of authorized roles
 * @returns Middleware function
 */
export function hasRole(roles: UserRole[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: "Not authenticated" });
    }

    const userRole = req.user?.role as UserRole;
    
    if (!roles.includes(userRole) && userRole !== UserRole.ADMIN) {
      return res.status(403).json({ message: "Insufficient permissions" });
    }
    
    next();
  };
}

/**
 * Middleware to check if user has specific permissions
 * @param requiredPermissions Array of required permissions
 * @returns Middleware function
 */
export function hasPermission(requiredPermissions: Permission[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: "Not authenticated" });
    }

    // Admin has all permissions by default
    if (req.user?.role === UserRole.ADMIN) {
      return next();
    }

    // If user has custom permissions, check those
    const userPermissions = req.user?.customPermissions as Permission[] || [];
    
    // Check if user has all required permissions
    const hasAllPermissions = requiredPermissions.every(permission => 
      userPermissions.includes(permission)
    );
    
    if (!hasAllPermissions) {
      return res.status(403).json({ message: "Insufficient permissions" });
    }
    
    next();
  };
}