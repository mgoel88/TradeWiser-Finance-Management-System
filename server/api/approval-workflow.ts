import { Router, Request, Response } from "express";
import { z } from "zod";
import { checkPermission, hasRole } from "../middleware/permissions";
import { createAuditLog } from "../services/audit-service";
import { Permission, ActivityType, UserRole } from "@shared/identity";
import { db } from "../db";
import { approvalWorkflows, approvalSteps } from "@shared/schema";
import { eq, and, asc, desc } from "drizzle-orm";

const router = Router();

/**
 * Create a new approval workflow
 * 
 * POST /api/approval-workflows
 */
router.post(
  "/", 
  checkPermission([Permission.CREATE_APPROVAL_WORKFLOW]),
  async (req: Request, res: Response) => {
    try {
      // Schema validation for request body
      const schema = z.object({
        entityType: z.string().min(1),
        entityId: z.number().int().positive(),
        workflowType: z.string().min(1),
        comments: z.string().optional(),
        requestAmount: z.number().optional(),
        thresholdAmount: z.number().optional(),
        approvers: z.array(z.object({
          role: z.string(),
          order: z.number().int().min(1)
        })),
        expiresAt: z.string().optional()
      });

      const validatedData = schema.parse(req.body);
      
      // Start a transaction to create workflow and its steps
      const [workflow] = await db.transaction(async (tx) => {
        // Insert workflow
        const [newWorkflow] = await tx
          .insert(approvalWorkflows)
          .values({
            entityType: validatedData.entityType,
            entityId: validatedData.entityId,
            workflowType: validatedData.workflowType,
            status: "pending",
            initiatedBy: req.user!.id,
            initiatedAt: new Date(),
            comments: validatedData.comments || null,
            requestAmount: validatedData.requestAmount || null,
            thresholdAmount: validatedData.thresholdAmount || null,
            expiresAt: validatedData.expiresAt ? new Date(validatedData.expiresAt) : null,
          })
          .returning();

        // Insert workflow steps
        const steps = validatedData.approvers.map(approver => ({
          workflowId: newWorkflow.id,
          approverRole: approver.role,
          status: "pending",
          order: approver.order,
          isRequired: true,
          createdAt: new Date()
        }));

        await tx.insert(approvalSteps).values(steps);
        
        return tx
          .select()
          .from(approvalWorkflows)
          .where(eq(approvalWorkflows.id, newWorkflow.id));
      });

      // Create audit log
      await createAuditLog({
        userId: req.user!.id,
        activity: ActivityType.CREATE,
        entityType: "approval_workflow",
        entityId: workflow.id.toString(),
        details: {
          workflowType: workflow.workflowType,
          entityType: workflow.entityType,
          entityId: workflow.entityId
        },
        ipAddress: req.ip,
        userAgent: req.get("user-agent"),
      });

      res.status(201).json(workflow);
    } catch (error: any) {
      console.error("Error creating approval workflow:", error);
      
      if (error.name === "ZodError") {
        return res.status(400).json({ error: "Invalid input", details: error.errors });
      }
      
      res.status(500).json({ error: "Failed to create approval workflow" });
    }
  }
);

/**
 * Get all approval workflows
 * 
 * GET /api/approval-workflows
 */
router.get(
  "/", 
  checkPermission([Permission.VIEW_APPROVAL_WORKFLOW]),
  async (req: Request, res: Response) => {
    try {
      const status = req.query.status as string | undefined;
      const entityType = req.query.entityType as string | undefined;
      const entityId = req.query.entityId ? Number(req.query.entityId) : undefined;
      
      // Build query conditions
      const conditions = [];
      
      if (status) {
        conditions.push(eq(approvalWorkflows.status, status));
      }
      
      if (entityType) {
        conditions.push(eq(approvalWorkflows.entityType, entityType));
      }
      
      if (entityId) {
        conditions.push(eq(approvalWorkflows.entityId, entityId));
      }
      
      // Combine conditions
      const whereClause = conditions.length > 0
        ? and(...conditions)
        : undefined;

      const workflows = await db.query.approvalWorkflows.findMany({
        where: whereClause,
        with: {
          initiator: true,
          steps: {
            with: {
              approver: true
            },
            orderBy: asc(approvalSteps.order)
          }
        },
        orderBy: desc(approvalWorkflows.initiatedAt)
      });

      res.json(workflows);
    } catch (error) {
      console.error("Error fetching approval workflows:", error);
      res.status(500).json({ error: "Failed to fetch approval workflows" });
    }
  }
);

/**
 * Get approval workflow by ID
 * 
 * GET /api/approval-workflows/:id
 */
router.get(
  "/:id", 
  checkPermission([Permission.VIEW_APPROVAL_WORKFLOW]),
  async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      
      if (isNaN(id)) {
        return res.status(400).json({ error: "Invalid ID format" });
      }
      
      const workflow = await db.query.approvalWorkflows.findFirst({
        where: eq(approvalWorkflows.id, id),
        with: {
          initiator: true,
          steps: {
            with: {
              approver: true
            },
            orderBy: asc(approvalSteps.order)
          }
        }
      });
      
      if (!workflow) {
        return res.status(404).json({ error: "Approval workflow not found" });
      }
      
      res.json(workflow);
    } catch (error) {
      console.error(`Error fetching approval workflow with ID ${req.params.id}:`, error);
      res.status(500).json({ error: "Failed to fetch approval workflow" });
    }
  }
);

