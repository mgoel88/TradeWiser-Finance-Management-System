import { users, borrowers, warehouseReceipts, commodityPrices, creditLines, loans, loanCollaterals, transactions, interestCalculations, auditLogs, alerts, lendingPartners, coLendingArrangements, coLendingParticipations, tenants, tenantRoles, tenantPermissions, tenantModules, tenantUISettings, tenantApiKeys } from "@shared/schema";
import { type User, type InsertUser, type Borrower, type InsertBorrower, type WarehouseReceipt, type InsertWarehouseReceipt, type CommodityPrice, type InsertCommodityPrice, type CreditLine, type InsertCreditLine, type Loan, type InsertLoan, type LoanCollateral, type InsertLoanCollateral, type Transaction, type InsertTransaction, type InterestCalculation, type InsertInterestCalculation, type AuditLog, type InsertAuditLog, type Alert, type InsertAlert, type LendingPartner, type InsertLendingPartner, type CoLendingArrangement, type InsertCoLendingArrangement, type CoLendingParticipation, type InsertCoLendingParticipation, type Tenant, type InsertTenant, type TenantRole, type InsertTenantRole, type TenantPermission, type InsertTenantPermission, type TenantModule, type InsertTenantModule, type TenantUISetting, type InsertTenantUISetting, type TenantApiKey, type InsertTenantApiKey } from "@shared/schema";
import { db, pool } from "./db";
import { eq, and, desc, gte, lte } from "drizzle-orm";
import * as expressSession from "express-session";
import connectPg from "connect-pg-simple";

const PostgresSessionStore = connectPg(expressSession);

// User session type for session management
export interface UserSession {
  id: number;
  userId: number;
  sessionToken: string;
  ipAddress: string;
  userAgent: string;
  createdAt: Date;
  expiresAt: Date;
  lastActivityAt: Date;
  revokedAt?: Date;
  revokedReason?: string;
}

// Session create params
export interface CreateUserSessionParams {
  userId: number;
  sessionToken: string;
  ipAddress: string;
  userAgent: string;
  expiresAt: Date;
  lastActivityAt: Date;
}

// modify the interface with any CRUD methods
// you might need

export interface IStorage {
  // Session Store
  sessionStore: expressSession.Store;
  
  // User Session Management
  createUserSession(session: CreateUserSessionParams): Promise<UserSession>;
  getUserSession(sessionToken: string): Promise<UserSession | undefined>;
  updateUserSessionActivity(id: number, lastActivityAt: Date): Promise<UserSession | undefined>;
  invalidateUserSession(sessionId: string, reason: string): Promise<void>;
  invalidateAllUserSessions(userId: number, reason: string): Promise<void>;
  
  // Tenant Management
  getTenant(id: number): Promise<Tenant | undefined>;
  getTenantByCode(code: string): Promise<Tenant | undefined>;
  getAllTenants(): Promise<Tenant[]>;
  createTenant(tenant: InsertTenant): Promise<Tenant>;
  updateTenant(id: number, data: Partial<Tenant>): Promise<Tenant | undefined>;
  
  // Tenant Modules Management
  getTenantModules(tenantId: number): Promise<TenantModule[]>;
  getTenantModule(id: number): Promise<TenantModule | undefined>;
  createTenantModule(module: InsertTenantModule): Promise<TenantModule>;
  updateTenantModule(id: number, data: Partial<TenantModule>): Promise<TenantModule | undefined>;
  
  // Tenant Roles Management
  getTenantRoles(tenantId: number): Promise<TenantRole[]>;
  getTenantRole(id: number): Promise<TenantRole | undefined>;
  getTenantRoleByName(tenantId: number, name: string): Promise<TenantRole | undefined>;
  createTenantRole(role: InsertTenantRole): Promise<TenantRole>;
  updateTenantRole(id: number, data: Partial<TenantRole>): Promise<TenantRole | undefined>;
  deleteTenantRole(id: number): Promise<boolean>;
  getDefaultTenantRole(tenantId: number): Promise<TenantRole | undefined>;
  
  // Tenant Permissions Management
  getTenantPermissions(tenantId: number): Promise<TenantPermission[]>;
  getTenantPermission(id: number): Promise<TenantPermission | undefined>;
  createTenantPermission(permission: InsertTenantPermission): Promise<TenantPermission>;
  
