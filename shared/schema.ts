import { pgTable, text, serial, integer, boolean, timestamp, decimal, jsonb, json, foreignKey, uniqueIndex, primaryKey } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { relations } from "drizzle-orm";
import { UserRole, Permission } from "./identity";
import { ApprovalWorkflowType, ApprovalStatus, ApprovalStepStatus } from "./approval-workflow";

// =============================================
// TABLE DEFINITIONS - All table definitions first
// =============================================

// Tenants - Core of the multi-tenant system
export const tenants = pgTable("tenants", {
  id: serial("id").primaryKey(),
  name: text("name").notNull().unique(),
  code: text("code").notNull().unique(), // Used in subdomain/URL path
  industry: text("industry").notNull(), // banking, nbfc, microfinance, etc.
  category: text("category").default("financial"), // For differentiation if we expand beyond financial
  address: text("address").notNull(),
  contactEmail: text("contact_email").notNull(),
  contactPhone: text("contact_phone").notNull(),
  
  // Tenant identity customization
  logoUrl: text("logo_url"),
  faviconUrl: text("favicon_url"),
  primaryColor: text("primary_color").default("#3b82f6"),
  secondaryColor: text("secondary_color").default("#f59e0b"),
  darkMode: boolean("dark_mode").default(false),
  
  // Domain management for whitelabel
  customDomain: text("custom_domain"), // For custom domain setup
  subdomain: text("subdomain").notNull().unique(), // tenant.saasapp.com
  
  // Subscription management
  subscriptionTier: text("subscription_tier").default("standard"), // standard, premium, enterprise
  subscriptionExpiresAt: timestamp("subscription_expires_at"),
  billingCycle: text("billing_cycle").default("monthly"), // monthly, quarterly, annual
  maxUsers: integer("max_users").default(10),
  
  // Tenant configuration & permissions
  allowedModules: jsonb("allowed_modules").default(["core"]), // Array of modules this tenant can access
  featureFlags: jsonb("feature_flags").default({}), // Toggle features per tenant
  apiAccessEnabled: boolean("api_access_enabled").default(false),
  customSettings: jsonb("custom_settings").default({}), // For tenant-specific settings
  dataRetentionDays: integer("data_retention_days").default(365),
  
  // Tenant access control
  active: boolean("active").default(true),
  onboardingComplete: boolean("onboarding_complete").default(false),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at")
});

// User and Authentication
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  fullName: text("full_name").notNull(),
  email: text("email").notNull(),
  phone: text("phone"),
  tenantId: integer("tenant_id").references(() => tenants.id),
  role: text("role").notNull().default("borrower"), // Matches UserRole enum
  status: text("status").notNull().default("active"), // active, inactive, locked, pending
  department: text("department"),
  employeeId: text("employee_id"),
  lastLogin: timestamp("last_login"),
  passwordResetRequired: boolean("password_reset_required").default(false),
  twoFactorEnabled: boolean("two_factor_enabled").default(false),
  twoFactorSecret: text("two_factor_secret"),
  failedLoginAttempts: integer("failed_login_attempts").default(0),
  lockoutUntil: timestamp("lockout_until"),
  passwordExpiryDate: timestamp("password_expiry_date"),
  passwordHistory: jsonb("password_history").default([]),
  customPermissions: jsonb("custom_permissions"), // Additional permissions beyond role
  customAttributes: jsonb("custom_attributes"), // For extensibility
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at")
});

// User Session Tracking
export const userSessions = pgTable("user_sessions", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id),
  sessionToken: text("session_token").notNull().unique(),
  ipAddress: text("ip_address").notNull(),
  userAgent: text("user_agent").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  expiresAt: timestamp("expires_at").notNull(),
  lastActivityAt: timestamp("last_activity_at").notNull(),
  revokedAt: timestamp("revoked_at"),
  revokedReason: text("revoked_reason")
});

// Borrower Profile
export const borrowers = pgTable("borrowers", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id),
  borrowerType: text("borrower_type").notNull(), // Individual, FPO, Company, etc.
  kycStatus: text("kyc_status").notNull().default("pending"), // pending, completed, rejected
  panNumber: text("pan_number"),
  gstNumber: text("gst_number"),
  aadhaarNumber: text("aadhaar_number"),
  address: text("address"),
  creditScore: integer("credit_score"),
  approvalStatus: text("approval_status").notNull().default("pending"), // pending, approved, rejected
});

// Warehouse Receipts (Collateral)
export const warehouseReceipts = pgTable("warehouse_receipts", {
  id: serial("id").primaryKey(),
  receiptNumber: text("receipt_number").notNull().unique(),
  warehouseName: text("warehouse_name").notNull(),
  warehouseLocation: text("warehouse_location").notNull(),
  commodityName: text("commodity_name").notNull(),
  commodityGrade: text("commodity_grade").notNull(),
  quantity: decimal("quantity", { precision: 10, scale: 2 }).notNull(),
  unitOfMeasure: text("unit_of_measure").notNull().default("MT"), // MT, Quintal, etc.
  depositDate: timestamp("deposit_date").notNull(),
  expiryDate: timestamp("expiry_date").notNull(),
  currentValue: decimal("current_value", { precision: 10, scale: 2 }).notNull(),
  valuationDate: timestamp("valuation_date").notNull(),
  lienStatus: text("lien_status").notNull().default("unlocked"), // unlocked, partial_lien, full_lien
  borrowerId: integer("borrower_id").notNull().references(() => borrowers.id),
  verificationStatus: text("verification_status").notNull().default("pending"), // pending, verified, rejected
  verifiedAt: timestamp("verified_at"),
  verifiedBy: integer("verified_by").references(() => users.id),
  verificationMethod: text("verification_method"), // physical, blockchain, qr_code, etc.
  
  // Blockchain verification fields
  blockchainVerified: boolean("blockchain_verified").default(false),
  blockchainVerificationDate: timestamp("blockchain_verification_date"),
  blockchainTransactionHash: text("blockchain_transaction_hash"),
  blockchainNetworkId: text("blockchain_network_id"),
  
  createdAt: timestamp("created_at").defaultNow(),
  qualityParameters: json("quality_parameters"),
});

