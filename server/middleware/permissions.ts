import { Request, Response, NextFunction } from "express";
import { Permission, hasPermission as checkUserPermission } from "@shared/identity";
import { createAuditLog } from "../services/audit-service";
import { ActivityType } from "@shared/identity";

/**
 * Middleware to check if user has the required permission
 * @param requiredPermissions Array of permissions, any of which grants access
 * @returns Express middleware function
 */
export function checkPermission(requiredPermissions: Permission[]) {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      if (!req.isAuthenticated() || !req.user) {
        return res.status(401).json({ message: "Not authenticated" });
      }

      const user = req.user;
      const hasAccess = requiredPermissions.some(permission => 
        checkUserPermission(user.role, permission, user.permissions)
      );

      if (!hasAccess) {
        // Create audit log for failed permission check
        await createAuditLog({
          userId: user.id,
          activity: ActivityType.PERMISSION_OVERRIDE,
          entityType: "permission",
          entityId: "access_denied",
          details: {
            requiredPermissions,
            route: req.originalUrl,
            method: req.method,
          },
          ipAddress: req.ip,
          userAgent: req.get("user-agent"),
          success: false,
        });

        return res.status(403).json({ 
          message: "Insufficient permissions",
          requiredPermissions,
        });
      }

      next();
    } catch (error) {
      console.error("Error in permission middleware:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  };
}

/**
 * Middleware to check if user has one of the required roles
 * @param requiredRoles Array of roles, any of which grants access
 * @returns Express middleware function
 */
export function hasRole(requiredRoles: string[]) {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      if (!req.isAuthenticated() || !req.user) {
        return res.status(401).json({ message: "Not authenticated" });
      }

      const user = req.user;
      const hasAccess = requiredRoles.includes(user.role);

      if (!hasAccess) {
        // Create audit log for failed role check
        await createAuditLog({
          userId: user.id,
          activity: ActivityType.PERMISSION_OVERRIDE,
          entityType: "role",
          entityId: "access_denied",
          details: {
            requiredRoles,
            userRole: user.role,
            route: req.originalUrl,
            method: req.method,
          },
          ipAddress: req.ip,
          userAgent: req.get("user-agent"),
          success: false,
        });

        return res.status(403).json({ 
          message: "Insufficient role",
          requiredRoles,
          currentRole: user.role,
        });
      }

      next();
    } catch (error) {
      console.error("Error in role middleware:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  };
}