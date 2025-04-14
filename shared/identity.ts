import { z } from "zod";

// Core identity types for the RBAC system
export enum UserRole {
  ADMIN = "admin",
  RISK_MANAGER = "risk_manager",
  TREASURY = "treasury",
  UNDERWRITER = "underwriter",
  LOAN_OFFICER = "loan_officer",
  OPERATIONS = "operations",
  BORROWER = "borrower",
  AUDITOR = "auditor",
  COMPLIANCE_OFFICER = "compliance_officer",
  BOARD_MEMBER = "board_member"
}

// Role hierarchy (higher roles inherit all permissions from lower roles)
export const ROLE_HIERARCHY: Record<UserRole, number> = {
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

// Permission system
export enum Permission {
  // User management
  VIEW_USERS = "view_users",
  CREATE_USERS = "create_users",
  EDIT_USERS = "edit_users",
  DELETE_USERS = "delete_users",
  ASSIGN_ROLES = "assign_roles",
  
  // Borrower management
  VIEW_BORROWERS = "view_borrowers",
  CREATE_BORROWERS = "create_borrowers",
  EDIT_BORROWERS = "edit_borrowers",
  DELETE_BORROWERS = "delete_borrowers",
  
  // Loan management
  VIEW_LOANS = "view_loans",
  CREATE_LOANS = "create_loans",
  EDIT_LOANS = "edit_loans",
  APPROVE_LOANS = "approve_loans",
  REJECT_LOANS = "reject_loans",
  DISBURSE_LOANS = "disburse_loans",
  COLLECT_REPAYMENTS = "collect_repayments",
  
  // Collateral management
  VIEW_COLLATERALS = "view_collaterals",
  CREATE_COLLATERALS = "create_collaterals",
  EDIT_COLLATERALS = "edit_collaterals",
  RELEASE_COLLATERALS = "release_collaterals",
  
  // Warehouse receipts
  VIEW_WAREHOUSE_RECEIPTS = "view_warehouse_receipts",
  CREATE_WAREHOUSE_RECEIPTS = "create_warehouse_receipts",
  EDIT_WAREHOUSE_RECEIPTS = "edit_warehouse_receipts",
  VERIFY_WAREHOUSE_RECEIPTS = "verify_warehouse_receipts",
  
  // Pricing and MTM
  VIEW_PRICING = "view_pricing",
  UPDATE_PRICING = "update_pricing",
  RUN_MTM = "run_mtm",
  
  // Credit lines
  VIEW_CREDIT_LINES = "view_credit_lines",
  CREATE_CREDIT_LINES = "create_credit_lines",
  APPROVE_CREDIT_LINES = "approve_credit_lines",
  MODIFY_CREDIT_LINES = "modify_credit_lines",
  
  // Transactions
  VIEW_TRANSACTIONS = "view_transactions",
  CREATE_TRANSACTIONS = "create_transactions",
  RECONCILE_TRANSACTIONS = "reconcile_transactions",
  
  // Reports
  VIEW_REPORTS = "view_reports",
  CREATE_REPORTS = "create_reports",
  EXPORT_REPORTS = "export_reports",
  
  // Audit logs
  VIEW_AUDIT_LOGS = "view_audit_logs",
  
  // Alerts
  VIEW_ALERTS = "view_alerts",
  CREATE_ALERTS = "create_alerts",
  EDIT_ALERTS = "edit_alerts",
  
  // Finance & Co-Lending
  VIEW_LENDING_PARTNERS = "view_lending_partners",
  CREATE_LENDING_PARTNERS = "create_lending_partners",
  EDIT_LENDING_PARTNERS = "edit_lending_partners",
  
  VIEW_COLENDING_ARRANGEMENTS = "view_colending_arrangements",
  CREATE_COLENDING_ARRANGEMENTS = "create_colending_arrangements",
  EDIT_COLENDING_ARRANGEMENTS = "edit_colending_arrangements",
  
  VIEW_COLENDING_PARTICIPATIONS = "view_colending_participations",
  CREATE_COLENDING_PARTICIPATIONS = "create_colending_participations",
  EDIT_COLENDING_PARTICIPATIONS = "edit_colending_participations",
  DISBURSE_COLENDING_PARTICIPATIONS = "disburse_colending_participations",
  
  // Settings
  VIEW_SETTINGS = "view_settings",
  MODIFY_SETTINGS = "modify_settings",
  
  // Dashboard
  VIEW_DASHBOARD = "view_dashboard",
  
  // System-level permissions
  MANAGE_SYSTEM = "manage_system",
  CONFIG_INTEGRATIONS = "config_integrations",
  
  // Multi-tenant permissions
  VIEW_TENANT_ROLES = "view_tenant_roles",
  MANAGE_ROLES = "manage_roles",
  
  // RBI compliance specific
  MODIFY_COMPLIANCE_SETTINGS = "modify_compliance_settings",
  OVERRIDE_COMPLIANCE_CHECKS = "override_compliance_checks",
  VIEW_REGULATORY_REPORTS = "view_regulatory_reports",
  GENERATE_REGULATORY_REPORTS = "generate_regulatory_reports",
  
  // Approval workflow permissions
  VIEW_APPROVAL_WORKFLOW = "view_approval_workflow",
  CREATE_APPROVAL_WORKFLOW = "create_approval_workflow",
  MANAGE_APPROVAL_WORKFLOW = "manage_approval_workflow"
}

// Role to Permission mapping
export const ROLE_PERMISSIONS: Record<UserRole, Permission[]> = {
  [UserRole.BORROWER]: [
    Permission.VIEW_DASHBOARD,
    Permission.VIEW_LOANS,
    Permission.VIEW_COLLATERALS,
    Permission.VIEW_WAREHOUSE_RECEIPTS,
    Permission.VIEW_TRANSACTIONS,
  ],
  
  [UserRole.LOAN_OFFICER]: [
    // Inherits BORROWER permissions plus:
    Permission.VIEW_BORROWERS,
    Permission.CREATE_BORROWERS,
    Permission.EDIT_BORROWERS,
    Permission.CREATE_LOANS,
    Permission.COLLECT_REPAYMENTS,
    Permission.VIEW_CREDIT_LINES,
    Permission.CREATE_TRANSACTIONS,
    Permission.VIEW_REPORTS,
  ],
  
  [UserRole.OPERATIONS]: [
    // Inherits LOAN_OFFICER permissions plus:
    Permission.DISBURSE_LOANS,
    Permission.RECONCILE_TRANSACTIONS,
    Permission.VIEW_COLENDING_PARTICIPATIONS,
  ],
  
  [UserRole.UNDERWRITER]: [
    // Inherits OPERATIONS permissions plus:
    Permission.APPROVE_LOANS,
    Permission.REJECT_LOANS,
    Permission.VIEW_PRICING,
    Permission.RUN_MTM,
    Permission.VERIFY_WAREHOUSE_RECEIPTS,
    Permission.CREATE_CREDIT_LINES,
    Permission.CREATE_REPORTS,
    Permission.EXPORT_REPORTS,
    Permission.VIEW_APPROVAL_WORKFLOW,
  ],
  
  [UserRole.AUDITOR]: [
    // Special role with specific permissions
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
  
  [UserRole.COMPLIANCE_OFFICER]: [
    // Inherits AUDITOR permissions plus:
    Permission.VIEW_SETTINGS,
    Permission.MODIFY_COMPLIANCE_SETTINGS,
    Permission.GENERATE_REGULATORY_REPORTS,
  ],
  
  [UserRole.TREASURY]: [
    // Special role with finance focus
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
  
  [UserRole.RISK_MANAGER]: [
    // Inherits UNDERWRITER permissions plus:
    Permission.UPDATE_PRICING,
    Permission.APPROVE_CREDIT_LINES,
    Permission.VIEW_LENDING_PARTNERS,
    Permission.CREATE_LENDING_PARTNERS,
    Permission.EDIT_LENDING_PARTNERS,
    Permission.VIEW_COLENDING_ARRANGEMENTS,
    Permission.CREATE_COLENDING_ARRANGEMENTS,
    Permission.EDIT_COLENDING_ARRANGEMENTS,
    Permission.OVERRIDE_COMPLIANCE_CHECKS,
    Permission.VIEW_REGULATORY_REPORTS,
    Permission.CREATE_APPROVAL_WORKFLOW,
    Permission.MANAGE_APPROVAL_WORKFLOW,
  ],
  
  [UserRole.BOARD_MEMBER]: [
    // Limited view-only role with high-level access
    Permission.VIEW_DASHBOARD,
    Permission.VIEW_REPORTS,
    Permission.VIEW_REGULATORY_REPORTS,
    Permission.EXPORT_REPORTS,
    Permission.VIEW_LENDING_PARTNERS,
    Permission.VIEW_COLENDING_ARRANGEMENTS,
  ],
  
  [UserRole.ADMIN]: [
    // Has all permissions
    ...Object.values(Permission)
  ]
};

// User identity schema 
export const identitySchema = z.object({
  id: z.number(),
  username: z.string().min(3).max(50),
  fullName: z.string(),
  email: z.string().email().optional(),
  phone: z.string().optional(),
  role: z.nativeEnum(UserRole),
  status: z.enum(["active", "inactive", "locked", "pending"]).default("active"),
  passwordResetRequired: z.boolean().default(false),
  lastLogin: z.date().optional(),
  createdAt: z.date(),
  updatedAt: z.date().optional(),
  permissions: z.array(z.nativeEnum(Permission)).optional(),
  department: z.string().optional(),
  employeeId: z.string().optional(),
  twoFactorEnabled: z.boolean().default(false),
  failedLoginAttempts: z.number().default(0),
  passwordExpiryDate: z.date().optional(),
  customAttributes: z.record(z.string(), z.any()).optional(),
});

export type Identity = z.infer<typeof identitySchema>;

// Create user schema - for registration
export const createIdentitySchema = identitySchema.omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  lastLogin: true,
  failedLoginAttempts: true,
  passwordExpiryDate: true
}).extend({
  password: z.string().min(8),
  confirmPassword: z.string().min(8)
}).refine(data => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"]
});

