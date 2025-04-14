import { Router, Request, Response } from "express";
import { db } from "../db";
import { loans } from "@shared/schema";
import { eq, and } from "drizzle-orm";
import { isAuthenticated } from "../middleware/auth";
import { hasPermission } from "../middleware/permissions";
import { createAuditLog } from "../services/audit-service";
import { ActivityType } from "@shared/identity";

export const regulatoryComplianceRouter = Router();

// Middleware to restrict access to regulatory compliance API
const requireRegulatoryAccess = (req: Request, res: Response, next: Function) => {
  const allowedRoles = ["admin", "compliance_officer", "risk_manager"];
  
  if (!req.user || !allowedRoles.includes(req.user.role)) {
    return res.status(403).json({ error: "Insufficient permissions to access regulatory compliance features" });
  }
  
  next();
};

// Get all PSL classified loans
regulatoryComplianceRouter.get(
  "/psl-loans",
  isAuthenticated,
  requireRegulatoryAccess,
  async (req: Request, res: Response) => {
    try {
      const pslLoans = await db.query.loans.findMany({
        where: eq(loans.isPSL, true),
        with: {
          borrower: true
        }
      });
      
      res.json(pslLoans);
    } catch (error: any) {
      console.error("Error fetching PSL loans:", error);
      res.status(500).json({ error: error.message || "Failed to fetch PSL loans" });
    }
  }
);

// Update PSL classification for a loan
regulatoryComplianceRouter.post(
  "/classify-loan",
  isAuthenticated,
  requireRegulatoryAccess,
  async (req: Request, res: Response) => {
    try {
      const { loanId, isPSL, pslCategory, pslSubCategory, certificationNotes } = req.body;
      
      if (!loanId) {
        return res.status(400).json({ error: "Loan ID is required" });
      }
      
      // Update loan PSL classification
      await db.update(loans)
        .set({
          isPSL: isPSL || false,
          pslCategory: isPSL ? pslCategory : null,
          pslSubCategory: isPSL ? pslSubCategory : null,
          pslCertificationDate: isPSL ? new Date() : null,
          pslCertifiedBy: isPSL ? req.user?.id : null,
        })
        .where(eq(loans.id, loanId));
      
      // Get updated loan data
      const updatedLoan = await db.query.loans.findFirst({
        where: eq(loans.id, loanId),
        with: {
          borrower: true
        }
      });
      
      // Create audit log
      await createAuditLog({
        userId: req.user!.id,
        activity: ActivityType.UPDATE,
        entityType: "loan",
        entityId: loanId,
        details: {
          action: "psl_classification_update",
          isPSL,
          pslCategory,
          pslSubCategory,
          certificationNotes
        },
        ipAddress: req.ip
      });
      
      res.json(updatedLoan);
    } catch (error: any) {
      console.error("Error updating PSL classification:", error);
      res.status(500).json({ error: error.message || "Failed to update PSL classification" });
    }
  }
);

// Get all regulatory reports
regulatoryComplianceRouter.get(
  "/reports",
  isAuthenticated,
  requireRegulatoryAccess,
  async (req: Request, res: Response) => {
    try {
      // In a real application, you would fetch from a database table.
      // For now, just return sample data for UI development.
      const reports = [
        {
          id: "REP-2023-001",
          reportType: "PSL Quarterly Return",
          reportPeriod: "Q2 2023",
          generatedAt: "2023-07-05T10:30:00Z",
          generatedBy: req.user?.fullName || "System",
          status: "completed",
          downloadUrl: "#",
          submissionStatus: "submitted",
          submittedAt: "2023-07-06T14:15:00Z",
        },
        {
          id: "REP-2023-002",
          reportType: "Risk Management Report",
          reportPeriod: "June 2023",
          generatedAt: "2023-07-10T09:45:00Z",
          generatedBy: req.user?.fullName || "System",
          status: "completed",
          downloadUrl: "#",
          submissionStatus: "pending",
          submittedAt: null,
        },
        {
          id: "REP-2023-003",
          reportType: "NPA Classification Report",
          reportPeriod: "Q2 2023",
          generatedAt: "2023-07-15T11:20:00Z",
          generatedBy: req.user?.fullName || "System",
          status: "completed",
          downloadUrl: "#",
          submissionStatus: "submitted",
          submittedAt: "2023-07-16T16:30:00Z",
        },
      ];
      
      res.json(reports);
    } catch (error: any) {
      console.error("Error fetching regulatory reports:", error);
      res.status(500).json({ error: error.message || "Failed to fetch regulatory reports" });
    }
  }
);

// Generate a new regulatory report
regulatoryComplianceRouter.post(
  "/generate-report",
  isAuthenticated,
  requireRegulatoryAccess,
  async (req: Request, res: Response) => {
    try {
      const { reportType, reportPeriod, description, includeClosedLoans, includeDefaultedLoans, cutoffDate } = req.body;
      
      if (!reportType || !reportPeriod) {
        return res.status(400).json({ error: "Report type and period are required" });
      }
      
      // In a real application, this would generate and store a report
      // For now, simulate a report generation process
      const reportId = `REP-${new Date().getFullYear()}-${Math.floor(Math.random() * 1000).toString().padStart(3, '0')}`;
      
      // Create audit log
      await createAuditLog({
        userId: req.user!.id,
        activity: ActivityType.CREATE,
        entityType: "regulatory_report",
        entityId: null, // Numeric ID would be used in a real implementation
        details: {
          reportId,
          reportType,
          reportPeriod,
          includeClosedLoans,
          includeDefaultedLoans,
          cutoffDate
        },
        ipAddress: req.ip
      });
      
      res.json({
        success: true,
        reportId,
        reportType,
        reportPeriod,
        generatedAt: new Date().toISOString(),
        generatedBy: req.user?.fullName || "System",
        status: "completed",
      });
    } catch (error: any) {
      console.error("Error generating regulatory report:", error);
      res.status(500).json({ error: error.message || "Failed to generate regulatory report" });
    }
  }
);

// Submit a regulatory report to regulator
regulatoryComplianceRouter.post(
  "/submit-report/:reportId",
  isAuthenticated,
  requireRegulatoryAccess,
  async (req: Request, res: Response) => {
    try {
      const { reportId } = req.params;
      
      if (!reportId) {
        return res.status(400).json({ error: "Report ID is required" });
      }
      
      // In a real application, this would update the report status
      // For now, simulate a submission process
      
      // Create audit log
      await createAuditLog({
        userId: req.user!.id,
        activity: ActivityType.UPDATE,
        entityType: "regulatory_report",
        entityId: null, // Numeric ID would be used in a real implementation
        details: {
          reportId,
          action: "submit_to_regulator",
          submittedAt: new Date().toISOString()
        },
        ipAddress: req.ip
      });
      
      res.json({
        success: true,
        reportId,
        submissionStatus: "submitted",
        submittedAt: new Date().toISOString(),
        submittedBy: req.user?.fullName || "System",
      });
    } catch (error: any) {
      console.error("Error submitting regulatory report:", error);
      res.status(500).json({ error: error.message || "Failed to submit regulatory report" });
    }
  }
);