  // User Management
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUsersByTenant(tenantId: number): Promise<User[]>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: number, data: Partial<User>): Promise<User | undefined>;
  getUsersByRole(role: string): Promise<User[]>;
  
  // Borrower Management
  getBorrower(id: number): Promise<Borrower | undefined>;
  getBorrowerByUserId(userId: number): Promise<Borrower | undefined>;
  createBorrower(borrower: InsertBorrower): Promise<Borrower>;
  updateBorrower(id: number, data: Partial<Borrower>): Promise<Borrower | undefined>;
  
  // Warehouse Receipt Management
  getWarehouseReceipt(id: number): Promise<WarehouseReceipt | undefined>;
  getWarehouseReceiptByNumber(receiptNumber: string): Promise<WarehouseReceipt | undefined>;
  getWarehouseReceiptsByBorrowerId(borrowerId: number): Promise<WarehouseReceipt[]>;
  createWarehouseReceipt(warehouseReceipt: InsertWarehouseReceipt): Promise<WarehouseReceipt>;
  updateWarehouseReceipt(id: number, data: Partial<WarehouseReceipt>): Promise<WarehouseReceipt | undefined>;
  
  // Commodity Price Management
  getCommodityPrice(id: number): Promise<CommodityPrice | undefined>;
  getLatestCommodityPrices(): Promise<CommodityPrice[]>;
  getCommodityPriceByNameAndGrade(name: string, grade: string): Promise<CommodityPrice | undefined>;
  createCommodityPrice(commodityPrice: InsertCommodityPrice): Promise<CommodityPrice>;
  
  // Credit Line Management
  getCreditLine(id: number): Promise<CreditLine | undefined>;
  getCreditLinesByBorrowerId(borrowerId: number): Promise<CreditLine[]>;
  createCreditLine(creditLine: InsertCreditLine): Promise<CreditLine>;
  updateCreditLine(id: number, data: Partial<CreditLine>): Promise<CreditLine | undefined>;
  
  // Loan Management
  getLoan(id: number): Promise<Loan | undefined>;
  getLoanByNumber(loanNumber: string): Promise<Loan | undefined>;
  getLoansByBorrowerId(borrowerId: number): Promise<Loan[]>;
  getRecentLoans(limit: number): Promise<Loan[]>;
  createLoan(loan: InsertLoan): Promise<Loan>;
  updateLoan(id: number, data: Partial<Loan>): Promise<Loan | undefined>;
  
  // Loan Collateral Management
  getLoanCollateral(id: number): Promise<LoanCollateral | undefined>;
  getLoanCollateralsByLoanId(loanId: number): Promise<LoanCollateral[]>;
  createLoanCollateral(loanCollateral: InsertLoanCollateral): Promise<LoanCollateral>;
  updateLoanCollateral(id: number, data: Partial<LoanCollateral>): Promise<LoanCollateral | undefined>;
  
  // Transaction Management
  getTransaction(id: number): Promise<Transaction | undefined>;
  getTransactionsByLoanId(loanId: number): Promise<Transaction[]>;
  getRecentTransactions(limit: number): Promise<Transaction[]>;
  createTransaction(transaction: InsertTransaction): Promise<Transaction>;
  updateTransaction(id: number, data: Partial<Transaction>): Promise<Transaction | undefined>;
  
  // Interest Calculation Management
  getInterestCalculation(id: number): Promise<InterestCalculation | undefined>;
  getInterestCalculationsByLoanId(loanId: number): Promise<InterestCalculation[]>;
  createInterestCalculation(interestCalculation: InsertInterestCalculation): Promise<InterestCalculation>;
  updateInterestCalculation(id: number, data: Partial<InterestCalculation>): Promise<InterestCalculation | undefined>;
  
  // Audit Log Management
  createAuditLog(auditLog: InsertAuditLog): Promise<AuditLog>;
  getRecentAuditLogs(limit: number): Promise<AuditLog[]>;
  
  // Alert Management
  getAlert(id: number): Promise<Alert | undefined>;
  getActiveAlerts(): Promise<Alert[]>;
  createAlert(alert: InsertAlert): Promise<Alert>;
  updateAlert(id: number, data: Partial<Alert>): Promise<Alert | undefined>;
  
  // Lending Partner Management
  getLendingPartner(id: number): Promise<LendingPartner | undefined>;
  getLendingPartners(): Promise<LendingPartner[]>;
  createLendingPartner(partner: Partial<LendingPartner>): Promise<LendingPartner>;
  updateLendingPartner(id: number, data: Partial<LendingPartner>): Promise<LendingPartner | undefined>;
  
  // Co-Lending Arrangement Management
  getCoLendingArrangement(id: number): Promise<CoLendingArrangement | undefined>;
  getCoLendingArrangements(): Promise<CoLendingArrangement[]>;
  getCoLendingArrangementsByPartnerId(partnerId: number): Promise<CoLendingArrangement[]>;
  createCoLendingArrangement(arrangement: Partial<CoLendingArrangement>): Promise<CoLendingArrangement>;
  updateCoLendingArrangement(id: number, data: Partial<CoLendingArrangement>): Promise<CoLendingArrangement | undefined>;
  
  // Co-Lending Participation Management
  getCoLendingParticipation(id: number): Promise<CoLendingParticipation | undefined>;
  getCoLendingParticipations(): Promise<CoLendingParticipation[]>;
  getCoLendingParticipationsByLoanId(loanId: number): Promise<CoLendingParticipation[]>;
  getCoLendingParticipationsByArrangementId(arrangementId: number): Promise<CoLendingParticipation[]>;
  createCoLendingParticipation(participation: Partial<CoLendingParticipation>): Promise<CoLendingParticipation>;
  updateCoLendingParticipation(id: number, data: Partial<CoLendingParticipation>): Promise<CoLendingParticipation | undefined>;
}

export class DatabaseStorage implements IStorage {
  sessionStore: expressSession.Store;
  
  constructor() {
    this.sessionStore = new PostgresSessionStore({ 
      pool, 
      createTableIfMissing: true 
    });
  }

