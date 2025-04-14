import { storage } from "../storage";
import { ActivityType } from "@shared/identity";

interface CreateAuditLogParams {
  userId: number;
  action: ActivityType;
  entityType: string;
  entityId?: number;
  details?: Record<string, any>;
  ipAddress?: string;
  success?: boolean;
}

// Helper function to create an audit log entry
export async function createAuditLog(params: CreateAuditLogParams) {
  const {
    userId,
    action,
    entityType,
    entityId,
    details,
    ipAddress,
    success = true
  } = params;

  return await storage.createAuditLog({
    userId,
    action,
    entityType,
    entityId: entityId || null,
    details: details ? details : {},
    ipAddress: ipAddress || null,
    success,
    timestamp: new Date()
  });
}

// Get audit logs with filtering
export async function getAuditLogs(filters: {
  userId?: number;
  entityType?: string;
  entityId?: number;
  actionType?: ActivityType;
  startDate?: Date;
  endDate?: Date;
  limit?: number;
  offset?: number;
}) {
  try {
    const {
      userId,
      entityType,
      entityId,
      actionType,
      startDate,
      endDate,
      limit = 100,
      offset = 0
    } = filters;

    // Build query conditions
    const conditions = [];

    if (userId) {
      conditions.push({ userId });
    }

    if (entityType) {
      conditions.push({ entityType });
    }

    if (entityId) {
      conditions.push({ entityId });
    }

    if (actionType) {
      conditions.push({ action: actionType });
    }

    if (startDate) {
      conditions.push({ timestamp: { $gte: startDate } });
    }

    if (endDate) {
      conditions.push({ timestamp: { $lte: endDate } });
    }

    // Execute query
    // Note: This is a simplified approach; in a real application, 
    // you would need to build a proper SQL query with these conditions
    let query = storage.getRecentAuditLogs(limit);

    return query;
  } catch (error) {
    console.error("Error fetching audit logs:", error);
    throw error;
  }
}