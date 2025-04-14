import { Express } from "express";
import { approvalWorkflowRouter } from "./approval-workflow";

/**
 * Register approval workflow API routes
 * @param app Express application
 */
export function registerApprovalWorkflowRoutes(app: Express) {
  app.use("/api/approval-workflows", approvalWorkflowRouter);
}