// Commodity Prices
export const commodityPrices = pgTable("commodity_prices", {
  id: serial("id").primaryKey(),
  commodityName: text("commodity_name").notNull(),
  commodityGrade: text("commodity_grade").notNull(),
  price: decimal("price", { precision: 10, scale: 2 }).notNull(),
  priceDate: timestamp("price_date").notNull(),
  source: text("source").notNull(), // API source or manual entry
  priceChange: decimal("price_change", { precision: 10, scale: 2 }),
  priceChangePercentage: decimal("price_change_percentage", { precision: 5, scale: 2 }),
});

// Credit Lines
export const creditLines = pgTable("credit_lines", {
  id: serial("id").primaryKey(),
  borrowerId: integer("borrower_id").notNull().references(() => borrowers.id),
  sanctionedLimit: decimal("sanctioned_limit", { precision: 10, scale: 2 }).notNull(),
  availableLimit: decimal("available_limit", { precision: 10, scale: 2 }).notNull(),
  interestRate: decimal("interest_rate", { precision: 5, scale: 2 }).notNull(),
  interestType: text("interest_type").notNull().default("floating"), // fixed, floating
  processsingFeePercent: decimal("processing_fee_percent", { precision: 5, scale: 2 }),
  sanctionDate: timestamp("sanction_date").notNull(),
  expiryDate: timestamp("expiry_date").notNull(),
  status: text("status").notNull().default("active"), // active, expired, closed
  createdAt: timestamp("created_at").defaultNow(),
});

// Loans
export const loans = pgTable("loans", {
  id: serial("id").primaryKey(),
  loanNumber: text("loan_number").notNull().unique(),
  borrowerId: integer("borrower_id").notNull().references(() => borrowers.id),
  creditLineId: integer("credit_line_id").references(() => creditLines.id),
  loanType: text("loan_type").notNull().default("od"), // od, term_loan
  sanctionedAmount: decimal("sanctioned_amount", { precision: 10, scale: 2 }).notNull(),
  disbursedAmount: decimal("disbursed_amount", { precision: 10, scale: 2 }).notNull().default("0"),
  outstandingAmount: decimal("outstanding_amount", { precision: 10, scale: 2 }).notNull().default("0"),
  interestRate: decimal("interest_rate", { precision: 5, scale: 2 }).notNull(),
  interestType: text("interest_type").notNull().default("daily"), // daily, monthly
  sanctionDate: timestamp("sanction_date").notNull(),
  maturityDate: timestamp("maturity_date"),
  status: text("status").notNull().default("pending"), // pending, active, closed, defaulted
  
  // RBI Priority Sector Lending Classification
  isPSL: boolean("is_psl").default(false),
  pslCategory: text("psl_category"), // agriculture, msme, export, education, housing, social, etc.
  pslSubCategory: text("psl_sub_category"), // crop_loan, farm_machinery, etc.
  pslCertificationDate: timestamp("psl_certification_date"),
  pslCertifiedBy: integer("psl_certified_by").references(() => users.id),
  
  createdBy: integer("created_by").notNull().references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at"),
});

// Loan Collaterals (Many-to-Many)
export const loanCollaterals = pgTable("loan_collaterals", {
  id: serial("id").primaryKey(),
  loanId: integer("loan_id").notNull().references(() => loans.id),
  warehouseReceiptId: integer("warehouse_receipt_id").notNull().references(() => warehouseReceipts.id),
  lienAmount: decimal("lien_amount", { precision: 10, scale: 2 }).notNull(),
  lienPercentage: decimal("lien_percentage", { precision: 5, scale: 2 }).notNull(),
  lienDate: timestamp("lien_date").notNull(),
  status: text("status").notNull().default("active"), // active, released
  createdAt: timestamp("created_at").defaultNow(),
});

// Transactions (Disbursements and Repayments)
export const transactions = pgTable("transactions", {
  id: serial("id").primaryKey(),
  transactionType: text("transaction_type").notNull(), // disbursement, repayment, interest, fee
  loanId: integer("loan_id").notNull().references(() => loans.id),
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  transactionDate: timestamp("transaction_date").notNull(),
  paymentMethod: text("payment_method"), // UPI, NEFT, IMPS, etc.
  referenceNumber: text("reference_number"),
  notes: text("notes"),
  status: text("status").notNull().default("pending"), // pending, completed, failed
  createdBy: integer("created_by").notNull().references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
});

