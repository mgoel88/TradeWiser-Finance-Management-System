import { db } from "../db";
import { approvalWorkflows, approvalSteps, users } from "@shared/schema";
import { eq, and, inArray } from "drizzle-orm";
import { createAuditLog } from "./audit-service";
import { ActivityType } from "@shared/identity";
import {
  ApprovalWorkflowType,
  ApprovalStatus,
  ApprovalStepStatus,
  ApproverRole,
  DEFAULT_HIGH_VALUE_THRESHOLD,
  DEFAULT_LOAN_DISBURSEMENT_THRESHOLD,
  DEFAULT_WAREHOUSE_RECEIPT_VERIFICATION_THRESHOLD,
} from "@shared/approval-workflow";

/**
 * Interface for creating an approval workflow
 */
export interface CreateApprovalWorkflowRequest {
  workflowType: ApprovalWorkflowType;
  entityType: string;
  entityId: number;
  requestAmount?: number;
  initiatedBy: number;
  comments?: string;
  biometricVerificationId?: string;
  blockchainVerificationHash?: string;
  expiresInHours?: number;
  ipAddress?: string;
}

/**
 * Interface for updating an approval step
 */
export interface UpdateApprovalStepRequest {
  stepId: number;
  workflowId: number;
  approverUserId: number;
  status: ApprovalStepStatus;
  comments?: string;
  ipAddress?: string;
}

/**
 * Creates a new approval workflow with approval steps based on configuration
 * @param request Create workflow request
 * @returns Created workflow and steps
 */
export async function createApprovalWorkflow(
  request: CreateApprovalWorkflowRequest
): Promise<any> {
  try {
    const {
      workflowType,
      entityType,
      entityId,
      requestAmount = 0,
      initiatedBy,
      comments,
      biometricVerificationId,
      blockchainVerificationHash,
      expiresInHours = 48,
      ipAddress,
    } = request;

    // Get threshold configuration based on workflow type
    const thresholdConfig = getThresholdConfig(workflowType);

    // Set expiry date for workflow
    const expiresAt = new Date();
    expiresAt.setHours(expiresAt.getHours() + expiresInHours);

    // Insert workflow record
    const [workflow] = await db
      .insert(approvalWorkflows)
      .values({
        workflowType,
        entityType,
        entityId,
        requestAmount,
        status: ApprovalStatus.PENDING,
        initiatedBy,
        comments,
        biometricVerificationId,
        blockchainVerificationHash,
        expiresAt,
        initiatedAt: new Date(),
      })
      .returning();

    if (!workflow) {
      throw new Error("Failed to create approval workflow");
    }

    // Get eligible approvers for each required role
    const approverSteps = [];
    let orderIndex = 1;

    for (const requiredApprover of thresholdConfig.requiredApprovers) {
      const { approverRole, minCount } = requiredApprover;
      
      // Find users with the required role
      const eligibleApprovers = await db.query.users.findMany({
        where: eq(users.role, approverRole),
      });

      if (eligibleApprovers.length < minCount) {
        throw new Error(
          `Insufficient approvers for role ${approverRole}. Required: ${minCount}, Available: ${eligibleApprovers.length}`
        );
      }

      // Create approval steps for each required approver
      for (let i = 0; i < minCount; i++) {
        approverSteps.push({
          workflowId: workflow.id,
          approverRole,
          // Don't assign specific users at creation time
          status: ApprovalStepStatus.PENDING,
          order: orderIndex++,
          isRequired: true,
        });
      }
    }

    // Insert approval steps
    const steps = await db.insert(approvalSteps).values(approverSteps).returning();

    // Create audit log for workflow creation
    await createAuditLog({
      userId: initiatedBy,
      activity: ActivityType.CREATE,
      entityType: "approval_workflow",
      entityId: workflow.id,
      details: {
        workflowType,
        entityType,
        entityId,
        requestAmount,
      },
      ipAddress,
    });

    return {
      workflow,
      steps,
    };
  } catch (error: any) {
    console.error("Error creating approval workflow:", error);
    throw error;
  }
}

/**
 * Assigns an approval step to a specific user
 * @param stepId Step ID
 * @param userId User ID
 * @returns Updated step
 */
