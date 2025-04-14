import { Express } from "express";
import { registerWarehouseReceiptRoutes } from "./warehouse-receipts";
import { registerWebhookRoutes } from "./webhooks";

/**
 * Register all API routes
 * @param app Express application
 */
export function registerApiRoutes(app: Express) {
  // Register all API route modules here
  registerWarehouseReceiptRoutes(app);
  registerWebhookRoutes(app);

  // More API modules can be registered here as they are developed
}