// Interest Calculations
export const interestCalculations = pgTable("interest_calculations", {
  id: serial("id").primaryKey(),
  loanId: integer("loan_id").notNull().references(() => loans.id),
  calculationDate: timestamp("calculation_date").notNull(),
  principalAmount: decimal("principal_amount", { precision: 10, scale: 2 }).notNull(),
  interestRate: decimal("interest_rate", { precision: 5, scale: 2 }).notNull(),
  daysInPeriod: integer("days_in_period").notNull(),
  interestAmount: decimal("interest_amount", { precision: 10, scale: 2 }).notNull(),
  status: text("status").notNull().default("calculated"), // calculated, applied, waived
  createdAt: timestamp("created_at").defaultNow(),
});

// Audit Logs
export const auditLogs = pgTable("audit_logs", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id),
  action: text("action").notNull(),
  entityType: text("entity_type").notNull(), // loan, warehouse_receipt, borrower, etc.
  entityId: integer("entity_id"),
  details: json("details"),
  ipAddress: text("ip_address"),
  timestamp: timestamp("timestamp").defaultNow(),
});

// Alerts and Notifications
export const alerts = pgTable("alerts", {
  id: serial("id").primaryKey(),
  alertType: text("alert_type").notNull(), // margin_call, expiry, payment_due, etc.
  severity: text("severity").notNull(), // info, warning, critical
  entityType: text("entity_type").notNull(), // loan, warehouse_receipt, borrower, etc.
  entityId: integer("entity_id").notNull(),
  message: text("message").notNull(),
  status: text("status").notNull().default("active"), // active, acknowledged, resolved
  generatedAt: timestamp("generated_at").defaultNow(),
  acknowledgedAt: timestamp("acknowledged_at"),
  acknowledgedBy: integer("acknowledged_by").references(() => users.id),
});

// Co-Lending Partners
export const lendingPartners = pgTable("lending_partners", {
  id: serial("id").primaryKey(),
  name: text("name").notNull().unique(),
  partnerType: text("partner_type").notNull(), // bank, nbfc, fintech
  code: text("code").notNull().unique(),
  contactEmail: text("contact_email").notNull(),
  contactPhone: text("contact_phone"),
  apiKey: text("api_key"),
  apiEndpoint: text("api_endpoint"),
  agreementDate: timestamp("agreement_date"),
  status: text("status").notNull().default("active"), // active, inactive, suspended
  createdAt: timestamp("created_at").defaultNow(),
});

// Co-Lending Arrangements
export const coLendingArrangements = pgTable("co_lending_arrangements", {
  id: serial("id").primaryKey(),
  partnerId: integer("partner_id").notNull().references(() => lendingPartners.id),
  arrangementType: text("arrangement_type").notNull(), // 80-20, direct_assignment, risksharing, custom
  ourSharePercentage: decimal("our_share_percentage", { precision: 5, scale: 2 }).notNull(),
  partnerSharePercentage: decimal("partner_share_percentage", { precision: 5, scale: 2 }).notNull(),
  interestRateSpread: decimal("interest_rate_spread", { precision: 5, scale: 2 }).notNull().default("0"),
  feeDistribution: json("fee_distribution"), // JSON object specifying fee sharing
  startDate: timestamp("start_date").notNull(),
  endDate: timestamp("end_date"),
  maxExposure: decimal("max_exposure", { precision: 12, scale: 2 }),
  remainingExposure: decimal("remaining_exposure", { precision: 12, scale: 2 }),
  status: text("status").notNull().default("active"), // draft, active, suspended, expired
  createdBy: integer("created_by").notNull().references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at"),
});

