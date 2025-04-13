import { Request, Response, NextFunction } from "express";
import { ApiResource, Permission, UserRole, canAccessResource } from "../../shared/identity";

// Middleware to ensure user is authenticated
export const requireAuth = (req: Request, res: Response, next: NextFunction) => {
  if (!req.isAuthenticated()) {
    return res.status(401).json({ error: "Authentication required" });
  }
  next();
};

// Middleware to check if user has a specific role
export const requireRole = (role: UserRole) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ error: "Authentication required" });
    }

    const userRole = req.user.role as UserRole;
    
    // Check role hierarchy
    if (userRole !== role && !hasHigherRole(userRole, role)) {
      return res.status(403).json({ 
        error: "Insufficient permissions",
        requiredRole: role,
        userRole: userRole
      });
    }
    
    next();
  };
};

// Middleware to check if user has a specific permission
export const requirePermission = (permission: Permission) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ error: "Authentication required" });
    }

    const userRole = req.user.role as UserRole;
    const customPermissions = req.user.customPermissions as Permission[] || [];
    
    if (!hasPermission(userRole, permission, customPermissions)) {
      return res.status(403).json({ 
        error: "Insufficient permissions",
        requiredPermission: permission
      });
    }
    
    next();
  };
};

// Middleware to check if user can access a resource with the current method
export const requireResourceAccess = (resource: ApiResource) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ error: "Authentication required" });
    }

    const userRole = req.user.role as UserRole;
    const method = req.method;
    const customPermissions = req.user.customPermissions as Permission[] || [];
    
    if (!canAccessResource(userRole, resource, method, customPermissions)) {
      return res.status(403).json({ 
        error: "Insufficient permissions for this resource",
        resource,
        method,
        userRole
      });
    }
    
    next();
  };
};

// Middleware to enforce 2FA for sensitive operations if enabled for user
export const require2FA = (req: Request, res: Response, next: NextFunction) => {
  if (!req.isAuthenticated()) {
    return res.status(401).json({ error: "Authentication required" });
  }

  const user = req.user;
  
  // If 2FA is enabled for user but not verified in this session
  if (user.twoFactorEnabled && !req.session.twoFactorVerified) {
    return res.status(403).json({ 
      error: "Two-factor authentication required",
      twoFactorRequired: true
    });
  }
  
  next();
};

// Middleware to log user actions for audit
export const auditAction = (action: string, entityType: string) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    // Store original end method to intercept it later
    const originalEnd = res.end;
    const chunks: Buffer[] = [];
    
    // Override end method to capture response
    res.end = function(chunk?: any, ...args: any[]) {
      if (chunk) {
        chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
      }
      
      // Call original end method
      originalEnd.apply(res, [chunk, ...args]);
      
      // Log action if authenticated
      if (req.isAuthenticated()) {
        try {
          const userId = req.user.id;
          const details = {
            url: req.originalUrl,
            method: req.method,
            params: req.params,
            query: req.query,
            body: req.body, // Sensitive data should be sanitized before logging
            status: res.statusCode,
            success: res.statusCode >= 200 && res.statusCode < 400
          };
          
          // Store audit log - we'll implement this function in routes.ts
          logAuditAction(userId, action, entityType, req.params.id, details);
        } catch (err) {
          console.error("Failed to log audit action:", err);
        }
      }
    };
    
    next();
  };
};

// Helper function to check role hierarchy
function hasHigherRole(userRole: UserRole, requiredRole: UserRole): boolean {
  const roleHierarchy: Record<UserRole, number> = {
    [UserRole.ADMIN]: 100,
    [UserRole.BOARD_MEMBER]: 90,
    [UserRole.RISK_MANAGER]: 80,
    [UserRole.TREASURY]: 70,
    [UserRole.COMPLIANCE_OFFICER]: 60,
    [UserRole.AUDITOR]: 50,
    [UserRole.UNDERWRITER]: 40,
    [UserRole.OPERATIONS]: 30,
    [UserRole.LOAN_OFFICER]: 20,
    [UserRole.BORROWER]: 10
  };
  
  return roleHierarchy[userRole] >= roleHierarchy[requiredRole];
}

