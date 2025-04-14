/**
 * Approval workflow types and interfaces
 */

// Approval workflow status enum
export enum ApprovalStatus {
  PENDING = "pending",
  APPROVED = "approved",
  REJECTED = "rejected",
  CANCELLED = "cancelled",
  EXPIRED = "expired",
}

// Approval workflow types enum
export enum ApprovalWorkflowType {
  LOAN_DISBURSEMENT = "loan_disbursement",
  HIGH_VALUE_TRANSACTION = "high_value_transaction",
  WAREHOUSE_RECEIPT_VERIFICATION = "warehouse_receipt_verification",
  CREDIT_LINE_INCREASE = "credit_line_increase",
  SETTLEMENT_WAIVER = "settlement_waiver",
  BORROWER_ONBOARDING = "borrower_onboarding",
}

// Approval step status enum
export enum ApprovalStepStatus {
  PENDING = "pending",
  APPROVED = "approved",
  REJECTED = "rejected",
  SKIPPED = "skipped",
}

// Approver role type
export enum ApproverRole {
  LOAN_OFFICER = "loan_officer",
  UNDERWRITER = "underwriter",
  RISK_MANAGER = "risk_manager",
  COMPLIANCE_OFFICER = "compliance_officer",
  TREASURY = "treasury",
  OPERATIONS = "operations",
  ADMIN = "admin",
}

// Approval threshold configuration
export interface ApprovalThresholdConfig {
  workflowType: ApprovalWorkflowType;
  thresholdAmount: number;
  currency: string;
  requiredApprovers: {
    approverRole: ApproverRole;
    minCount: number;
  }[];
  requireBiometricVerification: boolean;
  requireBlockchainVerification: boolean;
  effectiveFrom: Date;
  effectiveTo?: Date;
  isActive: boolean;
}

// Default approval thresholds - high value transactions
export const DEFAULT_HIGH_VALUE_THRESHOLD: ApprovalThresholdConfig = {
  workflowType: ApprovalWorkflowType.HIGH_VALUE_TRANSACTION,
  thresholdAmount: 1000000, // ₹10 Lakh
  currency: "INR",
  requiredApprovers: [
    { approverRole: ApproverRole.LOAN_OFFICER, minCount: 1 },
    { approverRole: ApproverRole.UNDERWRITER, minCount: 1 },
    { approverRole: ApproverRole.RISK_MANAGER, minCount: 1 },
  ],
  requireBiometricVerification: true,
  requireBlockchainVerification: false,
  effectiveFrom: new Date("2023-01-01"),
  isActive: true,
};

// Default approval thresholds - loan disbursement
export const DEFAULT_LOAN_DISBURSEMENT_THRESHOLD: ApprovalThresholdConfig = {
  workflowType: ApprovalWorkflowType.LOAN_DISBURSEMENT,
  thresholdAmount: 500000, // ₹5 Lakh
  currency: "INR",
  requiredApprovers: [
    { approverRole: ApproverRole.LOAN_OFFICER, minCount: 1 },
    { approverRole: ApproverRole.UNDERWRITER, minCount: 1 },
  ],
  requireBiometricVerification: false,
  requireBlockchainVerification: false,
  effectiveFrom: new Date("2023-01-01"),
  isActive: true,
};

// Default approval thresholds - warehouse receipt verification
export const DEFAULT_WAREHOUSE_RECEIPT_VERIFICATION_THRESHOLD: ApprovalThresholdConfig = {
  workflowType: ApprovalWorkflowType.WAREHOUSE_RECEIPT_VERIFICATION,
  thresholdAmount: 500000, // ₹5 Lakh
  currency: "INR",
  requiredApprovers: [
    { approverRole: ApproverRole.UNDERWRITER, minCount: 1 },
    { approverRole: ApproverRole.OPERATIONS, minCount: 1 },
  ],
  requireBiometricVerification: false,
  requireBlockchainVerification: true,
  effectiveFrom: new Date("2023-01-01"),
  isActive: true,
};