// Co-Lending Participations
export const coLendingParticipations = pgTable("co_lending_participations", {
  id: serial("id").primaryKey(),
  loanId: integer("loan_id").notNull().references(() => loans.id),
  arrangementId: integer("arrangement_id").notNull().references(() => coLendingArrangements.id),
  ourAmount: decimal("our_amount", { precision: 10, scale: 2 }).notNull(),
  partnerAmount: decimal("partner_amount", { precision: 10, scale: 2 }).notNull(),
  ourSharePercentage: decimal("our_share_percentage", { precision: 5, scale: 2 }).notNull(),
  partnerEscrowAccount: text("partner_escrow_account"),
  disbursementStatus: text("disbursement_status").notNull().default("pending"), // pending, partial, complete
  partnerDisbursementId: text("partner_disbursement_id"),
  partnerDisbursementDate: timestamp("partner_disbursement_date"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at"),
});

// Tenant-specific custom role definitions
export const tenantRoles = pgTable("tenant_roles", {
  id: serial("id").primaryKey(),
  tenantId: integer("tenant_id").notNull().references(() => tenants.id),
  name: text("name").notNull(), // Role name specific to tenant (e.g. "loan_officer")
  displayName: text("display_name").notNull(), // Human readable name (e.g. "Loan Officer")
  description: text("description"),
  isDefault: boolean("is_default").default(false), // Is this a default role for new users
  permissions: jsonb("permissions").default([]), // Array of permission strings
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at"),
});

// Tenant-specific permission definitions
export const tenantPermissions = pgTable("tenant_permissions", {
  id: serial("id").primaryKey(),
  tenantId: integer("tenant_id").notNull().references(() => tenants.id),
  name: text("name").notNull(), // Permission identifier specific to tenant
  description: text("description"),
  category: text("category").notNull(), // Group permissions by module/category
  createdAt: timestamp("created_at").defaultNow(),
});

// Tenant-specific modules/features
export const tenantModules = pgTable("tenant_modules", {
  id: serial("id").primaryKey(),
  tenantId: integer("tenant_id").notNull().references(() => tenants.id),
  moduleName: text("module_name").notNull(), // Module identifier
  displayName: text("display_name").notNull(),
  description: text("description"),
  enabled: boolean("enabled").default(true),
  config: jsonb("config").default({}), // Module-specific configuration
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at"),
});

// Tenant-specific UI customizations
export const tenantUISettings = pgTable("tenant_ui_settings", {
  id: serial("id").primaryKey(),
  tenantId: integer("tenant_id").notNull().references(() => tenants.id),
  settingType: text("setting_type").notNull(), // dashboard, theme, navigation, etc.
  settingKey: text("setting_key").notNull(), // Specific setting key
  settingValue: jsonb("setting_value").notNull(), // Value could be complex (JSON)
  scope: text("scope").default("global"), // global, role-specific, user-specific
  scopeId: integer("scope_id"), // ID of role or user if scope is not global
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at"),
});

// Tenant API keys for integration
export const tenantApiKeys = pgTable("tenant_api_keys", {
  id: serial("id").primaryKey(),
  tenantId: integer("tenant_id").notNull().references(() => tenants.id),
  name: text("name").notNull(),
  keyPrefix: text("key_prefix").notNull(), // First few chars of key for identification
  keyHash: text("key_hash").notNull(), // Hashed API key
  permissions: jsonb("permissions").default([]), // Specific permissions for this key
  createdBy: integer("created_by").notNull().references(() => users.id),
  expiresAt: timestamp("expires_at"),
  lastUsed: timestamp("last_used"),
  enabled: boolean("enabled").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

// Tenant subscription billing history
export const tenantBilling = pgTable("tenant_billing", {
  id: serial("id").primaryKey(),
  tenantId: integer("tenant_id").notNull().references(() => tenants.id),
  invoiceNumber: text("invoice_number").notNull().unique(),
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  currency: text("currency").notNull().default("INR"),
  billingPeriodStart: timestamp("billing_period_start").notNull(),
  billingPeriodEnd: timestamp("billing_period_end").notNull(),
  dueDate: timestamp("due_date").notNull(),
  paidDate: timestamp("paid_date"),
  status: text("status").notNull().default("pending"), // pending, paid, overdue
  paymentMethod: text("payment_method"),
  createdAt: timestamp("created_at").defaultNow(),
});

// =============================================
// RELATIONSHIPS - All relationships after tables
// =============================================

export const tenantRelations = relations(tenants, ({ many }) => ({
  users: many(users),
  tenantRoles: many(tenantRoles),
  tenantPermissions: many(tenantPermissions),
  tenantModules: many(tenantModules),
  tenantUISettings: many(tenantUISettings),
  tenantApiKeys: many(tenantApiKeys),
  tenantBilling: many(tenantBilling),
}));

export const userRelations = relations(users, ({ one, many }) => ({
  tenant: one(tenants, {
    fields: [users.tenantId],
    references: [tenants.id],
  }),
  loans: many(loans),
  auditLogs: many(auditLogs),
}));

export const borrowerRelations = relations(borrowers, ({ one, many }) => ({
  user: one(users, {
    fields: [borrowers.userId],
    references: [users.id],
  }),
  loans: many(loans),
}));

export const warehouseReceiptRelations = relations(warehouseReceipts, ({ one, many }) => ({
  borrower: one(borrowers, {
    fields: [warehouseReceipts.borrowerId],
    references: [borrowers.id],
  }),
  collaterals: many(loanCollaterals),
}));

export const creditLineRelations = relations(creditLines, ({ one, many }) => ({
  borrower: one(borrowers, {
    fields: [creditLines.borrowerId],
    references: [borrowers.id],
  }),
  loans: many(loans),
}));

export const loanRelations = relations(loans, ({ one, many }) => ({
  borrower: one(borrowers, {
    fields: [loans.borrowerId],
    references: [borrowers.id],
  }),
  creditLine: one(creditLines, {
    fields: [loans.creditLineId],
    references: [creditLines.id],
  }),
  createdByUser: one(users, {
    fields: [loans.createdBy],
    references: [users.id],
  }),
  transactions: many(transactions),
  collaterals: many(loanCollaterals),
  coLendingParticipations: many(coLendingParticipations),
}));

export const loanCollateralRelations = relations(loanCollaterals, ({ one }) => ({
  loan: one(loans, {
    fields: [loanCollaterals.loanId],
    references: [loans.id],
  }),
  warehouseReceipt: one(warehouseReceipts, {
    fields: [loanCollaterals.warehouseReceiptId],
    references: [warehouseReceipts.id],
  }),
}));

// Payment Gateways
export const paymentGateways = pgTable("payment_gateways", {
  id: serial("id").primaryKey(),
  tenantId: integer("tenant_id").notNull().references(() => tenants.id),
  name: text("name").notNull(), // UPI, NEFT, IMPS, etc.
  code: text("code").notNull(), // upi, neft, imps, etc.
  description: text("description"),
  apiKey: text("api_key"),
  secretKey: text("secret_key"),
  apiEndpoint: text("api_endpoint"),
  callbackUrl: text("callback_url"),
  webhookUrl: text("webhook_url"),
  additionalConfig: jsonb("additional_config").default({}),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
  createdBy: integer("created_by").notNull().references(() => users.id),
});

// Payment Gateway Accounts (UPI IDs, Bank Accounts)
export const paymentAccounts = pgTable("payment_accounts", {
  id: serial("id").primaryKey(),
  tenantId: integer("tenant_id").notNull().references(() => tenants.id),
  gatewayId: integer("gateway_id").notNull().references(() => paymentGateways.id),
  accountType: text("account_type").notNull(), // upi, bank_account
  accountName: text("account_name").notNull(), // Account holder name
  accountNumber: text("account_number").notNull(), // UPI ID or Bank Account Number
  ifscCode: text("ifsc_code"), // For bank accounts
  bankName: text("bank_name"), // For bank accounts
  branchName: text("branch_name"), // For bank accounts
  isDefault: boolean("is_default").default(false),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
  createdBy: integer("created_by").notNull().references(() => users.id),
});

// Borrower Payment Methods (for repayments)
export const borrowerPaymentMethods = pgTable("borrower_payment_methods", {
  id: serial("id").primaryKey(),
  borrowerId: integer("borrower_id").notNull().references(() => borrowers.id),
  methodType: text("method_type").notNull(), // upi, bank_account
  accountName: text("account_name").notNull(),
  accountNumber: text("account_number").notNull(), // UPI ID or Bank Account Number
  ifscCode: text("ifsc_code"), // For bank accounts
  bankName: text("bank_name"), // For bank accounts
  branchName: text("branch_name"), // For bank accounts
  isDefault: boolean("is_default").default(false),
  isVerified: boolean("is_verified").default(false),
  verifiedAt: timestamp("verified_at"),
  verifiedBy: integer("verified_by").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Payment Transactions - detailed record of payment transactions
export const paymentTransactions = pgTable("payment_transactions", {
  id: serial("id").primaryKey(),
  transactionId: integer("transaction_id").references(() => transactions.id), // Link to main transaction
  gatewayId: integer("gateway_id").references(() => paymentGateways.id),
  paymentAccountId: integer("payment_account_id").references(() => paymentAccounts.id),
  borrowerMethodId: integer("borrower_method_id").references(() => borrowerPaymentMethods.id),
  transactionType: text("transaction_type").notNull(), // disbursement, repayment
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  currency: text("currency").default("INR").notNull(),
  status: text("status").notNull().default("initiated"), // initiated, pending, completed, failed
  gatewayTransactionId: text("gateway_transaction_id"), // ID returned by payment gateway
  utrNumber: text("utr_number"), // Unique Transaction Reference for IMPS/NEFT/RTGS
  upiReferenceId: text("upi_reference_id"), // For UPI transactions
  paymentDate: timestamp("payment_date").notNull().defaultNow(),
  paymentMode: text("payment_mode").notNull(), // UPI, NEFT, IMPS, etc.
  responseCode: text("response_code"), // Response code from gateway
  responseMessage: text("response_message"), // Response message from gateway
  gatewayResponseData: jsonb("gateway_response_data").default({}), // Full response JSON
  callbackReceived: boolean("callback_received").default(false),
  callbackData: jsonb("callback_data").default({}),
  callbackReceivedAt: timestamp("callback_received_at"),
  verificationStatus: text("verification_status").default("pending"), // pending, verified, failed
  verifiedAt: timestamp("verified_at"),
  verifiedBy: integer("verified_by").references(() => users.id),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at"),
});

export const transactionRelations = relations(transactions, ({ one, many }) => ({
  loan: one(loans, {
    fields: [transactions.loanId],
    references: [loans.id],
  }),
  createdByUser: one(users, {
    fields: [transactions.createdBy],
    references: [users.id],
  }),
  paymentTransactions: many(paymentTransactions)
}));

export const interestCalculationRelations = relations(interestCalculations, ({ one }) => ({
  loan: one(loans, {
    fields: [interestCalculations.loanId],
    references: [loans.id],
  }),
}));

export const auditLogRelations = relations(auditLogs, ({ one }) => ({
  user: one(users, {
    fields: [auditLogs.userId],
    references: [users.id],
  }),
}));

export const lendingPartnerRelations = relations(lendingPartners, ({ many }) => ({
  coLendingArrangements: many(coLendingArrangements),
}));

export const coLendingArrangementRelations = relations(coLendingArrangements, ({ one, many }) => ({
  partner: one(lendingPartners, {
    fields: [coLendingArrangements.partnerId],
    references: [lendingPartners.id],
  }),
  createdByUser: one(users, {
    fields: [coLendingArrangements.createdBy],
    references: [users.id],
  }),
  coLendingParticipations: many(coLendingParticipations),
}));

export const coLendingParticipationRelations = relations(coLendingParticipations, ({ one }) => ({
  loan: one(loans, {
    fields: [coLendingParticipations.loanId],
    references: [loans.id],
  }),
  arrangement: one(coLendingArrangements, {
    fields: [coLendingParticipations.arrangementId],
    references: [coLendingArrangements.id],
  }),
}));

// Payment Gateway Relations
export const paymentGatewayRelations = relations(paymentGateways, ({ one, many }) => ({
  tenant: one(tenants, {
    fields: [paymentGateways.tenantId],
    references: [tenants.id],
  }),
  createdByUser: one(users, {
    fields: [paymentGateways.createdBy],
    references: [users.id],
  }),
  paymentAccounts: many(paymentAccounts),
}));

export const paymentAccountRelations = relations(paymentAccounts, ({ one, many }) => ({
  tenant: one(tenants, {
    fields: [paymentAccounts.tenantId],
    references: [tenants.id],
  }),
  gateway: one(paymentGateways, {
    fields: [paymentAccounts.gatewayId],
    references: [paymentGateways.id],
  }),
  createdByUser: one(users, {
    fields: [paymentAccounts.createdBy],
    references: [users.id], 
  }),
  paymentTransactions: many(paymentTransactions),
}));

export const borrowerPaymentMethodRelations = relations(borrowerPaymentMethods, ({ one, many }) => ({
  borrower: one(borrowers, {
    fields: [borrowerPaymentMethods.borrowerId],
    references: [borrowers.id],
  }),
  verifiedByUser: one(users, {
    fields: [borrowerPaymentMethods.verifiedBy],
    references: [users.id],
  }),
  paymentTransactions: many(paymentTransactions),
}));

export const paymentTransactionRelations = relations(paymentTransactions, ({ one }) => ({
  transaction: one(transactions, {
    fields: [paymentTransactions.transactionId],
    references: [transactions.id],
  }),
  gateway: one(paymentGateways, {
    fields: [paymentTransactions.gatewayId],
    references: [paymentGateways.id],
  }),
  paymentAccount: one(paymentAccounts, {
    fields: [paymentTransactions.paymentAccountId],
    references: [paymentAccounts.id],
  }),
  borrowerMethod: one(borrowerPaymentMethods, {
    fields: [paymentTransactions.borrowerMethodId],
    references: [borrowerPaymentMethods.id],
  }),
  verifiedByUser: one(users, {
    fields: [paymentTransactions.verifiedBy],
    references: [users.id],
  }),
}));

// =============================================
// INSERT SCHEMAS
// =============================================

// Create Insert Schemas
export const insertTenantSchema = createInsertSchema(tenants).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

// Insert schemas for multi-tenant specific tables
export const insertTenantRoleSchema = createInsertSchema(tenantRoles).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertTenantPermissionSchema = createInsertSchema(tenantPermissions).omit({
  id: true,
  createdAt: true,
});

export const insertTenantModuleSchema = createInsertSchema(tenantModules).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertTenantUISettingSchema = createInsertSchema(tenantUISettings).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertTenantApiKeySchema = createInsertSchema(tenantApiKeys).omit({
  id: true,
  createdAt: true,
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
  fullName: true,
  email: true,
  phone: true,
  role: true,
  tenantId: true,
});

export const insertBorrowerSchema = createInsertSchema(borrowers).omit({
  id: true,
});

// Lending Configuration Tables
export const lendingConfigurations = pgTable("lending_configurations", {
  id: serial("id").primaryKey(),
  configName: text("config_name").notNull(),
  configType: text("config_type").notNull(), // interest_rate, ltv_ratio, tenure_limits
  effectiveFrom: timestamp("effective_from").notNull(),
  effectiveTo: timestamp("effective_to"),
  isActive: boolean("is_active").default(true),
  configParameters: jsonb("config_parameters"),
  createdBy: integer("created_by").notNull().references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at")
});

// Terms and Conditions
export const termsAndConditions = pgTable("terms_and_conditions", {
  id: serial("id").primaryKey(),
  version: text("version").notNull(),
  effectiveFrom: timestamp("effective_from").notNull(),
  content: text("content").notNull(),
  status: text("status").notNull().default("draft"), // draft, active, archived
  createdBy: integer("created_by").notNull().references(() => users.id),
  createdAt: timestamp("created_at").defaultNow()
});

// User Terms Acceptance
export const userTermsAcceptance = pgTable("user_terms_acceptance", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id),
  termsId: integer("terms_id").notNull().references(() => termsAndConditions.id),
  acceptedAt: timestamp("accepted_at").defaultNow(),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent")
});

// Webhook Endpoints
export const webhookEndpoints = pgTable("webhook_endpoints", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  url: text("url").notNull(),
  secret: text("secret").notNull(),
  events: jsonb("events").notNull(), // Array of WebhookEventType
  description: text("description"),
  active: boolean("active").notNull().default(true),
  version: text("version").notNull().default("1.0"),
  headers: jsonb("headers"), // Custom headers to include
  retryPolicy: jsonb("retry_policy"), // Retry configuration as JSON
  createdById: integer("created_by_id").notNull().references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at")
});

// Webhook Events
export const webhookEvents = pgTable("webhook_events", {
  id: text("id").primaryKey(), // UUID
  type: text("type").notNull(), // WebhookEventType
  data: jsonb("data").notNull(), // Event payload
  entityType: text("entity_type").notNull(), // Type of entity (loan, receipt, etc.)
  entityId: integer("entity_id").notNull(), // ID of the entity
  createdAt: timestamp("created_at").defaultNow()
});

// Webhook Deliveries
export const webhookDeliveries = pgTable("webhook_deliveries", {
  id: serial("id").primaryKey(),
  webhookEndpointId: integer("webhook_endpoint_id").notNull().references(() => webhookEndpoints.id),
  webhookEventId: text("webhook_event_id").notNull().references(() => webhookEvents.id),
  status: text("status").notNull(), // WebhookDeliveryStatus
  requestUrl: text("request_url").notNull(),
  requestHeaders: jsonb("request_headers"),
  requestBody: jsonb("request_body"),
  responseStatusCode: integer("response_status_code"),
  responseHeaders: jsonb("response_headers"),
  responseBody: text("response_body"),
  error: text("error"),
  attemptCount: integer("attempt_count").notNull().default(1),
  nextRetryAt: timestamp("next_retry_at"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at")
});


export const insertWarehouseReceiptSchema = createInsertSchema(warehouseReceipts).omit({
  id: true,
  createdAt: true,
});

export const insertCommodityPriceSchema = createInsertSchema(commodityPrices).omit({
  id: true,
});

export const insertCreditLineSchema = createInsertSchema(creditLines).omit({
  id: true,
  createdAt: true,
});

export const insertLoanSchema = createInsertSchema(loans).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertLoanCollateralSchema = createInsertSchema(loanCollaterals).omit({
  id: true,
  createdAt: true,
});

export const insertTransactionSchema = createInsertSchema(transactions).omit({
  id: true,
  createdAt: true,
});

export const insertInterestCalculationSchema = createInsertSchema(interestCalculations).omit({
  id: true,
  createdAt: true,
});

export const insertAuditLogSchema = createInsertSchema(auditLogs).omit({
  id: true,
  timestamp: true,
});

export const insertAlertSchema = createInsertSchema(alerts).omit({
  id: true,
  generatedAt: true,
  acknowledgedAt: true,
});

// Create Insert Schemas for Co-Lending
export const insertLendingPartnerSchema = createInsertSchema(lendingPartners).omit({
  id: true,
  createdAt: true,
});

export const insertCoLendingArrangementSchema = createInsertSchema(coLendingArrangements).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertCoLendingParticipationSchema = createInsertSchema(coLendingParticipations).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

// Create Insert Schemas for Webhooks
export const insertWebhookEndpointSchema = createInsertSchema(webhookEndpoints).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertWebhookEventSchema = createInsertSchema(webhookEvents).omit({
  createdAt: true,
});

export const insertWebhookDeliverySchema = createInsertSchema(webhookDeliveries).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

// Insert Schemas for Payment System
export const insertPaymentGatewaySchema = createInsertSchema(paymentGateways).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertPaymentAccountSchema = createInsertSchema(paymentAccounts).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertBorrowerPaymentMethodSchema = createInsertSchema(borrowerPaymentMethods).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  verifiedAt: true,
});

export const insertPaymentTransactionSchema = createInsertSchema(paymentTransactions).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  callbackReceivedAt: true,
  verifiedAt: true,
});