  // Tenant Management
  async getTenant(id: number): Promise<Tenant | undefined> {
    try {
      // Use a raw SQL query to ensure we only get columns that actually exist
      const query = `
        SELECT id, name, code, industry, address, contact_email, contact_phone, 
               logo_url, primary_color, active, subscription_tier, subscription_expires_at, 
               custom_settings, created_at, updated_at
        FROM tenants
        WHERE id = $1
      `;
      
      const result = await pool.query(query, [id]);
      
      if (result.rows.length === 0) {
        return undefined;
      }
      
      const dbTenant = result.rows[0];
      
      // Map database column names to camelCase property names
      const tenant = {
        id: dbTenant.id,
        name: dbTenant.name,
        code: dbTenant.code,
        industry: dbTenant.industry,
        address: dbTenant.address,
        contactEmail: dbTenant.contact_email,
        contactPhone: dbTenant.contact_phone,
        logoUrl: dbTenant.logo_url,
        primaryColor: dbTenant.primary_color,
        active: dbTenant.active,
        subscriptionTier: dbTenant.subscription_tier,
        subscriptionExpiresAt: dbTenant.subscription_expires_at,
        customSettings: dbTenant.custom_settings,
        createdAt: dbTenant.created_at,
        updatedAt: dbTenant.updated_at,
        
        // Add missing fields with default values
        category: 'financial',
        faviconUrl: null,
        secondaryColor: '#f59e0b',
        darkMode: false,
        customDomain: null,
        subdomain: dbTenant.code,
        billingCycle: 'monthly',
        maxUsers: 10,
        allowedModules: null,
        featureFlags: null,
        apiAccessEnabled: false,
        onboardingComplete: true
      };
      
      return tenant as any;
    } catch (error) {
      console.error('Error in getTenant:', error);
      return undefined;
    }
  }

  async getTenantByCode(code: string): Promise<Tenant | undefined> {
    try {
      // Use a raw SQL query to ensure we only get columns that actually exist
      const query = `
        SELECT id, name, code, industry, address, contact_email, contact_phone, 
               logo_url, primary_color, active, subscription_tier, subscription_expires_at, 
               custom_settings, created_at, updated_at
        FROM tenants
        WHERE code = $1
      `;
      
      const result = await pool.query(query, [code]);
      
      if (result.rows.length === 0) {
        return undefined;
      }
      
      const dbTenant = result.rows[0];
      
      // Map database column names to camelCase property names
      const tenant = {
        id: dbTenant.id,
        name: dbTenant.name,
        code: dbTenant.code,
        industry: dbTenant.industry,
        address: dbTenant.address,
        contactEmail: dbTenant.contact_email,
        contactPhone: dbTenant.contact_phone,
        logoUrl: dbTenant.logo_url,
        primaryColor: dbTenant.primary_color,
        active: dbTenant.active,
        subscriptionTier: dbTenant.subscription_tier,
        subscriptionExpiresAt: dbTenant.subscription_expires_at,
        customSettings: dbTenant.custom_settings,
        createdAt: dbTenant.created_at,
        updatedAt: dbTenant.updated_at,
        
        // Add missing fields with default values
        category: 'financial',
        faviconUrl: null,
        secondaryColor: '#f59e0b',
        darkMode: false,
        customDomain: null,
        subdomain: dbTenant.code,
        billingCycle: 'monthly',
        maxUsers: 10,
        allowedModules: null,
        featureFlags: null,
        apiAccessEnabled: false,
        onboardingComplete: true
      };
      
      return tenant as any;
    } catch (error) {
      console.error('Error in getTenantByCode:', error);
      return undefined;
    }
  }

  async getAllTenants(): Promise<Tenant[]> {
    try {
      // Use a raw SQL query to ensure we only get columns that actually exist
      const query = `
        SELECT id, name, code, industry, address, contact_email, contact_phone, 
               logo_url, primary_color, active, subscription_tier, subscription_expires_at, 
               custom_settings, created_at, updated_at
        FROM tenants
      `;
      
      const result = await pool.query(query);
      
      // Map database column names to camelCase property names and add missing fields
      return result.rows.map(dbTenant => ({
        id: dbTenant.id,
        name: dbTenant.name,
        code: dbTenant.code,
        industry: dbTenant.industry,
        address: dbTenant.address,
        contactEmail: dbTenant.contact_email,
        contactPhone: dbTenant.contact_phone,
        logoUrl: dbTenant.logo_url,
        primaryColor: dbTenant.primary_color,
        active: dbTenant.active,
        subscriptionTier: dbTenant.subscription_tier,
        subscriptionExpiresAt: dbTenant.subscription_expires_at,
        customSettings: dbTenant.custom_settings,
        createdAt: dbTenant.created_at,
        updatedAt: dbTenant.updated_at,
        
        // Add missing fields with default values
        category: 'financial',
        faviconUrl: null,
        secondaryColor: '#f59e0b',
        darkMode: false,
        customDomain: null,
        subdomain: dbTenant.code,
        billingCycle: 'monthly',
        maxUsers: 10,
        allowedModules: null,
        featureFlags: null,
        apiAccessEnabled: false,
        onboardingComplete: true
      })) as any[];
    } catch (error) {
      console.error('Error in getAllTenants:', error);
      return [];
    }
  }

