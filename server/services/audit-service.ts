import { db } from "../db";
import { auditLogs } from "@shared/schema";
import { ActivityType } from "@shared/identity";

/**
 * Interface for audit log creation parameters
 */
interface CreateAuditLogParams {
  userId: number;
  activity: ActivityType;
  entityType: string;
  entityId: number | null;
  details?: any;
  ipAddress?: string;
}

/**
 * Create an audit log entry
 * @param params Parameters for the audit log
 * @returns The created audit log
 */
export async function createAuditLog(params: CreateAuditLogParams) {
  try {
    const { userId, activity, entityType, entityId, details, ipAddress } = params;
    
    const [auditLog] = await db
      .insert(auditLogs)
      .values({
        userId,
        action: activity,
        entityType,
        entityId,
        details,
        ipAddress,
      })
      .returning();
    
    return auditLog;
  } catch (error) {
    console.error("Error creating audit log:", error);
    throw error;
  }
}