// =============================================
// TYPE DEFINITIONS
// =============================================

// Type Definitions
export type InsertTenant = z.infer<typeof insertTenantSchema>;
export type Tenant = typeof tenants.$inferSelect;

// Tenant-specific table types
export type InsertTenantRole = z.infer<typeof insertTenantRoleSchema>;
export type TenantRole = typeof tenantRoles.$inferSelect;

export type InsertTenantPermission = z.infer<typeof insertTenantPermissionSchema>;
export type TenantPermission = typeof tenantPermissions.$inferSelect;

export type InsertTenantModule = z.infer<typeof insertTenantModuleSchema>;
export type TenantModule = typeof tenantModules.$inferSelect;

export type InsertTenantUISetting = z.infer<typeof insertTenantUISettingSchema>;
export type TenantUISetting = typeof tenantUISettings.$inferSelect;

export type InsertTenantApiKey = z.infer<typeof insertTenantApiKeySchema>;
export type TenantApiKey = typeof tenantApiKeys.$inferSelect;

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export type InsertBorrower = z.infer<typeof insertBorrowerSchema>;
export type Borrower = typeof borrowers.$inferSelect;

export type InsertWarehouseReceipt = z.infer<typeof insertWarehouseReceiptSchema>;
export type WarehouseReceipt = typeof warehouseReceipts.$inferSelect;