  async createTenant(insertTenant: InsertTenant): Promise<Tenant> {
    try {
      // Filter out properties that don't exist in the database schema
      const {
        category, faviconUrl, secondaryColor, darkMode, customDomain, 
        subdomain, billingCycle, maxUsers, allowedModules, featureFlags, 
        apiAccessEnabled, onboardingComplete, ...validData
      } = insertTenant as any;
      
      // Ensure these fields have snake_case names in the SQL query
      const query = `
        INSERT INTO tenants (
          name, code, industry, address, contact_email, contact_phone,
          logo_url, primary_color, active, subscription_tier, 
          subscription_expires_at, custom_settings
        ) 
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
        RETURNING id, name, code, industry, address, contact_email, contact_phone, 
                 logo_url, primary_color, active, subscription_tier, 
                 subscription_expires_at, custom_settings, created_at, updated_at
      `;
      
      const values = [
        validData.name, 
        validData.code, 
        validData.industry, 
        validData.address, 
        validData.contactEmail, 
        validData.contactPhone,
        validData.logoUrl, 
        validData.primaryColor, 
        validData.active === undefined ? true : validData.active, 
        validData.subscriptionTier, 
        validData.subscriptionExpiresAt,
        validData.customSettings || {}
      ];
      
      const result = await pool.query(query, values);
      const dbTenant = result.rows[0];
      
      // Map database column names to camelCase property names
      const tenant = {
        id: dbTenant.id,
        name: dbTenant.name,
        code: dbTenant.code,
        industry: dbTenant.industry,
        address: dbTenant.address,
        contactEmail: dbTenant.contact_email,
        contactPhone: dbTenant.contact_phone,
        logoUrl: dbTenant.logo_url,
        primaryColor: dbTenant.primary_color,
        active: dbTenant.active,
        subscriptionTier: dbTenant.subscription_tier,
        subscriptionExpiresAt: dbTenant.subscription_expires_at,
        customSettings: dbTenant.custom_settings,
        createdAt: dbTenant.created_at,
        updatedAt: dbTenant.updated_at,
        
        // Add missing fields with default/provided values
        category: category || 'financial',
        faviconUrl: faviconUrl || null,
        secondaryColor: secondaryColor || '#f59e0b',
        darkMode: darkMode || false,
        customDomain: customDomain || null,
        subdomain: subdomain || dbTenant.code,
        billingCycle: billingCycle || 'monthly',
        maxUsers: maxUsers || 10,
        allowedModules: allowedModules || null,
        featureFlags: featureFlags || null,
        apiAccessEnabled: apiAccessEnabled || false,
        onboardingComplete: onboardingComplete || true
      };
      
      return tenant as any;
    } catch (error) {
      console.error('Error in createTenant:', error);
      throw error;
    }
  }

  async updateTenant(id: number, data: Partial<Tenant>): Promise<Tenant | undefined> {
    try {
      // Filter out properties that don't exist in the database schema
      const {
        category, faviconUrl, secondaryColor, darkMode, customDomain, 
        subdomain, billingCycle, maxUsers, allowedModules, featureFlags, 
        apiAccessEnabled, onboardingComplete, ...validData
      } = data as any;
      
      // Build the SET clause dynamically based on provided fields
      const setClauses = [];
      const values = [id]; // First parameter is the ID
      let paramIndex = 2; // Start at 2 since $1 is already the ID
      
      if (validData.name !== undefined) {
        setClauses.push(`name = $${paramIndex++}`);
        values.push(validData.name);
      }
      
      if (validData.code !== undefined) {
        setClauses.push(`code = $${paramIndex++}`);
        values.push(validData.code);
      }
      
      if (validData.industry !== undefined) {
        setClauses.push(`industry = $${paramIndex++}`);
        values.push(validData.industry);
      }
      
      if (validData.address !== undefined) {
        setClauses.push(`address = $${paramIndex++}`);
        values.push(validData.address);
      }
      
      if (validData.contactEmail !== undefined) {
        setClauses.push(`contact_email = $${paramIndex++}`);
        values.push(validData.contactEmail);
      }
      
      if (validData.contactPhone !== undefined) {
        setClauses.push(`contact_phone = $${paramIndex++}`);
        values.push(validData.contactPhone);
      }
      
      if (validData.logoUrl !== undefined) {
        setClauses.push(`logo_url = $${paramIndex++}`);
        values.push(validData.logoUrl);
      }
      
      if (validData.primaryColor !== undefined) {
        setClauses.push(`primary_color = $${paramIndex++}`);
        values.push(validData.primaryColor);
      }
      
      if (validData.active !== undefined) {
        setClauses.push(`active = $${paramIndex++}`);
        values.push(validData.active);
      }
      
      if (validData.subscriptionTier !== undefined) {
        setClauses.push(`subscription_tier = $${paramIndex++}`);
        values.push(validData.subscriptionTier);
      }
      
      if (validData.subscriptionExpiresAt !== undefined) {
        setClauses.push(`subscription_expires_at = $${paramIndex++}`);
        values.push(validData.subscriptionExpiresAt);
      }
      
      if (validData.customSettings !== undefined) {
        setClauses.push(`custom_settings = $${paramIndex++}`);
        values.push(validData.customSettings);
      }
      
      // Only proceed if there are fields to update
      if (setClauses.length === 0) {
        // No fields to update, fetch the current tenant
        return await this.getTenant(id);
      }
      
      // Construct the full query
      const query = `
        UPDATE tenants 
        SET ${setClauses.join(', ')}, updated_at = NOW()
        WHERE id = $1
        RETURNING id, name, code, industry, address, contact_email, contact_phone, 
                 logo_url, primary_color, active, subscription_tier, 
                 subscription_expires_at, custom_settings, created_at, updated_at
      `;
      
      const result = await pool.query(query, values);
      
      if (result.rows.length === 0) {
        return undefined;
      }
      
      const dbTenant = result.rows[0];
      
      // Map database column names to camelCase property names
      const tenant = {
        id: dbTenant.id,
        name: dbTenant.name,
        code: dbTenant.code,
        industry: dbTenant.industry,
        address: dbTenant.address,
        contactEmail: dbTenant.contact_email,
        contactPhone: dbTenant.contact_phone,
        logoUrl: dbTenant.logo_url,
        primaryColor: dbTenant.primary_color,
        active: dbTenant.active,
        subscriptionTier: dbTenant.subscription_tier,
        subscriptionExpiresAt: dbTenant.subscription_expires_at,
        customSettings: dbTenant.custom_settings,
        createdAt: dbTenant.created_at,
        updatedAt: dbTenant.updated_at,
        
        // Add missing fields with default/provided values
        category: category || 'financial',
        faviconUrl: faviconUrl || null,
        secondaryColor: secondaryColor || '#f59e0b',
        darkMode: darkMode || false,
        customDomain: customDomain || null,
        subdomain: subdomain || dbTenant.code,
        billingCycle: billingCycle || 'monthly',
        maxUsers: maxUsers || 10,
        allowedModules: allowedModules || null,
        featureFlags: featureFlags || null,
        apiAccessEnabled: apiAccessEnabled || false,
        onboardingComplete: onboardingComplete || true
      };
      
      return tenant as any;
    } catch (error) {
      console.error('Error in updateTenant:', error);
      return undefined;
    }
  }
  
