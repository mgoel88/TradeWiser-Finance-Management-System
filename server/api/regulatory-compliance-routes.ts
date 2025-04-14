import { Express } from "express";
import { regulatoryComplianceRouter } from "./regulatory-compliance";

/**
 * Register regulatory compliance API routes
 * @param app Express application
 */
export function registerRegulatoryComplianceRoutes(app: Express) {
  app.use("/api/regulatory-compliance", regulatoryComplianceRouter);
}