export type InsertCommodityPrice = z.infer<typeof insertCommodityPriceSchema>;
export type CommodityPrice = typeof commodityPrices.$inferSelect;

export type InsertCreditLine = z.infer<typeof insertCreditLineSchema>;
export type CreditLine = typeof creditLines.$inferSelect;

export type InsertLoan = z.infer<typeof insertLoanSchema>;
export type Loan = typeof loans.$inferSelect;

export type InsertLoanCollateral = z.infer<typeof insertLoanCollateralSchema>;
export type LoanCollateral = typeof loanCollaterals.$inferSelect;

export type InsertTransaction = z.infer<typeof insertTransactionSchema>;
export type Transaction = typeof transactions.$inferSelect;

export type InsertInterestCalculation = z.infer<typeof insertInterestCalculationSchema>;
export type InterestCalculation = typeof interestCalculations.$inferSelect;

export type InsertAuditLog = z.infer<typeof insertAuditLogSchema>;
export type AuditLog = typeof auditLogs.$inferSelect;

export type InsertAlert = z.infer<typeof insertAlertSchema>;
export type Alert = typeof alerts.$inferSelect;

export type InsertLendingPartner = z.infer<typeof insertLendingPartnerSchema>;
export type LendingPartner = typeof lendingPartners.$inferSelect;

