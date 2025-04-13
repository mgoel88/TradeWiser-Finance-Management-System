import { pgTable, text, serial, integer, boolean, timestamp, decimal, json, foreignKey, uniqueIndex, primaryKey } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { relations } from "drizzle-orm";

// User and Authentication
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  fullName: text("full_name").notNull(),
  email: text("email").notNull(),
  phone: text("phone"),
  role: text("role").notNull().default("borrower"), // borrower, loan_officer, underwriter, admin
  createdAt: timestamp("created_at").defaultNow(),
});

export const userRelations = relations(users, ({ many }) => ({
  loans: many(loans),
  auditLogs: many(auditLogs),
}));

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

export const borrowerRelations = relations(borrowers, ({ one, many }) => ({
  user: one(users, {
    fields: [borrowers.userId],
    references: [users.id],
  }),
  loans: many(loans),
}));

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
  createdAt: timestamp("created_at").defaultNow(),
  qualityParameters: json("quality_parameters"),
});

export const warehouseReceiptRelations = relations(warehouseReceipts, ({ one, many }) => ({
  borrower: one(borrowers, {
    fields: [warehouseReceipts.borrowerId],
    references: [borrowers.id],
  }),
  collaterals: many(loanCollaterals),
}));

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

export const creditLineRelations = relations(creditLines, ({ one, many }) => ({
  borrower: one(borrowers, {
    fields: [creditLines.borrowerId],
    references: [borrowers.id],
  }),
  loans: many(loans),
}));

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
  createdBy: integer("created_by").notNull().references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at"),
});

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
}));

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

export const transactionRelations = relations(transactions, ({ one }) => ({
  loan: one(loans, {
    fields: [transactions.loanId],
    references: [loans.id],
  }),
  createdByUser: one(users, {
    fields: [transactions.createdBy],
    references: [users.id],
  }),
}));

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

export const interestCalculationRelations = relations(interestCalculations, ({ one }) => ({
  loan: one(loans, {
    fields: [interestCalculations.loanId],
    references: [loans.id],
  }),
}));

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

export const auditLogRelations = relations(auditLogs, ({ one }) => ({
  user: one(users, {
    fields: [auditLogs.userId],
    references: [users.id],
  }),
}));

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

// Create Insert Schemas
export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
  fullName: true,
  email: true,
  phone: true,
  role: true,
});

export const insertBorrowerSchema = createInsertSchema(borrowers).omit({
  id: true,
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

// Type Definitions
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
