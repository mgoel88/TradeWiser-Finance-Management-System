/**
 * PaymentService.ts
 * 
 * This service handles all payment-related operations including:
 * - UPI transactions
 * - NEFT transfers
 * - IMPS transfers
 * - RTGS transfers
 * - Payment verifications
 * - Transaction tracking
 */

import { db } from "../db";
import { 
  transactions, 
  paymentTransactions, 
  paymentGateways, 
  paymentAccounts,
  borrowerPaymentMethods,
  loans
} from "@shared/schema";
import { eq, and, desc, gte, lte, isNotNull } from "drizzle-orm";
import { storage } from "../storage";
import { ApiResource } from "@shared/identity";
import { v4 as uuidv4 } from "uuid";
import { ActivityType } from "@shared/identity";

// Types for payment processing
interface PaymentVerificationResult {
  verified: boolean;
  verificationId?: string;
  message?: string;
}

interface PaymentRequest {
  loanId: number;
  amount: number;
  paymentDate: string;
  paymentMethod: string; // 'upi', 'neft', 'imps', 'rtgs', 'cash'
  referenceNumber?: string;
  notes?: string;
  paymentDetails?: {
    accountType: 'upi' | 'bank_account';
    upiId?: string;
    accountHolderName?: string;
    accountNumber?: string;
    ifscCode?: string;
    bankName?: string;
  };
  transactionId?: string;
  utrNumber?: string;
}

interface RepaymentRequest extends PaymentRequest {
  verificationId: string;
}

interface DisbursementRequest {
  loanId: number;
  amount: number;
  disbursementDate: string;
  disbursementMethod: string;
  accountDetails: {
    accountType: 'upi' | 'bank_account';
    upiId?: string;
    accountHolderName?: string;
    accountNumber?: string;
    ifscCode?: string;
    bankName?: string;
  };
  notes?: string;
}

// UPI Service providers
enum UpiProvider {
  GOOGLEPAY = 'googlepay',
  PAYTM = 'paytm',
  PHONEPE = 'phonepe',
  BHIM = 'bhim',
  OTHER = 'other'
}

// Mock gateways for development
const mockPaymentGateways = {
  upi: {
    name: 'UPI Gateway',
    code: 'upi',
    apiEndpoint: 'https://api.upipayments.com',
    isActive: true
  },
  neft: {
    name: 'NEFT Gateway',
    code: 'neft',
    apiEndpoint: 'https://api.banktransfer.com/neft',
    isActive: true
  },
  imps: {
    name: 'IMPS Gateway',
    code: 'imps',
    apiEndpoint: 'https://api.banktransfer.com/imps',
    isActive: true
  },
  rtgs: {
    name: 'RTGS Gateway',
    code: 'rtgs',
    apiEndpoint: 'https://api.banktransfer.com/rtgs',
    isActive: true
  }
};

export class PaymentService {
  /**
   * Verify a payment before processing
   * This checks validity of the payment details, reference numbers, etc.
   */
  async verifyPayment(paymentRequest: PaymentRequest): Promise<PaymentVerificationResult> {
    try {
      // Check if loan exists
      const loan = await storage.getLoan(paymentRequest.loanId);
      if (!loan) {
        return {
          verified: false,
          message: 'Loan not found'
        };
      }

      // Check if payment amount is valid
      if (paymentRequest.amount <= 0) {
        return {
          verified: false,
          message: 'Invalid payment amount'
        };
      }

      // Verify payment method specific details
      switch (paymentRequest.paymentMethod) {
        case 'upi':
          if (!this.isValidUpiPayment(paymentRequest)) {
            return {
              verified: false,
              message: 'Invalid UPI payment details'
            };
          }
          break;

        case 'neft':
        case 'imps':
        case 'rtgs':
          if (!this.isValidBankTransfer(paymentRequest)) {
            return {
              verified: false,
              message: `Invalid ${paymentRequest.paymentMethod.toUpperCase()} transfer details`
            };
          }
          break;

        case 'cash':
          // Cash payments don't need additional validation
          break;

        default:
          return {
            verified: false,
            message: 'Unsupported payment method'
          };
      }

      // Generate a verification ID for successful verification
      const verificationId = uuidv4();

      return {
        verified: true,
        verificationId,
        message: 'Payment verification successful'
      };
    } catch (error) {
      console.error('Error verifying payment:', error);
      return {
        verified: false,
        message: 'Error verifying payment'
      };
    }
  }