export type InsertCoLendingArrangement = z.infer<typeof insertCoLendingArrangementSchema>;
export type CoLendingArrangement = typeof coLendingArrangements.$inferSelect;

export type InsertCoLendingParticipation = z.infer<typeof insertCoLendingParticipationSchema>;
export type CoLendingParticipation = typeof coLendingParticipations.$inferSelect;

export type InsertWebhookEndpoint = z.infer<typeof insertWebhookEndpointSchema>;
export type WebhookEndpoint = typeof webhookEndpoints.$inferSelect;

export type InsertWebhookEvent = z.infer<typeof insertWebhookEventSchema>;
export type WebhookEvent = typeof webhookEvents.$inferSelect;

export type InsertWebhookDelivery = z.infer<typeof insertWebhookDeliverySchema>;
export type WebhookDelivery = typeof webhookDeliveries.$inferSelect;

// Payment System Types
export type InsertPaymentGateway = z.infer<typeof insertPaymentGatewaySchema>;
export type PaymentGateway = typeof paymentGateways.$inferSelect;

export type InsertPaymentAccount = z.infer<typeof insertPaymentAccountSchema>;
export type PaymentAccount = typeof paymentAccounts.$inferSelect;

export type InsertBorrowerPaymentMethod = z.infer<typeof insertBorrowerPaymentMethodSchema>;
export type BorrowerPaymentMethod = typeof borrowerPaymentMethods.$inferSelect;