export type CreateIdentity = z.infer<typeof createIdentitySchema>;

// Helper functions for permission checking
export function hasRole(userRole: UserRole, requiredRole: UserRole): boolean {
  return ROLE_HIERARCHY[userRole] >= ROLE_HIERARCHY[requiredRole];
}

export function hasPermission(
  userRole: UserRole, 
  requiredPermission: Permission,
  extraPermissions?: Permission[]
): boolean {
  // Direct role-based check
  const rolePermissions = ROLE_PERMISSIONS[userRole];
  if (rolePermissions.includes(requiredPermission)) {
    return true;
  }
  
  // Check extra permissions if provided
  if (extraPermissions && extraPermissions.includes(requiredPermission)) {
    return true;
  }
  
  // Hierarchical check for admin roles
  if (userRole === UserRole.ADMIN) {
    return true;
  }
  
  return false;
}

// Get all effective permissions for a role including hierarchy
export function getEffectivePermissions(role: UserRole): Permission[] {
  const allPermissions = new Set<Permission>();
  
  // Get direct permissions
  ROLE_PERMISSIONS[role].forEach(permission => {
    allPermissions.add(permission);
  });
  
  // Add inherited permissions from roles lower in hierarchy
  Object.entries(ROLE_HIERARCHY).forEach(([otherRole, level]) => {
    if (
      level < ROLE_HIERARCHY[role] && // Lower in hierarchy
      otherRole in ROLE_PERMISSIONS
    ) {
      ROLE_PERMISSIONS[otherRole as UserRole].forEach(permission => {
        allPermissions.add(permission);
      });
    }
  });
  
  return Array.from(allPermissions);
}