export async function assignApprovalStep(
  stepId: number,
  userId: number
): Promise<any> {
  try {
    // First, check if the user has the correct role for the step
    const step = await db.query.approvalSteps.findFirst({
      where: eq(approvalSteps.id, stepId),
    });

    if (!step) {
      throw new Error("Approval step not found");
    }

    const user = await db.query.users.findFirst({
      where: eq(users.id, userId),
    });

    if (!user) {
      throw new Error("User not found");
    }

    if (user.role !== step.approverRole && user.role !== "admin") {
      throw new Error(
        `User does not have the required role for this approval step. Required: ${step.approverRole}, User role: ${user.role}`
      );
    }

    // Update the step with the assigned user
    const [updatedStep] = await db
      .update(approvalSteps)
      .set({
        approverUserId: userId,
      })
      .where(eq(approvalSteps.id, stepId))
      .returning();

    return updatedStep;
  } catch (error: any) {
    console.error("Error assigning approval step:", error);
    throw error;
  }
}

/**
 * Updates an approval step (approve or reject) and updates workflow status if all steps are completed
 * @param request Update step request
 * @returns Updated workflow and step
 */
export async function updateApprovalStep(
  request: UpdateApprovalStepRequest
): Promise<any> {
  try {
    const {
      stepId,
      workflowId,
      approverUserId,
      status,
      comments,
      ipAddress,
    } = request;

    // Check if the step exists and belongs to the user
    const step = await db.query.approvalSteps.findFirst({
      where: and(
        eq(approvalSteps.id, stepId),
        eq(approvalSteps.workflowId, workflowId)
      ),
    });

    if (!step) {
      throw new Error("Approval step not found");
    }

    // Check if step is already approved or rejected
    if (
      step.status === ApprovalStepStatus.APPROVED ||
      step.status === ApprovalStepStatus.REJECTED
    ) {
      throw new Error(`Step is already ${step.status}`);
    }

    // Check if user is assigned to this step or has admin role
    const user = await db.query.users.findFirst({
      where: eq(users.id, approverUserId),
    });

    if (!user) {
      throw new Error("User not found");
    }

    if (
      step.approverUserId !== approverUserId &&
      user.role !== "admin" &&
      user.role !== step.approverRole
    ) {
      throw new Error("User is not authorized to update this approval step");
    }

    // Update the step
    const [updatedStep] = await db
      .update(approvalSteps)
      .set({
        status,
        approverUserId,
        comments,
        actionAt: new Date(),
      })
      .where(eq(approvalSteps.id, stepId))
      .returning();

    // Create audit log for step update
    await createAuditLog({
      userId: approverUserId,
      activity: ActivityType.UPDATE,
      entityType: "approval_step",
      entityId: stepId,
      details: {
        workflowId,
        status,
        comments,
      },
      ipAddress,
    });

    // Check workflow status
    const allSteps = await db.query.approvalSteps.findMany({
      where: eq(approvalSteps.workflowId, workflowId),
    });

    // If any required step is rejected, reject the workflow
    const hasRejectedRequiredStep = allSteps.some(
      (s) => s.status === ApprovalStepStatus.REJECTED && s.isRequired
    );

    if (hasRejectedRequiredStep) {
      const [updatedWorkflow] = await db
        .update(approvalWorkflows)
        .set({
          status: ApprovalStatus.REJECTED,
          completedAt: new Date(),
        })
        .where(eq(approvalWorkflows.id, workflowId))
        .returning();

      // Create audit log for workflow rejection
      await createAuditLog({
        userId: approverUserId,
        activity: ActivityType.UPDATE,
        entityType: "approval_workflow",
        entityId: workflowId,
        details: {
          status: ApprovalStatus.REJECTED,
          reason: "Required step rejected",
        },
        ipAddress,
      });

      return {
        step: updatedStep,
        workflow: updatedWorkflow,
        status: ApprovalStatus.REJECTED,
      };
    }

    // If all required steps are approved, approve the workflow
    const allRequiredStepsApproved = allSteps
      .filter((s) => s.isRequired)
      .every((s) => s.status === ApprovalStepStatus.APPROVED);

    if (allRequiredStepsApproved) {
      const [updatedWorkflow] = await db
        .update(approvalWorkflows)
        .set({
          status: ApprovalStatus.APPROVED,
          completedAt: new Date(),
        })
        .where(eq(approvalWorkflows.id, workflowId))
        .returning();

      // Create audit log for workflow approval
      await createAuditLog({
        userId: approverUserId,
        activity: ActivityType.UPDATE,
        entityType: "approval_workflow",
        entityId: workflowId,
        details: {
          status: ApprovalStatus.APPROVED,
        },
        ipAddress,
      });

      return {
        step: updatedStep,
        workflow: updatedWorkflow,
        status: ApprovalStatus.APPROVED,
      };
    }

    // Otherwise, keep the workflow pending
    const workflow = await db.query.approvalWorkflows.findFirst({
      where: eq(approvalWorkflows.id, workflowId),
    });

    return {
      step: updatedStep,
      workflow,
      status: ApprovalStatus.PENDING,
    };
  } catch (error: any) {
    console.error("Error updating approval step:", error);
    throw error;
  }
}

