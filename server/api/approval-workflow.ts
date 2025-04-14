import { Router, Request, Response } from "express";
import { isAuthenticated } from "../middleware/auth";
import { hasPermission } from "../middleware/permissions";
import { Permission } from "@shared/identity";
import {
  createApprovalWorkflow,
  assignApprovalStep,
  updateApprovalStep,
  getApprovalWorkflow,
  getEntityApprovalWorkflows,
  getUserPendingApprovals,
} from "../services/approval-workflow-service";
import { z } from "zod";
import { ApprovalStepStatus, ApprovalWorkflowType } from "@shared/approval-workflow";

export const approvalWorkflowRouter = Router();

// Create a new approval workflow
approvalWorkflowRouter.post(
  "/",
  isAuthenticated,
  hasPermission([Permission.CREATE_APPROVAL_WORKFLOW]),
  async (req: Request, res: Response) => {
    try {
      // Define schema for request validation
      const createWorkflowSchema = z.object({
        workflowType: z.nativeEnum(ApprovalWorkflowType),
        entityType: z.string(),
        entityId: z.number(),
        requestAmount: z.number().optional(),
        comments: z.string().optional(),
        biometricVerificationId: z.string().optional(),
        blockchainVerificationHash: z.string().optional(),
        expiresInHours: z.number().optional(),
      });

      // Validate request body
      const validatedData = createWorkflowSchema.parse(req.body);

      // Create approval workflow
      const result = await createApprovalWorkflow({
        ...validatedData,
        initiatedBy: req.user!.id,
        ipAddress: req.ip,
      });

      res.status(201).json(result);
    } catch (error: any) {
      console.error("Error creating approval workflow:", error);
      res.status(500).json({ error: error.message || "Failed to create approval workflow" });
    }
  }
);

// Get a specific approval workflow
approvalWorkflowRouter.get(
  "/:id",
  isAuthenticated,
  hasPermission([Permission.VIEW_APPROVAL_WORKFLOW]),
  async (req: Request, res: Response) => {
    try {
      const workflowId = parseInt(req.params.id);
      const workflow = await getApprovalWorkflow(workflowId);
      res.json(workflow);
    } catch (error: any) {
      console.error("Error getting approval workflow:", error);
      res.status(500).json({ error: error.message || "Failed to get approval workflow" });
    }
  }
);

// Get all approval workflows for an entity
approvalWorkflowRouter.get(
  "/entity/:entityType/:entityId",
  isAuthenticated,
  hasPermission([Permission.VIEW_APPROVAL_WORKFLOW]),
  async (req: Request, res: Response) => {
    try {
      const { entityType, entityId } = req.params;
      const workflows = await getEntityApprovalWorkflows(entityType, parseInt(entityId));
      res.json(workflows);
    } catch (error: any) {
      console.error("Error getting entity approval workflows:", error);
      res.status(500).json({ error: error.message || "Failed to get entity approval workflows" });
    }
  }
);

// Get pending approvals for the current user
approvalWorkflowRouter.get(
  "/pending",
  isAuthenticated,
  async (req: Request, res: Response) => {
    try {
      const pendingApprovals = await getUserPendingApprovals(req.user!.id);
      res.json(pendingApprovals);
    } catch (error: any) {
      console.error("Error getting pending approvals:", error);
      res.status(500).json({ error: error.message || "Failed to get pending approvals" });
    }
  }
);

// Assign an approval step to a user
approvalWorkflowRouter.post(
  "/steps/:stepId/assign",
  isAuthenticated,
  hasPermission([Permission.MANAGE_APPROVAL_WORKFLOW]),
  async (req: Request, res: Response) => {
    try {
      const stepId = parseInt(req.params.stepId);
      const { userId } = req.body;

      if (!userId) {
        return res.status(400).json({ error: "User ID is required" });
      }

      const updatedStep = await assignApprovalStep(stepId, userId);
      res.json(updatedStep);
    } catch (error: any) {
      console.error("Error assigning approval step:", error);
      res.status(500).json({ error: error.message || "Failed to assign approval step" });
    }
  }
);

// Update an approval step (approve or reject)
approvalWorkflowRouter.post(
  "/steps/:stepId/update",
  isAuthenticated,
  async (req: Request, res: Response) => {
    try {
      // Define schema for request validation
      const updateStepSchema = z.object({
        workflowId: z.number(),
        status: z.nativeEnum(ApprovalStepStatus),
        comments: z.string().optional(),
      });

      // Validate request body
      const validatedData = updateStepSchema.parse(req.body);
      const stepId = parseInt(req.params.stepId);

      // Update approval step
      const result = await updateApprovalStep({
        stepId,
        workflowId: validatedData.workflowId,
        approverUserId: req.user!.id,
        status: validatedData.status,
        comments: validatedData.comments,
        ipAddress: req.ip,
      });

      res.json(result);
    } catch (error: any) {
      console.error("Error updating approval step:", error);
      res.status(500).json({ error: error.message || "Failed to update approval step" });
    }
  }
);