  /**
   * Process loan repayment
   */
  async processRepayment(repaymentRequest: RepaymentRequest, userId: number): Promise<any> {
    try {
      // Create the main transaction record
      const transaction = await storage.createTransaction({
        transactionType: 'repayment',
        loanId: repaymentRequest.loanId,
        amount: repaymentRequest.amount,
        transactionDate: new Date(repaymentRequest.paymentDate),
        paymentMethod: repaymentRequest.paymentMethod,
        referenceNumber: repaymentRequest.referenceNumber,
        notes: repaymentRequest.notes,
        status: 'completed',
        createdBy: userId,
      });

      if (!transaction) {
        throw new Error('Failed to create transaction record');
      }

      // Get appropriate payment gateway
      const gateway = await this.getPaymentGateway(repaymentRequest.paymentMethod);

      // Create detailed payment transaction record
      const paymentTxn = await db.insert(paymentTransactions).values({
        transactionId: transaction.id,
        gatewayId: gateway?.id,
        transactionType: 'repayment',
        amount: repaymentRequest.amount,
        status: 'completed',
        paymentMode: repaymentRequest.paymentMethod,
        paymentDate: new Date(repaymentRequest.paymentDate),
        referenceNumber: repaymentRequest.referenceNumber,
        utrNumber: repaymentRequest.utrNumber,
        upiReferenceId: repaymentRequest.paymentMethod === 'upi' ? repaymentRequest.referenceNumber : undefined,
        gatewayResponseData: { verificationId: repaymentRequest.verificationId },
        verificationStatus: 'verified',
        verifiedAt: new Date(),
        verifiedBy: userId,
        notes: repaymentRequest.notes,
      }).returning();

      // Update loan balance
      await this.updateLoanBalance(repaymentRequest.loanId, repaymentRequest.amount);

      // Create audit log
      await storage.createAuditLog({
        userId,
        action: ActivityType.CREATE,
        entityType: ApiResource.TRANSACTION,
        entityId: transaction.id,
        details: {
          transactionType: 'repayment',
          amount: repaymentRequest.amount,
          paymentMethod: repaymentRequest.paymentMethod,
        },
        ipAddress: '0.0.0.0', // This should be dynamically set in production
      });

      return {
        ...transaction,
        paymentTransactionId: paymentTxn[0]?.id,
        transactionId: transaction.id, // For clarity in API response
      };
    } catch (error) {
      console.error('Error processing repayment:', error);
      throw new Error('Failed to process repayment');
    }
  }

  /**
   * Process loan disbursement
   */
  async processDisbursement(disbursementRequest: DisbursementRequest, userId: number): Promise<any> {
    try {
      // Create the main transaction record
      const transaction = await storage.createTransaction({
        transactionType: 'disbursement',
        loanId: disbursementRequest.loanId,
        amount: disbursementRequest.amount,
        transactionDate: new Date(disbursementRequest.disbursementDate),
        paymentMethod: disbursementRequest.disbursementMethod,
        notes: disbursementRequest.notes,
        status: 'pending', // Disbursements are initially pending
        createdBy: userId,
      });

      if (!transaction) {
        throw new Error('Failed to create disbursement transaction record');
      }

      // Get appropriate payment gateway
      const gateway = await this.getPaymentGateway(disbursementRequest.disbursementMethod);

      // Create detailed payment transaction record
      const paymentTxn = await db.insert(paymentTransactions).values({
        transactionId: transaction.id,
        gatewayId: gateway?.id,
        transactionType: 'disbursement',
        amount: disbursementRequest.amount,
        status: 'initiated', // Start as initiated
        paymentMode: disbursementRequest.disbursementMethod,
        paymentDate: new Date(disbursementRequest.disbursementDate),
        notes: disbursementRequest.notes,
      }).returning();

      // Create audit log
      await storage.createAuditLog({
        userId,
        action: ActivityType.CREATE,
        entityType: ApiResource.TRANSACTION,
        entityId: transaction.id,
        details: {
          transactionType: 'disbursement',
          amount: disbursementRequest.amount,
          paymentMethod: disbursementRequest.disbursementMethod,
        },
        ipAddress: '0.0.0.0', // This should be dynamically set in production
      });

      return {
        ...transaction,
        paymentTransactionId: paymentTxn[0]?.id,
        transactionId: transaction.id, // For clarity in API response
      };
    } catch (error) {
      console.error('Error processing disbursement:', error);
      throw new Error('Failed to process disbursement');
    }
  }