/**
 * Gets an approval workflow with its steps
 * @param workflowId Workflow ID
 * @returns Workflow with steps
 */
export async function getApprovalWorkflow(workflowId: number): Promise<any> {
  try {
    const workflow = await db.query.approvalWorkflows.findFirst({
      where: eq(approvalWorkflows.id, workflowId),
      with: {
        steps: {
          orderBy: (steps, { asc }) => [asc(steps.order)],
        },
        initiator: true,
      },
    });

    if (!workflow) {
      throw new Error("Approval workflow not found");
    }

    return workflow;
  } catch (error: any) {
    console.error("Error getting approval workflow:", error);
    throw error;
  }
}

/**
 * Gets all approval workflows for a specific entity
 * @param entityType Entity type
 * @param entityId Entity ID
 * @returns Workflows for the entity
 */
export async function getEntityApprovalWorkflows(
  entityType: string,
  entityId: number
): Promise<any> {
  try {
    const workflows = await db.query.approvalWorkflows.findMany({
      where: and(
        eq(approvalWorkflows.entityType, entityType),
        eq(approvalWorkflows.entityId, entityId)
      ),
      with: {
        steps: {
          orderBy: (steps, { asc }) => [asc(steps.order)],
        },
        initiator: true,
      },
      orderBy: (workflows, { desc }) => [desc(workflows.initiatedAt)],
    });

    return workflows;
  } catch (error: any) {
    console.error("Error getting entity approval workflows:", error);
    throw error;
  }
}

/**
 * Gets pending approval steps for a specific user
 * @param userId User ID
 * @returns Pending steps for the user
 */
export async function getUserPendingApprovals(userId: number): Promise<any> {
  try {
    // Get user role
    const user = await db.query.users.findFirst({
      where: eq(users.id, userId),
    });

    if (!user) {
      throw new Error("User not found");
    }

    // Find approval steps assigned to this user or matching the user's role
    // that are in pending status
    const pendingSteps = await db.query.approvalSteps.findMany({
      where: and(
        eq(approvalSteps.status, ApprovalStepStatus.PENDING),
        inArray(approvalSteps.approverRole, [user.role])
      ),
      with: {
        workflow: true,
      },
    });

    return pendingSteps;
  } catch (error: any) {
    console.error("Error getting user pending approvals:", error);
    throw error;
  }
}

/**
 * Helper function to get threshold configuration based on workflow type
 * @param workflowType Workflow type
 * @returns Threshold configuration
 */
function getThresholdConfig(workflowType: ApprovalWorkflowType) {
  switch (workflowType) {
    case ApprovalWorkflowType.HIGH_VALUE_TRANSACTION:
      return DEFAULT_HIGH_VALUE_THRESHOLD;
    case ApprovalWorkflowType.LOAN_DISBURSEMENT:
      return DEFAULT_LOAN_DISBURSEMENT_THRESHOLD;
    case ApprovalWorkflowType.WAREHOUSE_RECEIPT_VERIFICATION:
      return DEFAULT_WAREHOUSE_RECEIPT_VERIFICATION_THRESHOLD;
    default:
      return DEFAULT_HIGH_VALUE_THRESHOLD;
  }
}