  // Tenant Module Management
  async getTenantModules(tenantId: number): Promise<TenantModule[]> {
    return await db.select().from(tenantModules)
      .where(eq(tenantModules.tenantId, tenantId));
  }
  
  async getTenantModule(id: number): Promise<TenantModule | undefined> {
    const [module] = await db.select().from(tenantModules)
      .where(eq(tenantModules.id, id));
    return module;
  }
  
  async createTenantModule(insertModule: InsertTenantModule): Promise<TenantModule> {
    const [module] = await db
      .insert(tenantModules)
      .values(insertModule)
      .returning();
    return module;
  }
  
  async updateTenantModule(id: number, data: Partial<TenantModule>): Promise<TenantModule | undefined> {
    const [module] = await db
      .update(tenantModules)
      .set(data)
      .where(eq(tenantModules.id, id))
      .returning();
    return module;
  }
  
  // Tenant Role Management
  async getTenantRoles(tenantId: number): Promise<TenantRole[]> {
    return await db.select().from(tenantRoles)
      .where(eq(tenantRoles.tenantId, tenantId));
  }
  
  async getTenantRole(id: number): Promise<TenantRole | undefined> {
    const [role] = await db.select().from(tenantRoles)
      .where(eq(tenantRoles.id, id));
    return role;
  }
  
  async getTenantRoleByName(tenantId: number, name: string): Promise<TenantRole | undefined> {
    const [role] = await db.select().from(tenantRoles)
      .where(and(
        eq(tenantRoles.tenantId, tenantId),
        eq(tenantRoles.name, name)
      ));
    return role;
  }
  
  async createTenantRole(data: InsertTenantRole): Promise<TenantRole> {
    const [role] = await db
      .insert(tenantRoles)
      .values(data)
      .returning();
    return role;
  }
  
  async updateTenantRole(id: number, data: Partial<TenantRole>): Promise<TenantRole | undefined> {
    try {
      const [updated] = await db
        .update(tenantRoles)
        .set({
          ...data,
          updatedAt: new Date()
        })
        .where(eq(tenantRoles.id, id))
        .returning();
      return updated;
    } catch (error) {
      console.error('Error updating tenant role:', error);
      return undefined;
    }
  }
  
  async deleteTenantRole(id: number): Promise<boolean> {
    try {
      await db
        .delete(tenantRoles)
        .where(eq(tenantRoles.id, id));
      return true;
    } catch (error) {
      console.error('Error deleting tenant role:', error);
      return false;
    }
  }
  
  async getDefaultTenantRole(tenantId: number): Promise<TenantRole | undefined> {
    try {
      const [role] = await db
        .select()
        .from(tenantRoles)
        .where(and(
          eq(tenantRoles.tenantId, tenantId),
          eq(tenantRoles.isDefault, true)
        ));
      return role;
    } catch (error) {
      console.error('Error getting default tenant role:', error);
      return undefined;
    }
  }
  

  
  // Tenant Permission Management
  async getTenantPermissions(tenantId: number): Promise<TenantPermission[]> {
    return await db.select().from(tenantPermissions)
      .where(eq(tenantPermissions.tenantId, tenantId));
  }
  
  async getTenantPermission(id: number): Promise<TenantPermission | undefined> {
    const [permission] = await db.select().from(tenantPermissions)
      .where(eq(tenantPermissions.id, id));
    return permission;
  }
  
  async createTenantPermission(insertPermission: InsertTenantPermission): Promise<TenantPermission> {
    const [permission] = await db
      .insert(tenantPermissions)
      .values(insertPermission)
      .returning();
    return permission;
  }

  // User Session Management
  async createUserSession(session: CreateUserSessionParams): Promise<UserSession> {
    // Create a new user session record in the database
    const query = `
      INSERT INTO user_sessions (
        user_id, session_token, ip_address, user_agent, 
        expires_at, last_activity_at
      ) 
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *
    `;
    
    const values = [
      session.userId,
      session.sessionToken,
      session.ipAddress,
      session.userAgent,
      session.expiresAt,
      session.lastActivityAt
    ];
    
    const result = await pool.query(query, values);
    return result.rows[0];
  }

