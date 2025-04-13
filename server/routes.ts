import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth } from "./auth";
import { insertWarehouseReceiptSchema, insertCommodityPriceSchema, insertCreditLineSchema, insertLoanSchema, insertLoanCollateralSchema, insertTransactionSchema } from "@shared/schema";
import { ZodError } from "zod";
import { fromZodError } from "zod-validation-error";

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth routes - sets up /api/register, /api/login, /api/logout, /api/user
  setupAuth(app);
  
  // Middleware to ensure user is authenticated
  const ensureAuthenticated = (req: any, res: any, next: any) => {
    if (req.isAuthenticated()) {
      return next();
    }
    res.status(401).json({ message: "Unauthorized" });
  };
  
  // Middleware to create audit logs
  const createAuditLog = (action: string, entityType: string) => {
    return async (req: any, res: any, next: any) => {
      const originalJson = res.json;
      res.json = function(data: any) {
        if (res.statusCode >= 200 && res.statusCode < 300) {
          const entityId = data.id;
          try {
            storage.createAuditLog({
              userId: req.user.id,
              action,
              entityType,
              entityId,
              details: req.body,
              ipAddress: req.ip,
            });
          } catch (error) {
            console.error("Failed to create audit log:", error);
          }
        }
        return originalJson.call(this, data);
      };
      next();
    };
  };

  // Dashboard Data
  app.get("/api/dashboard", ensureAuthenticated, async (req, res) => {
    try {
      const commodityPrices = await storage.getLatestCommodityPrices();
      const recentTransactions = await storage.getRecentTransactions(5);
      const activeAlerts = await storage.getActiveAlerts();
      
      res.json({
        commodityPrices,
        recentTransactions,
        activeAlerts
      });
    } catch (error) {
      console.error("Dashboard error:", error);
      res.status(500).json({ message: "Failed to fetch dashboard data" });
    }
  });
  
  // Warehouse Receipts
  app.get("/api/warehouse-receipts", ensureAuthenticated, async (req, res) => {
    try {
      const borrowerId = parseInt(req.query.borrowerId as string);
      let receipts;
      
      if (borrowerId) {
        receipts = await storage.getWarehouseReceiptsByBorrowerId(borrowerId);
      } else {
        // Based on user role, determine what data to return
        if (req.user.role === "borrower") {
          const borrower = await storage.getBorrowerByUserId(req.user.id);
          if (borrower) {
            receipts = await storage.getWarehouseReceiptsByBorrowerId(borrower.id);
          } else {
            receipts = [];
          }
        } else {
          // For staff, return all (should paginate in production)
          receipts = []; // This should be replaced with a proper query
        }
      }
      
      res.json(receipts);
    } catch (error) {
      console.error("Warehouse receipt error:", error);
      res.status(500).json({ message: "Failed to fetch warehouse receipts" });
    }
  });
  
  app.get("/api/warehouse-receipts/:id", ensureAuthenticated, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const receipt = await storage.getWarehouseReceipt(id);
      
      if (!receipt) {
        return res.status(404).json({ message: "Warehouse receipt not found" });
      }
      
      res.json(receipt);
    } catch (error) {
      console.error("Get warehouse receipt error:", error);
      res.status(500).json({ message: "Failed to fetch warehouse receipt" });
    }
  });
  
  app.post("/api/warehouse-receipts", ensureAuthenticated, createAuditLog("CREATE", "warehouse_receipt"), async (req, res) => {
    try {
      const validatedData = insertWarehouseReceiptSchema.parse(req.body);
      
      // Check if receipt number already exists
      const existingReceipt = await storage.getWarehouseReceiptByNumber(validatedData.receiptNumber);
      if (existingReceipt) {
        return res.status(400).json({ message: "Warehouse receipt number already exists" });
      }
      
      const newReceipt = await storage.createWarehouseReceipt(validatedData);
      res.status(201).json(newReceipt);
    } catch (error) {
      if (error instanceof ZodError) {
        return res.status(400).json({ message: fromZodError(error).message });
      }
      console.error("Create warehouse receipt error:", error);
      res.status(500).json({ message: "Failed to create warehouse receipt" });
    }
  });
  
  app.patch("/api/warehouse-receipts/:id", ensureAuthenticated, createAuditLog("UPDATE", "warehouse_receipt"), async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      
      const updatedReceipt = await storage.updateWarehouseReceipt(id, req.body);
      if (!updatedReceipt) {
        return res.status(404).json({ message: "Warehouse receipt not found" });
      }
      
      res.json(updatedReceipt);
    } catch (error) {
      console.error("Update warehouse receipt error:", error);
      res.status(500).json({ message: "Failed to update warehouse receipt" });
    }
  });
  
  // Commodity Prices
  app.get("/api/commodity-prices", ensureAuthenticated, async (req, res) => {
    try {
      const prices = await storage.getLatestCommodityPrices();
      res.json(prices);
    } catch (error) {
      console.error("Commodity prices error:", error);
      res.status(500).json({ message: "Failed to fetch commodity prices" });
    }
  });
  
  app.post("/api/commodity-prices", ensureAuthenticated, createAuditLog("CREATE", "commodity_price"), async (req, res) => {
    try {
      const validatedData = insertCommodityPriceSchema.parse(req.body);
      const newPrice = await storage.createCommodityPrice(validatedData);
      res.status(201).json(newPrice);
    } catch (error) {
      if (error instanceof ZodError) {
        return res.status(400).json({ message: fromZodError(error).message });
      }
      console.error("Create commodity price error:", error);
      res.status(500).json({ message: "Failed to create commodity price" });
    }
  });
  
  // Credit Lines
  app.get("/api/credit-lines", ensureAuthenticated, async (req, res) => {
    try {
      const borrowerId = parseInt(req.query.borrowerId as string);
      let creditLines;
      
      if (borrowerId) {
        creditLines = await storage.getCreditLinesByBorrowerId(borrowerId);
      } else {
        // Based on user role, determine what data to return
        if (req.user.role === "borrower") {
          const borrower = await storage.getBorrowerByUserId(req.user.id);
          if (borrower) {
            creditLines = await storage.getCreditLinesByBorrowerId(borrower.id);
          } else {
            creditLines = [];
          }
        } else {
          // For staff, return all (should paginate in production)
          creditLines = []; // This should be replaced with a proper query
        }
      }
      
      res.json(creditLines);
    } catch (error) {
      console.error("Credit line error:", error);
      res.status(500).json({ message: "Failed to fetch credit lines" });
    }
  });
  
  app.post("/api/credit-lines", ensureAuthenticated, createAuditLog("CREATE", "credit_line"), async (req, res) => {
    try {
      const validatedData = insertCreditLineSchema.parse(req.body);
      const newCreditLine = await storage.createCreditLine(validatedData);
      res.status(201).json(newCreditLine);
    } catch (error) {
      if (error instanceof ZodError) {
        return res.status(400).json({ message: fromZodError(error).message });
      }
      console.error("Create credit line error:", error);
      res.status(500).json({ message: "Failed to create credit line" });
    }
  });
  
  app.patch("/api/credit-lines/:id", ensureAuthenticated, createAuditLog("UPDATE", "credit_line"), async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      
      const updatedCreditLine = await storage.updateCreditLine(id, req.body);
      if (!updatedCreditLine) {
        return res.status(404).json({ message: "Credit line not found" });
      }
      
      res.json(updatedCreditLine);
    } catch (error) {
      console.error("Update credit line error:", error);
      res.status(500).json({ message: "Failed to update credit line" });
    }
  });
  
  // Loans
  app.get("/api/loans", ensureAuthenticated, async (req, res) => {
    try {
      const borrowerId = parseInt(req.query.borrowerId as string);
      let loans;
      
      if (borrowerId) {
        loans = await storage.getLoansByBorrowerId(borrowerId);
      } else {
        // Based on user role, determine what data to return
        if (req.user.role === "borrower") {
          const borrower = await storage.getBorrowerByUserId(req.user.id);
          if (borrower) {
            loans = await storage.getLoansByBorrowerId(borrower.id);
          } else {
            loans = [];
          }
        } else {
          // For staff, return recent loans
          loans = await storage.getRecentLoans(10);
        }
      }
      
      res.json(loans);
    } catch (error) {
      console.error("Loans error:", error);
      res.status(500).json({ message: "Failed to fetch loans" });
    }
  });
  
  app.get("/api/loans/:id", ensureAuthenticated, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const loan = await storage.getLoan(id);
      
      if (!loan) {
        return res.status(404).json({ message: "Loan not found" });
      }
      
      res.json(loan);
    } catch (error) {
      console.error("Get loan error:", error);
      res.status(500).json({ message: "Failed to fetch loan" });
    }
  });
  
  app.post("/api/loans", ensureAuthenticated, createAuditLog("CREATE", "loan"), async (req, res) => {
    try {
      const validatedData = insertLoanSchema.parse(req.body);
      
      // Add created by user
      validatedData.createdBy = req.user.id;
      
      const newLoan = await storage.createLoan(validatedData);
      res.status(201).json(newLoan);
    } catch (error) {
      if (error instanceof ZodError) {
        return res.status(400).json({ message: fromZodError(error).message });
      }
      console.error("Create loan error:", error);
      res.status(500).json({ message: "Failed to create loan" });
    }
  });
  
  app.patch("/api/loans/:id", ensureAuthenticated, createAuditLog("UPDATE", "loan"), async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      
      // Add updated timestamp
      req.body.updatedAt = new Date();
      
      const updatedLoan = await storage.updateLoan(id, req.body);
      if (!updatedLoan) {
        return res.status(404).json({ message: "Loan not found" });
      }
      
      res.json(updatedLoan);
    } catch (error) {
      console.error("Update loan error:", error);
      res.status(500).json({ message: "Failed to update loan" });
    }
  });
  
  // Loan Collaterals
  app.get("/api/loan-collaterals", ensureAuthenticated, async (req, res) => {
    try {
      const loanId = parseInt(req.query.loanId as string);
      if (!loanId) {
        return res.status(400).json({ message: "Loan ID is required" });
      }
      
      const collaterals = await storage.getLoanCollateralsByLoanId(loanId);
      res.json(collaterals);
    } catch (error) {
      console.error("Loan collaterals error:", error);
      res.status(500).json({ message: "Failed to fetch loan collaterals" });
    }
  });
  
  app.post("/api/loan-collaterals", ensureAuthenticated, createAuditLog("CREATE", "loan_collateral"), async (req, res) => {
    try {
      const validatedData = insertLoanCollateralSchema.parse(req.body);
      const newCollateral = await storage.createLoanCollateral(validatedData);
      
      // Update warehouse receipt lien status
      const warehouseReceipt = await storage.getWarehouseReceipt(validatedData.warehouseReceiptId);
      if (warehouseReceipt) {
        await storage.updateWarehouseReceipt(validatedData.warehouseReceiptId, {
          lienStatus: "full_lien"
        });
      }
      
      res.status(201).json(newCollateral);
    } catch (error) {
      if (error instanceof ZodError) {
        return res.status(400).json({ message: fromZodError(error).message });
      }
      console.error("Create loan collateral error:", error);
      res.status(500).json({ message: "Failed to create loan collateral" });
    }
  });
  
  app.patch("/api/loan-collaterals/:id", ensureAuthenticated, createAuditLog("UPDATE", "loan_collateral"), async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      
      const updatedCollateral = await storage.updateLoanCollateral(id, req.body);
      if (!updatedCollateral) {
        return res.status(404).json({ message: "Loan collateral not found" });
      }
      
      // If status is released, update warehouse receipt lien status
      if (req.body.status === "released") {
        const warehouseReceipt = await storage.getWarehouseReceipt(updatedCollateral.warehouseReceiptId);
        if (warehouseReceipt) {
          await storage.updateWarehouseReceipt(updatedCollateral.warehouseReceiptId, {
            lienStatus: "unlocked"
          });
        }
      }
      
      res.json(updatedCollateral);
    } catch (error) {
      console.error("Update loan collateral error:", error);
      res.status(500).json({ message: "Failed to update loan collateral" });
    }
  });
  
  // Transactions
  app.get("/api/transactions", ensureAuthenticated, async (req, res) => {
    try {
      const loanId = parseInt(req.query.loanId as string);
      let transactions;
      
      if (loanId) {
        transactions = await storage.getTransactionsByLoanId(loanId);
      } else {
        transactions = await storage.getRecentTransactions(10);
      }
      
      res.json(transactions);
    } catch (error) {
      console.error("Transactions error:", error);
      res.status(500).json({ message: "Failed to fetch transactions" });
    }
  });
  
  app.post("/api/transactions", ensureAuthenticated, createAuditLog("CREATE", "transaction"), async (req, res) => {
    try {
      const validatedData = insertTransactionSchema.parse(req.body);
      
      // Add created by user
      validatedData.createdBy = req.user.id;
      
      const newTransaction = await storage.createTransaction(validatedData);
      
      // Update loan outstanding amount based on transaction type
      const loan = await storage.getLoan(validatedData.loanId);
      if (loan) {
        let updatedAmount = 0;
        if (validatedData.transactionType === "disbursement") {
          updatedAmount = Number(loan.outstandingAmount) + Number(validatedData.amount);
          await storage.updateLoan(loan.id, {
            disbursedAmount: Number(loan.disbursedAmount) + Number(validatedData.amount),
            outstandingAmount: updatedAmount
          });
        } else if (validatedData.transactionType === "repayment") {
          updatedAmount = Number(loan.outstandingAmount) - Number(validatedData.amount);
          await storage.updateLoan(loan.id, {
            outstandingAmount: updatedAmount
          });
        }
      }
      
      res.status(201).json(newTransaction);
    } catch (error) {
      if (error instanceof ZodError) {
        return res.status(400).json({ message: fromZodError(error).message });
      }
      console.error("Create transaction error:", error);
      res.status(500).json({ message: "Failed to create transaction" });
    }
  });
  
  // Audit Logs
  app.get("/api/audit-logs", ensureAuthenticated, async (req, res) => {
    try {
      // Only admin users can view audit logs
      if (req.user.role !== "admin") {
        return res.status(403).json({ message: "Access denied" });
      }
      
      const limit = parseInt(req.query.limit as string) || 50;
      const logs = await storage.getRecentAuditLogs(limit);
      res.json(logs);
    } catch (error) {
      console.error("Audit logs error:", error);
      res.status(500).json({ message: "Failed to fetch audit logs" });
    }
  });
  
  // Alerts
  app.get("/api/alerts", ensureAuthenticated, async (req, res) => {
    try {
      const alerts = await storage.getActiveAlerts();
      res.json(alerts);
    } catch (error) {
      console.error("Alerts error:", error);
      res.status(500).json({ message: "Failed to fetch alerts" });
    }
  });
  
  app.patch("/api/alerts/:id", ensureAuthenticated, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      
      // If acknowledging the alert, add user info
      if (req.body.status === "acknowledged") {
        req.body.acknowledgedAt = new Date();
        req.body.acknowledgedBy = req.user.id;
      }
      
      const updatedAlert = await storage.updateAlert(id, req.body);
      if (!updatedAlert) {
        return res.status(404).json({ message: "Alert not found" });
      }
      
      res.json(updatedAlert);
    } catch (error) {
      console.error("Update alert error:", error);
      res.status(500).json({ message: "Failed to update alert" });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