// Define user session data structure
export interface UserSession {
  id: number;
  username: string;
  fullName: string;
  role: UserRole;
  permissions: Permission[];
  lastActivity: Date;
  ipAddress: string;
  userAgent: string;
}

// Define authentication params
export interface AuthParams {
  username: string;
  password: string;
  rememberMe?: boolean;
}

// Two-factor authentication structures
export interface TwoFactorSetupInfo {
  secret: string;
  qrCodeUrl: string;
}

export interface TwoFactorVerifyParams {
  userId: number;
  token: string;
}

// Define password policy
export const PASSWORD_POLICY = {
  minLength: 8,
  requireUppercase: true,
  requireLowercase: true,
  requireNumbers: true,
  requireSpecialChars: true,
  expiryDays: 90,
  preventReuse: 5,
  maxFailedAttempts: 5,
  lockoutDurationMinutes: 30
};

// Password policy validation function
export function validatePasswordStrength(password: string): { 
  valid: boolean;
  errors: string[];
} {
  const errors: string[] = [];
  
  if (password.length < PASSWORD_POLICY.minLength) {
    errors.push(`Password must be at least ${PASSWORD_POLICY.minLength} characters long`);
  }
  
  if (PASSWORD_POLICY.requireUppercase && !/[A-Z]/.test(password)) {
    errors.push('Password must contain at least one uppercase letter');
  }
  
  if (PASSWORD_POLICY.requireLowercase && !/[a-z]/.test(password)) {
    errors.push('Password must contain at least one lowercase letter');
  }
  
  if (PASSWORD_POLICY.requireNumbers && !/[0-9]/.test(password)) {
    errors.push('Password must contain at least one number');
  }
  
  if (PASSWORD_POLICY.requireSpecialChars && !/[^A-Za-z0-9]/.test(password)) {
    errors.push('Password must contain at least one special character');
  }
  
  return {
    valid: errors.length === 0,
    errors
  };
}