  async getUserSession(sessionToken: string): Promise<UserSession | undefined> {
    // Get a user session by token
    const query = `
      SELECT * FROM user_sessions
      WHERE session_token = $1 AND (revoked_at IS NULL OR revoked_at > NOW())
      AND expires_at > NOW()
    `;
    
    const result = await pool.query(query, [sessionToken]);
    return result.rows[0];
  }

  async updateUserSessionActivity(id: number, lastActivityAt: Date): Promise<UserSession | undefined> {
    // Update last activity timestamp
    const query = `
      UPDATE user_sessions
      SET last_activity_at = $2
      WHERE id = $1
      RETURNING *
    `;
    
    const result = await pool.query(query, [id, lastActivityAt]);
    return result.rows[0];
  }

  async invalidateUserSession(sessionId: string, reason: string): Promise<void> {
    // Mark a session as revoked
    const query = `
      UPDATE user_sessions
      SET revoked_at = NOW(), revoked_reason = $2
      WHERE session_token = $1
    `;
    
    await pool.query(query, [sessionId, reason]);
  }

  async invalidateAllUserSessions(userId: number, reason: string): Promise<void> {
    // Mark all sessions for a user as revoked
    const query = `
      UPDATE user_sessions
      SET revoked_at = NOW(), revoked_reason = $2
      WHERE user_id = $1 AND revoked_at IS NULL
    `;
    
    await pool.query(query, [userId, reason]);
  }
  
  // Get all users by role
  async getUsersByRole(role: string): Promise<User[]> {
    return await db.select().from(users).where(eq(users.role, role));
  }

  // Get all users for a specific tenant
  async getUsersByTenant(tenantId: number): Promise<User[]> {
    return await db.select().from(users).where(eq(users.tenantId, tenantId));
  }

