import { Express } from "express";
import { registerWarehouseReceiptRoutes } from "./warehouse-receipts";
import { registerWebhookRoutes } from "./webhooks";
import { registerRegulatoryComplianceRoutes } from "./regulatory-compliance-routes";
import { registerApprovalWorkflowRoutes } from "./approval-workflow-routes";

/**
 * Register all API routes
 * @param app Express application
 */
export function registerApiRoutes(app: Express) {
  // Register all API route modules here
  registerWarehouseReceiptRoutes(app);
  registerWebhookRoutes(app);
  registerRegulatoryComplianceRoutes(app);
  registerApprovalWorkflowRoutes(app);

  // More API modules can be registered here as they are developed
}