// Activity tracking for audit
export enum ActivityType {
  LOGIN = "login",
  LOGOUT = "logout",
  FAILED_LOGIN = "failed_login",
  PASSWORD_CHANGE = "password_change",
  ROLE_CHANGE = "role_change",
  USER_CREATION = "user_creation",
  USER_MODIFICATION = "user_modification",
  TWO_FACTOR_SETUP = "two_factor_setup",
  TWO_FACTOR_DISABLE = "two_factor_disable",
  PERMISSION_OVERRIDE = "permission_override",
  SESSION_EXPIRY = "session_expiry",
  ACCOUNT_LOCKOUT = "account_lockout",
  ACCOUNT_UNLOCK = "account_unlock",
  EXPORT_DATA = "export_data",
  
  // Data operation activities
  CREATE = "create",
  READ = "read",
  UPDATE = "update",
  DELETE = "delete",
  VERIFY = "verify",
  APPROVE = "approve",
  REJECT = "reject",
  DISBURSE = "disburse",
  REPAY = "repay",
  RECONCILE = "reconcile",
  
  // Webhook related activities
  WEBHOOK_CREATED = "webhook_created",
  WEBHOOK_UPDATED = "webhook_updated",
  WEBHOOK_DELETED = "webhook_deleted",
  WEBHOOK_TRIGGERED = "webhook_triggered"
}

export interface ActivityLog {
  userId: number;
  activityType: ActivityType;
  timestamp: Date;
  ipAddress: string;
  userAgent: string;
  details?: Record<string, any>;
  success: boolean;
}

// Define API resources for access control
export enum ApiResource {
  USERS = "users",
  BORROWERS = "borrowers",
  LOANS = "loans",
  COLLATERALS = "collaterals",
  WAREHOUSE_RECEIPTS = "warehouse_receipts",
  CREDIT_LINES = "credit_lines",
  TRANSACTIONS = "transactions",
  REPORTS = "reports",
  AUDIT_LOGS = "audit_logs",
  ALERTS = "alerts",
  SETTINGS = "settings",
  DASHBOARD = "dashboard",
  PRICING = "pricing",
  LENDING_PARTNERS = "lending_partners",
  COLENDING_ARRANGEMENTS = "colending_arrangements",
  COLENDING_PARTICIPATIONS = "colending_participations",
  TENANT_ROLE = "tenant_role",
  TENANT_MODULE = "tenant_module",
  TENANT_PERMISSION = "tenant_permission"
}