/**
 * Update approval workflow step
 * 
 * POST /api/approval-workflows/steps/:id/update
 */
router.post(
  "/steps/:id/update", 
  checkPermission([Permission.MANAGE_APPROVAL_WORKFLOW]),
  async (req: Request, res: Response) => {
    try {
      const stepId = parseInt(req.params.id);
      
      if (isNaN(stepId)) {
        return res.status(400).json({ error: "Invalid step ID format" });
      }
      
      // Schema validation for request body
      const schema = z.object({
        workflowId: z.number().int().positive(),
        status: z.enum(["pending", "approved", "rejected", "skipped"]),
        comments: z.string().optional()
      });
      
      const validatedData = schema.parse(req.body);
      
      // Start a transaction
      await db.transaction(async (tx) => {
        // Fetch the step and workflow for validation
        const step = await tx.query.approvalSteps.findFirst({
          where: eq(approvalSteps.id, stepId),
          with: {
            workflow: true
          }
        });
        
        if (!step) {
          throw new Error("Approval step not found");
        }
        
        if (step.workflow.id !== validatedData.workflowId) {
          throw new Error("Step does not belong to the specified workflow");
        }
        
        if (step.workflow.status !== "pending") {
          throw new Error("Cannot update step for a non-pending workflow");
        }
        
        if (step.status !== "pending") {
          throw new Error("Cannot update a non-pending step");
        }
        
        // Check if the user has the proper role to approve this step
        if (req.user!.role !== step.approverRole && req.user!.role !== UserRole.ADMIN) {
          throw new Error("User does not have the required role to update this step");
        }
        
        // Update the step
        await tx
          .update(approvalSteps)
          .set({
            status: validatedData.status,
            comments: validatedData.comments || null,
            approverUserId: req.user!.id,
            actionAt: new Date()
          })
          .where(eq(approvalSteps.id, stepId));
        
        // Check if this is the final step or if any step was rejected
        if (validatedData.status === "rejected") {
          // If rejected, update the workflow status to rejected
          await tx
            .update(approvalWorkflows)
            .set({
              status: "rejected",
              completedAt: new Date()
            })
            .where(eq(approvalWorkflows.id, step.workflow.id));
        } else if (validatedData.status === "approved") {
          // Check if this is the final step
          const remainingSteps = await tx.query.approvalSteps.findMany({
            where: and(
              eq(approvalSteps.workflowId, step.workflow.id),
              eq(approvalSteps.status, "pending")
            )
          });
          
          // If no remaining pending steps, mark workflow as approved
          if (remainingSteps.length === 0) {
            await tx
              .update(approvalWorkflows)
              .set({
                status: "approved",
                completedAt: new Date()
              })
              .where(eq(approvalWorkflows.id, step.workflow.id));
          }
        }
      });
      
      // Fetch the updated step with its workflow
      const updatedStep = await db.query.approvalSteps.findFirst({
        where: eq(approvalSteps.id, stepId),
        with: {
          workflow: {
            with: {
              steps: {
                with: {
                  approver: true
                },
                orderBy: asc(approvalSteps.order)
              }
            }
          },
          approver: true
        }
      });
      
      // Create audit log
      await createAuditLog({
        userId: req.user!.id,
        activity: validatedData.status === "approved" ? ActivityType.APPROVE : ActivityType.REJECT,
        entityType: "approval_workflow_step",
        entityId: stepId.toString(),
        details: {
          workflowId: validatedData.workflowId,
          status: validatedData.status,
          comments: validatedData.comments
        },
        ipAddress: req.ip,
        userAgent: req.get("user-agent"),
      });
      
      res.json(updatedStep);
    } catch (error: any) {
      console.error("Error updating approval workflow step:", error);
      
      if (error.name === "ZodError") {
        return res.status(400).json({ error: "Invalid input", details: error.errors });
      }
      
      res.status(500).json({ error: error.message || "Failed to update approval workflow step" });
    }
  }
);

/**
 * Get pending approval workflows requiring the current user's action
 * 
 * GET /api/approval-workflows/pending
 */
router.get(
  "/pending", 
  async (req: Request, res: Response) => {
    try {
      if (!req.isAuthenticated() || !req.user) {
        return res.status(401).json({ message: "Not authenticated" });
      }
      
      // Find steps that require the current user's role and are pending
      const pendingSteps = await db.query.approvalSteps.findMany({
        where: and(
          eq(approvalSteps.approverRole, req.user.role),
          eq(approvalSteps.status, "pending")
        ),
        with: {
          workflow: {
            with: {
              initiator: true,
              steps: {
                with: {
                  approver: true
                },
                orderBy: asc(approvalSteps.order)
              }
            }
          }
        }
      });
      
      // Filter out steps where the workflow status is not pending
      const filteredSteps = pendingSteps.filter(step => step.workflow.status === "pending");
      
      res.json(filteredSteps);
    } catch (error) {
      console.error("Error fetching pending approval workflows:", error);
      res.status(500).json({ error: "Failed to fetch pending approval workflows" });
    }
  }
);

export default router;