export type InsertPaymentTransaction = z.infer<typeof insertPaymentTransactionSchema>;
export type PaymentTransaction = typeof paymentTransactions.$inferSelect;

// Define tenant-specific RBAC relations
export const tenantRoleRelations = relations(tenantRoles, ({ one, many }) => ({
  tenant: one(tenants, {
    fields: [tenantRoles.tenantId],
    references: [tenants.id],
  }),
}));

export const tenantPermissionRelations = relations(tenantPermissions, ({ one }) => ({
  tenant: one(tenants, {
    fields: [tenantPermissions.tenantId],
    references: [tenants.id],
  }),
}));

export const tenantModuleRelations = relations(tenantModules, ({ one }) => ({
  tenant: one(tenants, {
    fields: [tenantModules.tenantId],
    references: [tenants.id],
  }),
}));

export const tenantUISettingRelations = relations(tenantUISettings, ({ one }) => ({
  tenant: one(tenants, {
    fields: [tenantUISettings.tenantId],
    references: [tenants.id],
  }),
}));

export const tenantApiKeyRelations = relations(tenantApiKeys, ({ one }) => ({
  tenant: one(tenants, {
    fields: [tenantApiKeys.tenantId],
    references: [tenants.id],
  }),
  createdByUser: one(users, {
    fields: [tenantApiKeys.createdBy],
    references: [users.id],
  }),
}));

export const tenantBillingRelations = relations(tenantBilling, ({ one }) => ({
  tenant: one(tenants, {
    fields: [tenantBilling.tenantId],
    references: [tenants.id],
  }),
}));

// Define webhook relations after all tables are defined
export const webhookEndpointRelations = relations(webhookEndpoints, ({ one, many }) => ({
  createdBy: one(users, {
    fields: [webhookEndpoints.createdById],
    references: [users.id],
  }),
  deliveries: many(webhookDeliveries),
}));

export const webhookEventRelations = relations(webhookEvents, ({ many }) => ({
  deliveries: many(webhookDeliveries)
}));

export const webhookDeliveryRelations = relations(webhookDeliveries, ({ one }) => ({
  endpoint: one(webhookEndpoints, {
    fields: [webhookDeliveries.webhookEndpointId],
    references: [webhookEndpoints.id],
  }),
  event: one(webhookEvents, {
    fields: [webhookDeliveries.webhookEventId],
    references: [webhookEvents.id],
  }),
}));

// Approval Workflow Tables
export const approvalWorkflows = pgTable("approval_workflows", {
  id: serial("id").primaryKey(),
  workflowType: text("workflow_type").notNull(), // Matches ApprovalWorkflowType enum
  entityType: text("entity_type").notNull(), // loan, transaction, warehouse_receipt, etc.
  entityId: integer("entity_id").notNull(),
  requestAmount: decimal("request_amount", { precision: 12, scale: 2 }),
  status: text("status").notNull().default("pending"), // Matches ApprovalStatus enum
  initiatedBy: integer("initiated_by").notNull().references(() => users.id),
  initiatedAt: timestamp("initiated_at").defaultNow(),
  completedAt: timestamp("completed_at"),
  expiresAt: timestamp("expires_at"),
  comments: text("comments"),
  biometricVerificationId: text("biometric_verification_id"),
  blockchainVerificationHash: text("blockchain_verification_hash"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at"),
});

export const approvalSteps = pgTable("approval_steps", {
  id: serial("id").primaryKey(),
  workflowId: integer("workflow_id").notNull().references(() => approvalWorkflows.id),
  approverRole: text("approver_role").notNull(), // Matches ApproverRole enum
  approverUserId: integer("approver_user_id").references(() => users.id),
  status: text("status").notNull().default("pending"), // Matches ApprovalStepStatus enum
  comments: text("comments"),
  actionAt: timestamp("action_at"),
  order: integer("order").notNull(),
  isRequired: boolean("is_required").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

// Approval Workflow Relations
export const approvalWorkflowRelations = relations(approvalWorkflows, ({ one, many }) => ({
  initiator: one(users, {
    fields: [approvalWorkflows.initiatedBy],
    references: [users.id],
  }),
  steps: many(approvalSteps),
}));

export const approvalStepRelations = relations(approvalSteps, ({ one }) => ({
  workflow: one(approvalWorkflows, {
    fields: [approvalSteps.workflowId],
    references: [approvalWorkflows.id],
  }),
  approver: one(users, {
    fields: [approvalSteps.approverUserId],
    references: [users.id],
  }),
}));