  /**
   * Get a payment gateway by method
   */
  private async getPaymentGateway(method: string) {
    try {
      // Get gateway from database
      const [gateway] = await db.select().from(paymentGateways).where(and(
        eq(paymentGateways.code, method),
        eq(paymentGateways.isActive, true)
      ));

      if (gateway) {
        return gateway;
      }

      // If no gateway found, create a mock one for development
      if (mockPaymentGateways[method as keyof typeof mockPaymentGateways]) {
        const mock = mockPaymentGateways[method as keyof typeof mockPaymentGateways];
        const [newGateway] = await db.insert(paymentGateways).values({
          tenantId: 1, // Default tenant
          name: mock.name,
          code: mock.code,
          description: `${mock.name} payment gateway`,
          apiEndpoint: mock.apiEndpoint,
          isActive: true,
          createdBy: 1, // System user
        }).returning();

        return newGateway;
      }

      return null;
    } catch (error) {
      console.error('Error getting payment gateway:', error);
      return null;
    }
  }

  /**
   * Update loan balance after repayment
   */
  private async updateLoanBalance(loanId: number, amount: number) {
    try {
      const [loan] = await db.select().from(loans).where(eq(loans.id, loanId));
      
      if (!loan) {
        throw new Error('Loan not found');
      }

      // Calculate new outstanding amount
      const currentOutstanding = loan.outstandingAmount || loan.principalAmount;
      const newOutstanding = Math.max(0, currentOutstanding - amount);

      // Update loan
      await db.update(loans)
        .set({ 
          outstandingAmount: newOutstanding,
          updatedAt: new Date()
        })
        .where(eq(loans.id, loanId));

      return true;
    } catch (error) {
      console.error('Error updating loan balance:', error);
      throw error;
    }
  }

  /**
   * Validate UPI payment details
   */
  private isValidUpiPayment(payment: PaymentRequest): boolean {
    // Check for required UPI fields
    if (!payment.paymentDetails || payment.paymentDetails.accountType !== 'upi') {
      return false;
    }

    if (!payment.paymentDetails.upiId) {
      return false;
    }

    // Validate UPI ID format (username@provider)
    const upiRegex = /^[a-zA-Z0-9.-]{2,256}@[a-zA-Z][a-zA-Z]{2,64}$/;
    if (!upiRegex.test(payment.paymentDetails.upiId)) {
      return false;
    }

    // Check for reference number
    if (!payment.referenceNumber) {
      return false;
    }

    return true;
  }

  /**
   * Validate bank transfer details
   */
  private isValidBankTransfer(payment: PaymentRequest): boolean {
    // Check for required bank transfer fields
    if (!payment.paymentDetails || payment.paymentDetails.accountType !== 'bank_account') {
      return false;
    }

    // Check for account details
    if (
      !payment.paymentDetails.accountHolderName ||
      !payment.paymentDetails.accountNumber ||
      !payment.paymentDetails.ifscCode ||
      !payment.paymentDetails.bankName
    ) {
      return false;
    }

    // Validate account number (9-18 digits)
    const accountNumberRegex = /^\d{9,18}$/;
    if (!accountNumberRegex.test(payment.paymentDetails.accountNumber)) {
      return false;
    }

    // Validate IFSC code
    const ifscRegex = /^[A-Z]{4}0[A-Z0-9]{6}$/;
    if (!ifscRegex.test(payment.paymentDetails.ifscCode)) {
      return false;
    }

    // Check for reference/UTR number
    if (!payment.referenceNumber) {
      return false;
    }

    return true;
  }