// Helper function to check permissions
function hasPermission(
  userRole: UserRole, 
  permission: Permission,
  customPermissions: Permission[] = []
): boolean {
  // Admin has all permissions
  if (userRole === UserRole.ADMIN) {
    return true;
  }
  
  // Check custom permissions
  if (customPermissions.includes(permission)) {
    return true;
  }
  
  // Map of roles to permissions
  const rolePermissionsMap: Record<UserRole, Permission[]> = {
    [UserRole.BOARD_MEMBER]: [
      Permission.VIEW_DASHBOARD,
      Permission.VIEW_REPORTS,
      Permission.VIEW_REGULATORY_REPORTS,
      Permission.EXPORT_REPORTS,
      Permission.VIEW_LENDING_PARTNERS,
      Permission.VIEW_COLENDING_ARRANGEMENTS,
    ],
    [UserRole.RISK_MANAGER]: [
      Permission.VIEW_DASHBOARD,
      Permission.VIEW_BORROWERS,
      Permission.VIEW_LOANS,
      Permission.VIEW_COLLATERALS,
      Permission.VIEW_WAREHOUSE_RECEIPTS,
      Permission.VIEW_TRANSACTIONS,
      Permission.VIEW_CREDIT_LINES,
      Permission.CREATE_CREDIT_LINES,
      Permission.APPROVE_CREDIT_LINES,
      Permission.MODIFY_CREDIT_LINES,
      Permission.VIEW_REPORTS,
      Permission.CREATE_REPORTS,
      Permission.EXPORT_REPORTS,
      Permission.VIEW_PRICING,
      Permission.UPDATE_PRICING,
      Permission.RUN_MTM,
      Permission.VIEW_LENDING_PARTNERS,
      Permission.CREATE_LENDING_PARTNERS,
      Permission.EDIT_LENDING_PARTNERS,
      Permission.VIEW_COLENDING_ARRANGEMENTS,
      Permission.CREATE_COLENDING_ARRANGEMENTS,
      Permission.EDIT_COLENDING_ARRANGEMENTS,
      Permission.OVERRIDE_COMPLIANCE_CHECKS,
      Permission.VIEW_REGULATORY_REPORTS,
    ],
    [UserRole.TREASURY]: [
      Permission.VIEW_DASHBOARD,
      Permission.VIEW_LOANS,
      Permission.VIEW_CREDIT_LINES,
      Permission.APPROVE_CREDIT_LINES,
      Permission.MODIFY_CREDIT_LINES,
      Permission.VIEW_TRANSACTIONS,
      Permission.RECONCILE_TRANSACTIONS,
      Permission.VIEW_REPORTS,
      Permission.EXPORT_REPORTS,
      Permission.VIEW_LENDING_PARTNERS,
      Permission.VIEW_COLENDING_ARRANGEMENTS,
      Permission.CREATE_COLENDING_ARRANGEMENTS,
      Permission.EDIT_COLENDING_ARRANGEMENTS,
      Permission.VIEW_COLENDING_PARTICIPATIONS,
      Permission.CREATE_COLENDING_PARTICIPATIONS,
      Permission.EDIT_COLENDING_PARTICIPATIONS,
    ],
    [UserRole.COMPLIANCE_OFFICER]: [
      Permission.VIEW_DASHBOARD,
      Permission.VIEW_USERS,
      Permission.VIEW_BORROWERS,
      Permission.VIEW_LOANS,
      Permission.VIEW_COLLATERALS,
      Permission.VIEW_WAREHOUSE_RECEIPTS,
      Permission.VIEW_TRANSACTIONS,
      Permission.VIEW_CREDIT_LINES,
      Permission.VIEW_REPORTS,
      Permission.EXPORT_REPORTS,
      Permission.VIEW_AUDIT_LOGS,
      Permission.VIEW_REGULATORY_REPORTS,
      Permission.VIEW_LENDING_PARTNERS,
      Permission.VIEW_COLENDING_ARRANGEMENTS,
      Permission.VIEW_COLENDING_PARTICIPATIONS,
      Permission.VIEW_SETTINGS,
      Permission.MODIFY_COMPLIANCE_SETTINGS,
      Permission.GENERATE_REGULATORY_REPORTS,
    ],
    [UserRole.AUDITOR]: [
      Permission.VIEW_DASHBOARD,
      Permission.VIEW_USERS,
      Permission.VIEW_BORROWERS,
      Permission.VIEW_LOANS,
      Permission.VIEW_COLLATERALS,
      Permission.VIEW_WAREHOUSE_RECEIPTS,
      Permission.VIEW_TRANSACTIONS,
      Permission.VIEW_CREDIT_LINES,
      Permission.VIEW_REPORTS,
      Permission.EXPORT_REPORTS,
      Permission.VIEW_AUDIT_LOGS,
      Permission.VIEW_REGULATORY_REPORTS,
      Permission.VIEW_LENDING_PARTNERS,
      Permission.VIEW_COLENDING_ARRANGEMENTS,
      Permission.VIEW_COLENDING_PARTICIPATIONS,
    ],
    [UserRole.UNDERWRITER]: [
      Permission.VIEW_DASHBOARD,
      Permission.VIEW_BORROWERS,
      Permission.VIEW_LOANS,
      Permission.APPROVE_LOANS,
      Permission.REJECT_LOANS,
      Permission.VIEW_COLLATERALS,
      Permission.VIEW_WAREHOUSE_RECEIPTS,
      Permission.VERIFY_WAREHOUSE_RECEIPTS,
      Permission.VIEW_CREDIT_LINES,
      Permission.CREATE_CREDIT_LINES,
      Permission.VIEW_TRANSACTIONS,
      Permission.VIEW_REPORTS,
      Permission.CREATE_REPORTS,
      Permission.EXPORT_REPORTS,
      Permission.VIEW_PRICING,
      Permission.RUN_MTM,
    ],
    [UserRole.OPERATIONS]: [
      Permission.VIEW_DASHBOARD,
      Permission.VIEW_BORROWERS,
      Permission.VIEW_LOANS,
      Permission.DISBURSE_LOANS,
      Permission.VIEW_COLLATERALS,
      Permission.VIEW_WAREHOUSE_RECEIPTS,
      Permission.VIEW_CREDIT_LINES,
      Permission.VIEW_TRANSACTIONS,
      Permission.CREATE_TRANSACTIONS,
      Permission.RECONCILE_TRANSACTIONS,
      Permission.VIEW_REPORTS,
      Permission.VIEW_COLENDING_PARTICIPATIONS,
    ],
    [UserRole.LOAN_OFFICER]: [
      Permission.VIEW_DASHBOARD,
      Permission.VIEW_BORROWERS,
      Permission.CREATE_BORROWERS,
      Permission.EDIT_BORROWERS,
      Permission.VIEW_LOANS,
      Permission.CREATE_LOANS,
      Permission.COLLECT_REPAYMENTS,
      Permission.VIEW_COLLATERALS,
      Permission.VIEW_WAREHOUSE_RECEIPTS,
      Permission.VIEW_CREDIT_LINES,
      Permission.VIEW_TRANSACTIONS,
      Permission.CREATE_TRANSACTIONS,
      Permission.VIEW_REPORTS,
    ],
    [UserRole.BORROWER]: [
      Permission.VIEW_DASHBOARD,
      Permission.VIEW_LOANS,
      Permission.VIEW_COLLATERALS,
      Permission.VIEW_WAREHOUSE_RECEIPTS,
      Permission.VIEW_TRANSACTIONS,
    ],
  };
  
  // Check if the user's role has this permission
  return rolePermissionsMap[userRole]?.includes(permission) || false;
}

// Log audit action placeholder - implement in routes.ts
async function logAuditAction(
  userId: number, 
  action: string, 
  entityType: string, 
  entityId?: number,
  details?: any
) {
  // This function will be implemented in routes.ts
  // It will save audit logs to the database
  console.log(`Audit log: User ${userId} performed ${action} on ${entityType} ${entityId || ''}`);
}