// Map permissions to API resources and methods
export const API_ACCESS_MAP: Record<ApiResource, Record<string, Permission | undefined>> = {
  [ApiResource.TENANT_ROLE]: {
    GET: Permission.VIEW_TENANT_ROLES,
    POST: Permission.MANAGE_ROLES,
    PATCH: Permission.MANAGE_ROLES,
    DELETE: Permission.MANAGE_ROLES
  },
  [ApiResource.TENANT_MODULE]: {
    GET: Permission.VIEW_SETTINGS,
    POST: Permission.MANAGE_SYSTEM,
    PATCH: Permission.MANAGE_SYSTEM,
    DELETE: undefined
  },
  [ApiResource.TENANT_PERMISSION]: {
    GET: Permission.VIEW_SETTINGS,
    POST: Permission.MANAGE_SYSTEM,
    PATCH: Permission.MANAGE_SYSTEM,
    DELETE: undefined
  },
  [ApiResource.USERS]: {
    GET: Permission.VIEW_USERS,
    POST: Permission.CREATE_USERS,
    PATCH: Permission.EDIT_USERS,
    DELETE: Permission.DELETE_USERS
  },
  [ApiResource.BORROWERS]: {
    GET: Permission.VIEW_BORROWERS,
    POST: Permission.CREATE_BORROWERS,
    PATCH: Permission.EDIT_BORROWERS,
    DELETE: Permission.DELETE_BORROWERS
  },
  [ApiResource.LOANS]: {
    GET: Permission.VIEW_LOANS,
    POST: Permission.CREATE_LOANS,
    PATCH: Permission.EDIT_LOANS,
    DELETE: undefined // Loans should not be deletable
  },
  [ApiResource.COLLATERALS]: {
    GET: Permission.VIEW_COLLATERALS,
    POST: Permission.CREATE_COLLATERALS,
    PATCH: Permission.EDIT_COLLATERALS,
    DELETE: undefined // Collaterals should be released, not deleted
  },
  [ApiResource.WAREHOUSE_RECEIPTS]: {
    GET: Permission.VIEW_WAREHOUSE_RECEIPTS,
    POST: Permission.CREATE_WAREHOUSE_RECEIPTS,
    PATCH: Permission.EDIT_WAREHOUSE_RECEIPTS,
    DELETE: undefined // Warehouse receipts should not be deletable
  },
  [ApiResource.CREDIT_LINES]: {
    GET: Permission.VIEW_CREDIT_LINES,
    POST: Permission.CREATE_CREDIT_LINES,
    PATCH: Permission.MODIFY_CREDIT_LINES,
    DELETE: undefined // Credit lines should be closed, not deleted
  },
  [ApiResource.TRANSACTIONS]: {
    GET: Permission.VIEW_TRANSACTIONS,
    POST: Permission.CREATE_TRANSACTIONS,
    PATCH: Permission.RECONCILE_TRANSACTIONS,
    DELETE: undefined // Transactions should not be deletable
  },
  [ApiResource.REPORTS]: {
    GET: Permission.VIEW_REPORTS,
    POST: Permission.CREATE_REPORTS,
    PATCH: undefined,
    DELETE: undefined
  },
  [ApiResource.AUDIT_LOGS]: {
    GET: Permission.VIEW_AUDIT_LOGS,
    POST: undefined, // Audit logs are created automatically
    PATCH: undefined, // Audit logs should not be editable
    DELETE: undefined // Audit logs should not be deletable
  },
  [ApiResource.ALERTS]: {
    GET: Permission.VIEW_ALERTS,
    POST: Permission.CREATE_ALERTS,
    PATCH: Permission.EDIT_ALERTS,
    DELETE: undefined // Alerts should not be deletable
  },
  [ApiResource.SETTINGS]: {
    GET: Permission.VIEW_SETTINGS,
    POST: Permission.MODIFY_SETTINGS,
    PATCH: Permission.MODIFY_SETTINGS,
    DELETE: undefined
  },
  [ApiResource.DASHBOARD]: {
    GET: Permission.VIEW_DASHBOARD,
    POST: undefined,
    PATCH: undefined,
    DELETE: undefined
  },
  [ApiResource.PRICING]: {
    GET: Permission.VIEW_PRICING,
    POST: Permission.UPDATE_PRICING,
    PATCH: Permission.UPDATE_PRICING,
    DELETE: undefined
  },
  [ApiResource.LENDING_PARTNERS]: {
    GET: Permission.VIEW_LENDING_PARTNERS,
    POST: Permission.CREATE_LENDING_PARTNERS,
    PATCH: Permission.EDIT_LENDING_PARTNERS,
    DELETE: undefined // Partners should be deactivated, not deleted
  },
  [ApiResource.COLENDING_ARRANGEMENTS]: {
    GET: Permission.VIEW_COLENDING_ARRANGEMENTS,
    POST: Permission.CREATE_COLENDING_ARRANGEMENTS,
    PATCH: Permission.EDIT_COLENDING_ARRANGEMENTS,
    DELETE: undefined // Arrangements should be terminated, not deleted
  },
  [ApiResource.COLENDING_PARTICIPATIONS]: {
    GET: Permission.VIEW_COLENDING_PARTICIPATIONS,
    POST: Permission.CREATE_COLENDING_PARTICIPATIONS,
    PATCH: Permission.EDIT_COLENDING_PARTICIPATIONS,
    DELETE: undefined, // Participations should not be deletable
    DISBURSE: Permission.DISBURSE_COLENDING_PARTICIPATIONS
  }
};

// Function to check if user can access API resource
export function canAccessResource(
  userRole: UserRole,
  resource: ApiResource,
  method: string,
  extraPermissions?: Permission[]
): boolean {
  const requiredPermission = API_ACCESS_MAP[resource][method];
  
  if (!requiredPermission) {
    return false; // Method not allowed for this resource
  }
  
  return hasPermission(userRole, requiredPermission, extraPermissions);
}