  /**
   * Get payment methods for a borrower
   */
  async getBorrowerPaymentMethods(borrowerId: number) {
    try {
      const methods = await db.select().from(borrowerPaymentMethods)
        .where(eq(borrowerPaymentMethods.borrowerId, borrowerId))
        .orderBy(desc(borrowerPaymentMethods.createdAt));
      
      return methods;
    } catch (error) {
      console.error('Error fetching borrower payment methods:', error);
      return [];
    }
  }

  /**
   * Create or update a borrower payment method
   */
  async saveBorrowerPaymentMethod(borrowerId: number, methodData: any) {
    try {
      // Check if this is an update or a new method
      if (methodData.id) {
        // Update existing method
        const [updated] = await db.update(borrowerPaymentMethods)
          .set({
            accountName: methodData.accountName,
            accountNumber: methodData.accountNumber,
            ifscCode: methodData.ifscCode,
            bankName: methodData.bankName,
            branchName: methodData.branchName,
            isDefault: methodData.isDefault,
            updatedAt: new Date()
          })
          .where(eq(borrowerPaymentMethods.id, methodData.id))
          .returning();

        // If setting as default, unset all other defaults
        if (methodData.isDefault) {
          await this.unsetOtherDefaultMethods(borrowerId, methodData.id);
        }

        return updated;
      } else {
        // Create new method
        const [newMethod] = await db.insert(borrowerPaymentMethods)
          .values({
            borrowerId,
            methodType: methodData.methodType,
            accountName: methodData.accountName,
            accountNumber: methodData.accountNumber,
            ifscCode: methodData.ifscCode,
            bankName: methodData.bankName,
            branchName: methodData.branchName,
            isDefault: methodData.isDefault,
          })
          .returning();

        // If setting as default, unset all other defaults
        if (methodData.isDefault) {
          await this.unsetOtherDefaultMethods(borrowerId, newMethod.id);
        }

        return newMethod;
      }
    } catch (error) {
      console.error('Error saving borrower payment method:', error);
      throw error;
    }
  }

  /**
   * Delete a borrower payment method
   */
  async deleteBorrowerPaymentMethod(id: number) {
    try {
      // Check if method exists
      const [method] = await db.select().from(borrowerPaymentMethods).where(eq(borrowerPaymentMethods.id, id));
      
      if (!method) {
        throw new Error('Payment method not found');
      }

      // Delete the method
      await db.delete(borrowerPaymentMethods).where(eq(borrowerPaymentMethods.id, id));
      
      return true;
    } catch (error) {
      console.error('Error deleting borrower payment method:', error);
      throw error;
    }
  }

  /**
   * Unset default flag for all other methods of the same borrower
   */
  private async unsetOtherDefaultMethods(borrowerId: number, exceptMethodId: number) {
    try {
      await db.update(borrowerPaymentMethods)
        .set({ isDefault: false })
        .where(
          and(
            eq(borrowerPaymentMethods.borrowerId, borrowerId),
            eq(borrowerPaymentMethods.isDefault, true),
            isNotNull(borrowerPaymentMethods.id)
          )
        );
      
      return true;
    } catch (error) {
      console.error('Error unsetting default methods:', error);
      return false;
    }
  }

  /**
   * Get a list of payment transactions
   */
  async getPaymentTransactions(filters: { 
    loanId?: number, 
    transactionType?: string,
    status?: string
  } = {}) {
    try {
      let query = db.select().from(paymentTransactions);
      
      if (filters.loanId) {
        // Join with transactions to filter by loanId
        query = query.innerJoin(
          transactions, 
          eq(paymentTransactions.transactionId, transactions.id)
        ).where(eq(transactions.loanId, filters.loanId));
      }
      
      if (filters.transactionType) {
        query = query.where(eq(paymentTransactions.transactionType, filters.transactionType));
      }
      
      if (filters.status) {
        query = query.where(eq(paymentTransactions.status, filters.status));
      }
      
      const result = await query.orderBy(desc(paymentTransactions.createdAt));
      return result;
    } catch (error) {
      console.error('Error fetching payment transactions:', error);
      return [];
    }
  }
}

// Export singleton instance
export const paymentService = new PaymentService();