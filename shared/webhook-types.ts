import { z } from "zod";

/**
 * Webhook system for real-time event notifications
 * This module defines the types and schemas for the webhook system
 */

// Webhook event types
export enum WebhookEventType {
  // Loan events
  LOAN_CREATED = "loan.created",
  LOAN_UPDATED = "loan.updated",
  LOAN_APPROVED = "loan.approved",
  LOAN_REJECTED = "loan.rejected",
  LOAN_DISBURSED = "loan.disbursed",
  LOAN_REPAID = "loan.repaid",
  LOAN_DEFAULTED = "loan.defaulted",
  
  // Warehouse receipt events
  WAREHOUSE_RECEIPT_CREATED = "warehouse_receipt.created",
  WAREHOUSE_RECEIPT_UPDATED = "warehouse_receipt.updated",
  WAREHOUSE_RECEIPT_VERIFIED = "warehouse_receipt.verified",
  WAREHOUSE_RECEIPT_EXPIRED = "warehouse_receipt.expired",
  
  // Borrower events
  BORROWER_CREATED = "borrower.created",
  BORROWER_UPDATED = "borrower.updated",
  
  // Transaction events
  TRANSACTION_CREATED = "transaction.created",
  TRANSACTION_UPDATED = "transaction.updated",
  
  // Collateral events
  COLLATERAL_ASSIGNED = "collateral.assigned",
  COLLATERAL_RELEASED = "collateral.released",
  
  // Mark-to-market events
  MTM_PRICE_CHANGE = "mtm.price_change",
  MTM_MARGIN_CALL = "mtm.margin_call",
  
  // Regulatory events
  REGULATORY_REPORT_GENERATED = "regulatory.report_generated",
  
  // Co-lending events
  COLENDING_ARRANGEMENT_CREATED = "colending.arrangement_created",
  COLENDING_PARTICIPATION_CREATED = "colending.participation_created",
  COLENDING_DISBURSEMENT_COMPLETED = "colending.disbursement_completed",
  
  // System events
  SYSTEM_ALERT = "system.alert"
}

// Webhook delivery status
export enum WebhookDeliveryStatus {
  PENDING = "pending",
  DELIVERED = "delivered",
  FAILED = "failed",
  RETRYING = "retrying"
}

// Webhook schema for creating new webhook endpoints
export const webhookEndpointSchema = z.object({
  id: z.number().optional(),
  name: z.string().min(3).max(100),
  url: z.string().url(),
  events: z.array(z.nativeEnum(WebhookEventType)),
  secret: z.string().min(10),
  description: z.string().optional(),
  active: z.boolean().default(true),
  createdAt: z.date().optional(),
  updatedAt: z.date().optional(),
  createdById: z.number().optional(),
  version: z.string().default("1.0"),
  headers: z.record(z.string(), z.string()).optional(),
  retryPolicy: z.object({
    maxRetries: z.number().default(3),
    retryInterval: z.number().default(5 * 60), // 5 minutes in seconds
    retryBackoff: z.boolean().default(true)
  }).optional()
});

// Type for webhook endpoints
export type WebhookEndpoint = z.infer<typeof webhookEndpointSchema>;

// Type for webhook events
export interface WebhookEvent {
  id: string;
  type: WebhookEventType;
  createdAt: Date;
  data: any;
  entity: {
    id: number;
    type: string;
  };
}

// Type for webhook deliveries
export interface WebhookDelivery {
  id: number;
  webhookEndpointId: number;
  webhookEventId: string;
  status: WebhookDeliveryStatus;
  request: {
    url: string;
    headers: Record<string, string>;
    body: string;
  };
  response: {
    statusCode: number;
    headers?: Record<string, string>;
    body?: string;
  } | null;
  error?: string;
  createdAt: Date;
  updatedAt: Date;
  attemptCount: number;
  nextRetryAt?: Date;
}

// Schema for webhook notification payload
export const webhookPayloadSchema = z.object({
  id: z.string().uuid(),
  type: z.nativeEnum(WebhookEventType),
  createdAt: z.string(), // ISO date string
  data: z.any(),
  entity: z.object({
    id: z.number(),
    type: z.string()
  }),
  webhookEndpointId: z.number()
});

// Type for webhook notification payload
export type WebhookPayload = z.infer<typeof webhookPayloadSchema>;