  // User Management
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(insertUser)
      .returning();
    return user;
  }

  async updateUser(id: number, data: Partial<User>): Promise<User | undefined> {
    const [user] = await db
      .update(users)
      .set(data)
      .where(eq(users.id, id))
      .returning();
    return user;
  }

  // Borrower Management
  async getBorrower(id: number): Promise<Borrower | undefined> {
    const [borrower] = await db.select().from(borrowers).where(eq(borrowers.id, id));
    return borrower;
  }
  
  async getBorrowerByUserId(userId: number): Promise<Borrower | undefined> {
    const [borrower] = await db.select().from(borrowers).where(eq(borrowers.userId, userId));
    return borrower;
  }
  
  async createBorrower(insertBorrower: InsertBorrower): Promise<Borrower> {
    const [borrower] = await db
      .insert(borrowers)
      .values(insertBorrower)
      .returning();
    return borrower;
  }
  
  async updateBorrower(id: number, data: Partial<Borrower>): Promise<Borrower | undefined> {
    const [borrower] = await db
      .update(borrowers)
      .set(data)
      .where(eq(borrowers.id, id))
      .returning();
    return borrower;
  }

  // Warehouse Receipt Management
  async getWarehouseReceipt(id: number): Promise<WarehouseReceipt | undefined> {
    const [receipt] = await db.select().from(warehouseReceipts).where(eq(warehouseReceipts.id, id));
    return receipt;
  }
  
  async getWarehouseReceiptByNumber(receiptNumber: string): Promise<WarehouseReceipt | undefined> {
    const [receipt] = await db.select().from(warehouseReceipts)
      .where(eq(warehouseReceipts.receiptNumber, receiptNumber));
    return receipt;
  }
  
  async getWarehouseReceiptsByBorrowerId(borrowerId: number): Promise<WarehouseReceipt[]> {
    return await db.select().from(warehouseReceipts)
      .where(eq(warehouseReceipts.borrowerId, borrowerId));
  }
  
  async createWarehouseReceipt(insertWarehouseReceipt: InsertWarehouseReceipt): Promise<WarehouseReceipt> {
    const [receipt] = await db
      .insert(warehouseReceipts)
      .values(insertWarehouseReceipt)
      .returning();
    return receipt;
  }
  
  async updateWarehouseReceipt(id: number, data: Partial<WarehouseReceipt>): Promise<WarehouseReceipt | undefined> {
    const [receipt] = await db
      .update(warehouseReceipts)
      .set(data)
      .where(eq(warehouseReceipts.id, id))
      .returning();
    return receipt;
  }

  // Commodity Price Management
  async getCommodityPrice(id: number): Promise<CommodityPrice | undefined> {
    const [price] = await db.select().from(commodityPrices).where(eq(commodityPrices.id, id));
    return price;
  }
  
  async getLatestCommodityPrices(): Promise<CommodityPrice[]> {
    // Get the latest price for each commodity and grade combination
    const distinctCommodities = await db.select({
      commodityName: commodityPrices.commodityName,
      commodityGrade: commodityPrices.commodityGrade,
    })
    .from(commodityPrices)
    .groupBy(commodityPrices.commodityName, commodityPrices.commodityGrade);
    
    const result: CommodityPrice[] = [];
    
    for (const commodity of distinctCommodities) {
      const [latestPrice] = await db.select()
        .from(commodityPrices)
        .where(
          and(
            eq(commodityPrices.commodityName, commodity.commodityName),
            eq(commodityPrices.commodityGrade, commodity.commodityGrade)
          )
        )
        .orderBy(desc(commodityPrices.priceDate))
        .limit(1);
      
      if (latestPrice) {
        result.push(latestPrice);
      }
    }
    
    return result;
  }
  
  async getCommodityPriceByNameAndGrade(name: string, grade: string): Promise<CommodityPrice | undefined> {
    const [price] = await db.select()
      .from(commodityPrices)
      .where(
        and(
          eq(commodityPrices.commodityName, name),
          eq(commodityPrices.commodityGrade, grade)
        )
      )
      .orderBy(desc(commodityPrices.priceDate))
      .limit(1);
    
    return price;
  }
  
  async createCommodityPrice(insertCommodityPrice: InsertCommodityPrice): Promise<CommodityPrice> {
    const [price] = await db
      .insert(commodityPrices)
      .values(insertCommodityPrice)
      .returning();
    return price;
  }

  // Credit Line Management
  async getCreditLine(id: number): Promise<CreditLine | undefined> {
    const [creditLine] = await db.select().from(creditLines).where(eq(creditLines.id, id));
    return creditLine;
  }
  
  async getCreditLinesByBorrowerId(borrowerId: number): Promise<CreditLine[]> {
    return await db.select().from(creditLines)
      .where(eq(creditLines.borrowerId, borrowerId));
  }
  
  async createCreditLine(insertCreditLine: InsertCreditLine): Promise<CreditLine> {
    const [creditLine] = await db
      .insert(creditLines)
      .values(insertCreditLine)
      .returning();
    return creditLine;
  }
  
  async updateCreditLine(id: number, data: Partial<CreditLine>): Promise<CreditLine | undefined> {
    const [creditLine] = await db
      .update(creditLines)
      .set(data)
      .where(eq(creditLines.id, id))
      .returning();
    return creditLine;
  }

  // Loan Management
  async getLoan(id: number): Promise<Loan | undefined> {
    const [loan] = await db.select().from(loans).where(eq(loans.id, id));
    return loan;
  }
  
  async getLoanByNumber(loanNumber: string): Promise<Loan | undefined> {
    const [loan] = await db.select().from(loans)
      .where(eq(loans.loanNumber, loanNumber));
    return loan;
  }
  
  async getLoansByBorrowerId(borrowerId: number): Promise<Loan[]> {
    return await db.select().from(loans)
      .where(eq(loans.borrowerId, borrowerId));
  }
  
  async getRecentLoans(limit: number): Promise<Loan[]> {
    return await db.select().from(loans)
      .orderBy(desc(loans.createdAt))
      .limit(limit);
  }
  
  async createLoan(insertLoan: InsertLoan): Promise<Loan> {
    const [loan] = await db
      .insert(loans)
      .values(insertLoan)
      .returning();
    return loan;
  }
  
  async updateLoan(id: number, data: Partial<Loan>): Promise<Loan | undefined> {
    const [loan] = await db
      .update(loans)
      .set(data)
      .where(eq(loans.id, id))
      .returning();
    return loan;
  }

  // Loan Collateral Management
  async getLoanCollateral(id: number): Promise<LoanCollateral | undefined> {
    const [collateral] = await db.select().from(loanCollaterals).where(eq(loanCollaterals.id, id));
    return collateral;
  }
  
  async getLoanCollateralsByLoanId(loanId: number): Promise<LoanCollateral[]> {
    return await db.select().from(loanCollaterals)
      .where(eq(loanCollaterals.loanId, loanId));
  }
  
  async createLoanCollateral(insertLoanCollateral: InsertLoanCollateral): Promise<LoanCollateral> {
    const [collateral] = await db
      .insert(loanCollaterals)
      .values(insertLoanCollateral)
      .returning();
    return collateral;
  }
  
  async updateLoanCollateral(id: number, data: Partial<LoanCollateral>): Promise<LoanCollateral | undefined> {
    const [collateral] = await db
      .update(loanCollaterals)
      .set(data)
      .where(eq(loanCollaterals.id, id))
      .returning();
    return collateral;
  }

  // Transaction Management
  async getTransaction(id: number): Promise<Transaction | undefined> {
    const [transaction] = await db.select().from(transactions).where(eq(transactions.id, id));
    return transaction;
  }
  
  async getTransactionsByLoanId(loanId: number): Promise<Transaction[]> {
    return await db.select().from(transactions)
      .where(eq(transactions.loanId, loanId));
  }
  
  async getRecentTransactions(limit: number): Promise<Transaction[]> {
    return await db.select().from(transactions)
      .orderBy(desc(transactions.transactionDate))
      .limit(limit);
  }
  
  async createTransaction(insertTransaction: InsertTransaction): Promise<Transaction> {
    const [transaction] = await db
      .insert(transactions)
      .values(insertTransaction)
      .returning();
    return transaction;
  }
  
  async updateTransaction(id: number, data: Partial<Transaction>): Promise<Transaction | undefined> {
    const [transaction] = await db
      .update(transactions)
      .set(data)
      .where(eq(transactions.id, id))
      .returning();
    return transaction;
  }

  // Interest Calculation Management
  async getInterestCalculation(id: number): Promise<InterestCalculation | undefined> {
    const [calculation] = await db.select().from(interestCalculations).where(eq(interestCalculations.id, id));
    return calculation;
  }
  
  async getInterestCalculationsByLoanId(loanId: number): Promise<InterestCalculation[]> {
    return await db.select().from(interestCalculations)
      .where(eq(interestCalculations.loanId, loanId));
  }
  
  async createInterestCalculation(insertInterestCalculation: InsertInterestCalculation): Promise<InterestCalculation> {
    const [calculation] = await db
      .insert(interestCalculations)
      .values(insertInterestCalculation)
      .returning();
    return calculation;
  }
  
  async updateInterestCalculation(id: number, data: Partial<InterestCalculation>): Promise<InterestCalculation | undefined> {
    const [calculation] = await db
      .update(interestCalculations)
      .set(data)
      .where(eq(interestCalculations.id, id))
      .returning();
    return calculation;
  }

  // Audit Log Management
  async createAuditLog(insertAuditLog: InsertAuditLog): Promise<AuditLog> {
    const [log] = await db
      .insert(auditLogs)
      .values(insertAuditLog)
      .returning();
    return log;
  }
  
  async getRecentAuditLogs(limit: number): Promise<AuditLog[]> {
    return await db.select().from(auditLogs)
      .orderBy(desc(auditLogs.timestamp))
      .limit(limit);
  }

  // Alert Management
  async getAlert(id: number): Promise<Alert | undefined> {
    const [alert] = await db.select().from(alerts).where(eq(alerts.id, id));
    return alert;
  }
  
  async getActiveAlerts(): Promise<Alert[]> {
    return await db.select().from(alerts)
      .where(eq(alerts.status, 'active'))
      .orderBy(desc(alerts.generatedAt));
  }
  
  async createAlert(insertAlert: InsertAlert): Promise<Alert> {
    const [alert] = await db
      .insert(alerts)
      .values(insertAlert)
      .returning();
    return alert;
  }
  
  async updateAlert(id: number, data: Partial<Alert>): Promise<Alert | undefined> {
    const [alert] = await db
      .update(alerts)
      .set(data)
      .where(eq(alerts.id, id))
      .returning();
    return alert;
  }

  // Lending Partner Management
  async getLendingPartner(id: number): Promise<LendingPartner | undefined> {
    const [partner] = await db.select().from(lendingPartners).where(eq(lendingPartners.id, id));
    return partner;
  }
  
  async getLendingPartners(): Promise<LendingPartner[]> {
    return await db.select().from(lendingPartners)
      .orderBy(lendingPartners.name);
  }
  
  async createLendingPartner(partner: Partial<LendingPartner>): Promise<LendingPartner> {
    const [newPartner] = await db
      .insert(lendingPartners)
      .values(partner as any)
      .returning();
    return newPartner;
  }
  
  async updateLendingPartner(id: number, data: Partial<LendingPartner>): Promise<LendingPartner | undefined> {
    const [partner] = await db
      .update(lendingPartners)
      .set(data)
      .where(eq(lendingPartners.id, id))
      .returning();
    return partner;
  }
  
  // Co-Lending Arrangement Management
  async getCoLendingArrangement(id: number): Promise<CoLendingArrangement | undefined> {
    const [arrangement] = await db.select().from(coLendingArrangements).where(eq(coLendingArrangements.id, id));
    return arrangement;
  }
  
  async getCoLendingArrangements(): Promise<CoLendingArrangement[]> {
    return await db.select().from(coLendingArrangements)
      .orderBy(desc(coLendingArrangements.createdAt));
  }
  
  async getCoLendingArrangementsByPartnerId(partnerId: number): Promise<CoLendingArrangement[]> {
    return await db.select().from(coLendingArrangements)
      .where(eq(coLendingArrangements.partnerId, partnerId))
      .orderBy(desc(coLendingArrangements.createdAt));
  }
  
  async createCoLendingArrangement(arrangement: Partial<CoLendingArrangement>): Promise<CoLendingArrangement> {
    const [newArrangement] = await db
      .insert(coLendingArrangements)
      .values(arrangement as any)
      .returning();
    return newArrangement;
  }
  
  async updateCoLendingArrangement(id: number, data: Partial<CoLendingArrangement>): Promise<CoLendingArrangement | undefined> {
    const [arrangement] = await db
      .update(coLendingArrangements)
      .set(data)
      .where(eq(coLendingArrangements.id, id))
      .returning();
    return arrangement;
  }
  
  // Co-Lending Participation Management
  async getCoLendingParticipation(id: number): Promise<CoLendingParticipation | undefined> {
    const [participation] = await db.select().from(coLendingParticipations).where(eq(coLendingParticipations.id, id));
    return participation;
  }
  
  async getCoLendingParticipations(): Promise<CoLendingParticipation[]> {
    return await db.select().from(coLendingParticipations)
      .orderBy(desc(coLendingParticipations.createdAt));
  }
  
  async getCoLendingParticipationsByLoanId(loanId: number): Promise<CoLendingParticipation[]> {
    return await db.select().from(coLendingParticipations)
      .where(eq(coLendingParticipations.loanId, loanId))
      .orderBy(desc(coLendingParticipations.createdAt));
  }
  
  async getCoLendingParticipationsByArrangementId(arrangementId: number): Promise<CoLendingParticipation[]> {
    return await db.select().from(coLendingParticipations)
      .where(eq(coLendingParticipations.arrangementId, arrangementId))
      .orderBy(desc(coLendingParticipations.createdAt));
  }
  
  async createCoLendingParticipation(participation: Partial<CoLendingParticipation>): Promise<CoLendingParticipation> {
    const [newParticipation] = await db
      .insert(coLendingParticipations)
      .values(participation as any)
      .returning();
    return newParticipation;
  }
  
  async updateCoLendingParticipation(id: number, data: Partial<CoLendingParticipation>): Promise<CoLendingParticipation | undefined> {
    const [participation] = await db
      .update(coLendingParticipations)
      .set(data)
      .where(eq(coLendingParticipations.id, id))
      .returning();
    return participation;
  }
}

export const storage = new DatabaseStorage();
