import { db } from "../db";
import { auditLogs } from "@shared/schema";
import { ActivityType } from "@shared/identity";

/**
 * Interface for creating audit log entry
 */
export interface CreateAuditLogParams {
  userId: number;
  activity: ActivityType;
  entityType: string;
  entityId: number | string;
  details?: Record<string, any>;
  ipAddress?: string;
  userAgent?: string;
  success?: boolean;
}

/**
 * Creates an audit log entry in the database
 * @param params Audit log parameters
 */
export async function createAuditLog(params: CreateAuditLogParams): Promise<any> {
  try {
    const {
      userId,
      activity,
      entityType,
      entityId,
      details,
      ipAddress,
      userAgent,
      success = true,
    } = params;

    // Insert the audit log
    const [log] = await db
      .insert(auditLogs)
      .values({
        userId,
        activityType: activity,
        entityType,
        entityId: typeof entityId === 'string' ? entityId : entityId.toString(),
        details: details ? JSON.stringify(details) : null,
        ipAddress: ipAddress || null,
        userAgent: userAgent || null,
        success,
        timestamp: new Date(),
      })
      .returning();

    return log;
  } catch (error: any) {
    console.error("Error creating audit log:", error);
    // Don't throw the error as audit logging should not interrupt the main flow
    return null;
  }
}

/**
 * Retrieves audit logs for a specific entity
 * @param entityType Type of entity (e.g. user, loan, approval_workflow)
 * @param entityId ID of the entity
 * @returns Array of audit logs
 */
export async function getEntityAuditLogs(
  entityType: string,
  entityId: number | string
): Promise<any> {
  try {
    const logs = await db.query.auditLogs.findMany({
      where: (auditLogs, { and, eq }) => 
        and(
          eq(auditLogs.entityType, entityType), 
          eq(auditLogs.entityId, typeof entityId === 'string' ? entityId : entityId.toString())
        ),
      with: {
        user: true,
      },
      orderBy: (auditLogs, { desc }) => [desc(auditLogs.timestamp)],
    });

    return logs;
  } catch (error: any) {
    console.error("Error retrieving entity audit logs:", error);
    throw error;
  }
}

/**
 * Retrieves audit logs for a specific user
 * @param userId ID of the user
 * @returns Array of audit logs
 */
export async function getUserAuditLogs(userId: number): Promise<any> {
  try {
    const logs = await db.query.auditLogs.findMany({
      where: (auditLogs, { eq }) => eq(auditLogs.userId, userId),
      orderBy: (auditLogs, { desc }) => [desc(auditLogs.timestamp)],
    });

    return logs;
  } catch (error: any) {
    console.error("Error retrieving user audit logs:", error);
    throw error;
  }
}

/**
 * Retrieves all audit logs with filtering options
 * @param options Filter options (activityType, entityType, startDate, endDate, limit, offset)
 * @returns Array of audit logs
 */
export async function getAuditLogs(options: {
  activityType?: ActivityType;
  entityType?: string;
  startDate?: Date;
  endDate?: Date;
  limit?: number;
  offset?: number;
}): Promise<any> {
  try {
    const {
      activityType,
      entityType,
      startDate,
      endDate,
      limit = 100,
      offset = 0,
    } = options;

    // Build query conditions
    const conditions = [];
    
    if (activityType) {
      conditions.push((auditLogs, { eq }) => eq(auditLogs.activityType, activityType));
    }
    
    if (entityType) {
      conditions.push((auditLogs, { eq }) => eq(auditLogs.entityType, entityType));
    }
    
    if (startDate) {
      conditions.push((auditLogs, { gte }) => gte(auditLogs.timestamp, startDate));
    }
    
    if (endDate) {
      conditions.push((auditLogs, { lte }) => lte(auditLogs.timestamp, endDate));
    }

    // Combine conditions
    const whereCondition = conditions.length > 0
      ? (auditLogs, { and }) => and(...conditions.map(condition => condition(auditLogs, { eq: db.eq, gte: db.gte, lte: db.lte })))
      : undefined;

    const logs = await db.query.auditLogs.findMany({
      where: whereCondition,
      with: {
        user: true,
      },
      orderBy: (auditLogs, { desc }) => [desc(auditLogs.timestamp)],
      limit,
      offset,
    });

    return logs;
  } catch (error: any) {
    console.error("Error retrieving audit logs:", error);
    throw error;
  }
}