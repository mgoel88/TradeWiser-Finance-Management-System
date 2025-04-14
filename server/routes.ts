import type { Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth } from "./auth";
import { ApiResource, Permission, ActivityType } from "@shared/identity";
import { loadTenantContext } from "./middleware/tenant-context";
import { 
  insertWarehouseReceiptSchema, 
  insertCommodityPriceSchema, 
  insertCreditLineSchema, 
  insertLoanSchema, 
  insertLoanCollateralSchema, 
  insertTransactionSchema,
  insertLendingPartnerSchema,
  insertCoLendingArrangementSchema,
  insertCoLendingParticipationSchema
} from "@shared/schema";
import { ZodError } from "zod";
import { fromZodError } from "zod-validation-error";
import { WebSocketServer, WebSocket } from 'ws';
import {
  isAuthenticated,
  apiAccessControl,
  hasPermissionMiddleware,
  rateLimiter,
  securityHeaders
} from './middleware/auth';
import {
  getCommodityData,
  getAllCommoditiesData,
  refreshPricePrediction,
  calculatePortfolioRisk
} from './analytics';

// Import the new API modules
import { registerApiRoutes } from './api';

export async function registerRoutes(app: Express): Promise<Server> {
  // Create HTTP server
  const httpServer = createServer(app);
  
  // Register the standardized API routes (v1)
  registerApiRoutes(app);
  
  // Tenant roles management endpoints
  app.get('/api/tenant-roles', isAuthenticated, hasPermissionMiddleware([Permission.VIEW_TENANT_ROLES]), async (req, res) => {
    try {
      if (!req.user?.tenantId) {
        return res.status(403).json({ message: 'No tenant association found' });
      }
      
      // Check if there's a permission query parameter to filter roles by permission
      const permissionFilter = req.query.permission as string;
      
      const roles = await storage.getTenantRoles(req.user.tenantId);
      
      if (permissionFilter) {
        // Filter roles that have the specified permission
        const filteredRoles = roles.filter(role => {
          // If permissions is an array of strings
          if (Array.isArray(role.permissions)) {
            return role.permissions.includes(permissionFilter);
          } 
          // If permissions is stored as a JSON object with custom structure
          else if (typeof role.permissions === 'object' && role.permissions !== null) {
            // Implement custom permission check based on your permission structure
            const permissionsObj = role.permissions as any;
            
            // Check if the permission exists anywhere in the custom permissions structure
            // This may need to be adapted based on your specific permission format
            return JSON.stringify(permissionsObj).includes(permissionFilter);
          }
          
          return false;
        });
        
        res.json(filteredRoles);
      } else {
        // Return all roles if no permission filter
        res.json(roles);
      }
    } catch (error) {
      console.error('Error fetching tenant roles:', error);
      res.status(500).json({ message: 'Error fetching tenant roles' });
    }
  });
  
  app.get('/api/tenant-roles/:id', isAuthenticated, hasPermissionMiddleware([Permission.VIEW_TENANT_ROLES]), async (req, res) => {
    try {
      const roleId = parseInt(req.params.id);
      if (isNaN(roleId)) {
        return res.status(400).json({ message: 'Invalid role ID' });
      }
      
      const role = await storage.getTenantRole(roleId);
      
      if (!role) {
        return res.status(404).json({ message: 'Role not found' });
      }
      
      if (role.tenantId !== req.user.tenantId && req.user.role !== 'admin') {
        return res.status(403).json({ message: 'You do not have access to this role' });
      }
      
      res.json(role);
    } catch (error) {
      console.error('Error fetching tenant role:', error);
      res.status(500).json({ message: 'Error fetching tenant role' });
    }
  });
  
  app.post('/api/tenant-roles', isAuthenticated, hasPermissionMiddleware([Permission.MANAGE_ROLES]), async (req, res) => {
    try {
      if (!req.user.tenantId) {
        return res.status(403).json({ message: 'No tenant association found' });
      }
      
      const { name, displayName, description, permissions, isDefault } = req.body;
      
      if (!name || !displayName) {
        return res.status(400).json({ message: 'Name and display name are required' });
      }
      
      // Check if role with same name already exists
      const existingRole = await storage.getTenantRoleByName(req.user.tenantId, name);
      if (existingRole) {
        return res.status(409).json({ message: 'Role with that name already exists' });
      }
      
      const newRole = await storage.createTenantRole({
        tenantId: req.user.tenantId,
        name,
        displayName,
        description,
        permissions: permissions || [],
        isDefault: isDefault || false
      });
      
      // Create audit log
      await storage.createAuditLog({
        userId: req.user.id,
        action: ActivityType.CREATE,
        entityType: ApiResource.TENANT_ROLE,
        entityId: newRole.id,
        details: { role: newRole },
        ipAddress: req.ip
      });
      
      res.status(201).json(newRole);
    } catch (error) {
      console.error('Error creating tenant role:', error);
      res.status(500).json({ message: 'Error creating tenant role' });
    }
  });
  
  app.put('/api/tenant-roles/:id', isAuthenticated, hasPermissionMiddleware([Permission.MANAGE_ROLES]), async (req, res) => {
    try {
      const roleId = parseInt(req.params.id);
      if (isNaN(roleId)) {
        return res.status(400).json({ message: 'Invalid role ID' });
      }
      
      const role = await storage.getTenantRole(roleId);
      
      if (!role) {
        return res.status(404).json({ message: 'Role not found' });
      }
      
      if (role.tenantId !== req.user.tenantId && req.user.role !== 'admin') {
        return res.status(403).json({ message: 'You do not have access to this role' });
      }
      
      const { name, displayName, description, permissions, isDefault } = req.body;
      
      // If changing the name, check if the new name already exists
      if (name && name !== role.name) {
        const existingRole = await storage.getTenantRoleByName(req.user.tenantId, name);
        if (existingRole && existingRole.id !== roleId) {
          return res.status(409).json({ message: 'Role with that name already exists' });
        }
      }
      
      const updatedRole = await storage.updateTenantRole(roleId, {
        name: name || role.name,
        displayName: displayName || role.displayName,
        description: description !== undefined ? description : role.description,
        permissions: permissions || role.permissions,
        isDefault: isDefault !== undefined ? isDefault : role.isDefault,
        updatedAt: new Date()
      });
      
      // Create audit log
      await storage.createAuditLog({
        userId: req.user.id,
        action: ActivityType.UPDATE,
        entityType: ApiResource.TENANT_ROLE,
        entityId: roleId,
        details: { before: role, after: updatedRole },
        ipAddress: req.ip
      });
      
      res.json(updatedRole);
    } catch (error) {
      console.error('Error updating tenant role:', error);
      res.status(500).json({ message: 'Error updating tenant role' });
    }
  });
  
  app.delete('/api/tenant-roles/:id', isAuthenticated, hasPermissionMiddleware([Permission.MANAGE_ROLES]), async (req, res) => {
    try {
      const roleId = parseInt(req.params.id);
      if (isNaN(roleId)) {
        return res.status(400).json({ message: 'Invalid role ID' });
      }
      
      const role = await storage.getTenantRole(roleId);
      
      if (!role) {
        return res.status(404).json({ message: 'Role not found' });
      }
      
      if (role.tenantId !== req.user.tenantId && req.user.role !== 'admin') {
        return res.status(403).json({ message: 'You do not have access to this role' });
      }
      
      // Check if any users are currently using this role
      const usersWithRole = await storage.getUsersByRole(role.name);
      if (usersWithRole.length > 0) {
        return res.status(409).json({ 
          message: 'Cannot delete role as it is assigned to users',
          affectedUsers: usersWithRole.map(u => ({ id: u.id, username: u.username }))
        });
      }
      
      // Delete the role
      const success = await storage.deleteTenantRole(roleId);
      
      if (!success) {
        return res.status(500).json({ message: 'Failed to delete role' });
      }
      
      // Create audit log
      await storage.createAuditLog({
        userId: req.user.id,
        action: ActivityType.DELETE,
        entityType: ApiResource.TENANT_ROLE,
        entityId: roleId,
        details: { deletedRole: role },
        ipAddress: req.ip
      });
      
      res.status(204).end();
    } catch (error) {
      console.error('Error deleting tenant role:', error);
      res.status(500).json({ message: 'Error deleting tenant role' });
    }
  });
  
  // Get the default tenant role
  app.get('/api/tenant-roles/default', isAuthenticated, hasPermissionMiddleware([Permission.VIEW_TENANT_ROLES]), async (req, res) => {
    try {
      if (!req.user?.tenantId) {
        return res.status(403).json({ message: 'No tenant association found' });
      }
      
      const defaultRole = await storage.getDefaultTenantRole(req.user.tenantId);
      
      if (!defaultRole) {
        return res.status(404).json({ message: 'No default role found for this tenant' });
      }
      
      res.json(defaultRole);
    } catch (error) {
      console.error('Error fetching default tenant role:', error);
      res.status(500).json({ message: 'Error fetching default tenant role' });
    }
  });
  
  // Set a tenant role as the default role
  app.put('/api/tenant-roles/:id/set-default', isAuthenticated, hasPermissionMiddleware([Permission.MANAGE_ROLES]), async (req, res) => {
    try {
      const roleId = parseInt(req.params.id);
      if (isNaN(roleId)) {
        return res.status(400).json({ message: 'Invalid role ID' });
      }
      
      if (!req.user?.tenantId) {
        return res.status(403).json({ message: 'No tenant association found' });
      }
      
      const role = await storage.getTenantRole(roleId);
      
      if (!role) {
        return res.status(404).json({ message: 'Role not found' });
      }
      
      if (role.tenantId !== req.user.tenantId && req.user.role !== 'admin') {
        return res.status(403).json({ message: 'You do not have access to this role' });
      }
      
      // Get current default role (if any)
      const currentDefault = await storage.getDefaultTenantRole(req.user.tenantId);
      
      // First, unset the current default role
      if (currentDefault) {
        await storage.updateTenantRole(currentDefault.id, {
          isDefault: false,
          updatedAt: new Date()
        });
      }
      
      // Then set the new default role
      const updatedRole = await storage.updateTenantRole(roleId, {
        isDefault: true,
        updatedAt: new Date()
      });
      
      // Create audit log
      await storage.createAuditLog({
        userId: req.user.id,
        action: ActivityType.UPDATE,
        entityType: ApiResource.TENANT_ROLE,
        entityId: roleId,
        details: { 
          action: 'set_as_default', 
          previousDefault: currentDefault ? currentDefault.id : null 
        },
        ipAddress: req.ip
      });
      
      res.json(updatedRole);
    } catch (error) {
      console.error('Error setting default tenant role:', error);
      res.status(500).json({ message: 'Error setting default tenant role' });
    }
  });
  
  // Get tenant roles by name
  app.get('/api/tenant-roles/by-name/:name', isAuthenticated, hasPermissionMiddleware([Permission.VIEW_TENANT_ROLES]), async (req, res) => {
    try {
      if (!req.user?.tenantId) {
        return res.status(403).json({ message: 'No tenant association found' });
      }
      
      const name = req.params.name;
      if (!name) {
        return res.status(400).json({ message: 'Role name is required' });
      }
      
      const role = await storage.getTenantRoleByName(req.user.tenantId, name);
      
      if (!role) {
        return res.status(404).json({ message: 'Role not found' });
      }
      
      res.json(role);
    } catch (error) {
      console.error('Error fetching tenant role by name:', error);
      res.status(500).json({ message: 'Error fetching tenant role by name' });
    }
  });
  
  // Set up WebSocket server for real-time alerts
  const wss = new WebSocketServer({ server: httpServer, path: '/ws' });
  
  // Track connected clients
  const connectedClients = new Map<string, WebSocket>();
  
  wss.on('connection', (ws, req) => {
    console.log('WebSocket client connected');
    
    // Extract user information from session
    const sessionCookie = req.headers.cookie?.split(';')
      .find(c => c.trim().startsWith('connect.sid='));
    
    if (sessionCookie) {
      const sessionId = decodeURIComponent(sessionCookie.split('=')[1].split('.')[0].slice(2));
      
      // Store client connection with session ID as key
      connectedClients.set(sessionId, ws);
      
      // Send initial connected message
      ws.send(JSON.stringify({ 
        type: 'connection_established',
        message: 'Connected to secure alert system'
      }));
      
      ws.on('message', (message) => {
        try {
          // Handle incoming messages if needed
          const data = JSON.parse(message.toString());
          console.log('Received websocket message:', data);
          
          // Example: client requests alerts
          if (data.type === 'request_alerts') {
            storage.getActiveAlerts()
              .then(alerts => {
                if (ws.readyState === WebSocket.OPEN) {
                  ws.send(JSON.stringify({
                    type: 'alerts',
                    data: alerts
                  }));
                }
              })
              .catch(err => console.error('Error sending alerts:', err));
          }
        } catch (error) {
          console.error('Error processing WebSocket message:', error);
        }
      });
      
      ws.on('close', () => {
        console.log('WebSocket client disconnected');
        connectedClients.delete(sessionId);
      });
    } else {
      // No session found, close connection
      console.log('No valid session found, closing WebSocket connection');
      ws.close(1008, 'Authentication required');
    }
  });
  
  // Function to broadcast alerts to all authenticated clients
  const broadcastAlert = (alert: any) => {
    const message = JSON.stringify({
      type: 'new_alert',
      data: alert
    });
    
    for (const [_, client] of connectedClients) {
      if (client.readyState === WebSocket.OPEN) {
        client.send(message);
      }
    }
  };
  // Apply security headers to all routes
  app.use(securityHeaders);
  
  // Apply rate limiting to authentication endpoints
  app.use(['/api/login', '/api/register'], rateLimiter(10, 60 * 1000)); // 10 requests per minute
  
  // Auth routes - sets up /api/register, /api/login, /api/logout, /api/user
  setupAuth(app);
  
  // Add tenant context middleware after authentication is set up
  app.use(loadTenantContext);
  
  // Middleware to create audit logs
  const createAuditLog = (action: ActivityType, entityType: string) => {
    return async (req: Request, res: Response, next: any) => {
      const originalJson = res.json;
      res.json = function(data: any) {
        if (res.statusCode >= 200 && res.statusCode < 300) {
          const entityId = data.id;
          try {
            storage.createAuditLog({
              userId: req.user?.id,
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
  app.get("/api/dashboard", isAuthenticated, hasPermissionMiddleware(Permission.VIEW_DASHBOARD), async (req, res) => {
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
  app.get("/api/warehouse-receipts", isAuthenticated, apiAccessControl(ApiResource.WAREHOUSE_RECEIPTS), async (req, res) => {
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
  
  app.get("/api/warehouse-receipts/:id", isAuthenticated, apiAccessControl(ApiResource.WAREHOUSE_RECEIPTS), async (req, res) => {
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
  
  app.post("/api/warehouse-receipts", isAuthenticated, apiAccessControl(ApiResource.WAREHOUSE_RECEIPTS), createAuditLog("CREATE", "warehouse_receipt"), async (req, res) => {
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
  
  app.patch("/api/warehouse-receipts/:id", isAuthenticated, apiAccessControl(ApiResource.WAREHOUSE_RECEIPTS), createAuditLog("UPDATE", "warehouse_receipt"), async (req, res) => {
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
  app.get("/api/commodity-prices", isAuthenticated, hasPermissionMiddleware(Permission.VIEW_PRICING), async (req, res) => {
    try {
      const prices = await storage.getLatestCommodityPrices();
      res.json(prices);
    } catch (error) {
      console.error("Commodity prices error:", error);
      res.status(500).json({ message: "Failed to fetch commodity prices" });
    }
  });
  
  app.post("/api/commodity-prices", isAuthenticated, hasPermissionMiddleware(Permission.UPDATE_PRICING), createAuditLog("CREATE", "commodity_price"), async (req, res) => {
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
  app.get("/api/credit-lines", isAuthenticated, apiAccessControl(ApiResource.CREDIT_LINES), async (req, res) => {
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
  
  app.post("/api/credit-lines", isAuthenticated, hasPermissionMiddleware(Permission.CREATE_CREDIT_LINES), createAuditLog("CREATE", "credit_line"), async (req, res) => {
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
  
  app.patch("/api/credit-lines/:id", isAuthenticated, hasPermissionMiddleware(Permission.MODIFY_CREDIT_LINES), createAuditLog("UPDATE", "credit_line"), async (req, res) => {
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
  app.get("/api/loans", isAuthenticated, apiAccessControl(ApiResource.LOANS), async (req, res) => {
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
  
  app.get("/api/loans/:id", isAuthenticated, hasPermissionMiddleware(Permission.VIEW_LOANS), async (req, res) => {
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
  
  app.post("/api/loans", isAuthenticated, hasPermissionMiddleware(Permission.CREATE_LOANS), createAuditLog("CREATE", "loan"), async (req, res) => {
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
  
  app.patch("/api/loans/:id", isAuthenticated, hasPermissionMiddleware(Permission.EDIT_LOANS), createAuditLog("UPDATE", "loan"), async (req, res) => {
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
  app.get("/api/loan-collaterals", isAuthenticated, hasPermissionMiddleware(Permission.VIEW_COLLATERALS), async (req, res) => {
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
  
  app.post("/api/loan-collaterals", isAuthenticated, hasPermissionMiddleware(Permission.CREATE_COLLATERALS), createAuditLog("CREATE", "loan_collateral"), async (req, res) => {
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
  
  app.patch("/api/loan-collaterals/:id", isAuthenticated, hasPermissionMiddleware(Permission.EDIT_COLLATERALS), createAuditLog("UPDATE", "loan_collateral"), async (req, res) => {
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
  app.get("/api/transactions", isAuthenticated, hasPermissionMiddleware(Permission.VIEW_TRANSACTIONS), async (req, res) => {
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
  
  app.post("/api/transactions", isAuthenticated, hasPermissionMiddleware(Permission.CREATE_TRANSACTIONS), createAuditLog("CREATE", "transaction"), async (req, res) => {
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
  
  // Role-based access middleware
  const hasRole = (roles: string | string[]) => {
    return (req: any, res: any, next: any) => {
      if (!req.isAuthenticated()) {
        return res.status(401).json({ message: "Unauthorized" });
      }
      
      const userRole = req.user.role;
      const allowedRoles = Array.isArray(roles) ? roles : [roles];
      
      if (allowedRoles.includes(userRole)) {
        return next();
      }
      
      return res.status(403).json({ message: "Access denied. Insufficient permissions." });
    };
  };

  // Co-Lending Partner Management Routes
  app.get("/api/lending-partners", isAuthenticated, hasPermissionMiddleware(Permission.VIEW_LENDING_PARTNERS), async (req, res) => {
    try {
      // Check role - only admin and loan officers can view
      if (!["admin", "loan_officer"].includes(req.user.role)) {
        return res.status(403).json({ message: "Access denied" });
      }
      
      const partners = await storage.getLendingPartners();
      res.json(partners);
    } catch (error) {
      console.error("Error fetching lending partners:", error);
      res.status(500).json({ message: "Failed to fetch lending partners" });
    }
  });

  app.get("/api/lending-partners/:id", isAuthenticated, hasPermissionMiddleware(Permission.VIEW_LENDING_PARTNERS), async (req, res) => {
    try {
      // Check role - only admin and loan officers can view
      if (!["admin", "loan_officer"].includes(req.user.role)) {
        return res.status(403).json({ message: "Access denied" });
      }
      
      const partner = await storage.getLendingPartner(parseInt(req.params.id));
      if (!partner) {
        return res.status(404).json({ message: "Lending partner not found" });
      }
      res.json(partner);
    } catch (error) {
      console.error("Error fetching lending partner:", error);
      res.status(500).json({ message: "Failed to fetch lending partner" });
    }
  });

  app.post("/api/lending-partners", isAuthenticated, hasPermissionMiddleware(Permission.CREATE_LENDING_PARTNERS), createAuditLog("CREATE", "lending_partner"), async (req, res) => {
    try {
      // Check role - only admin can create
      if (req.user.role !== "admin") {
        return res.status(403).json({ message: "Access denied" });
      }
      
      // Validate with insertLendingPartnerSchema
      const validatedData = insertLendingPartnerSchema.parse(req.body);
      
      // Create new lending partner
      const partner = await storage.createLendingPartner(validatedData);
      res.status(201).json(partner);
    } catch (error) {
      if (error instanceof ZodError) {
        return res.status(400).json({ message: fromZodError(error).message });
      }
      console.error("Error creating lending partner:", error);
      res.status(500).json({ message: "Failed to create lending partner" });
    }
  });

  app.patch("/api/lending-partners/:id", isAuthenticated, hasPermissionMiddleware(Permission.EDIT_LENDING_PARTNERS), createAuditLog("UPDATE", "lending_partner"), async (req, res) => {
    try {
      // Check role - only admin can update
      if (req.user.role !== "admin") {
        return res.status(403).json({ message: "Access denied" });
      }
      
      const partnerId = parseInt(req.params.id);
      const partner = await storage.getLendingPartner(partnerId);
      
      if (!partner) {
        return res.status(404).json({ message: "Lending partner not found" });
      }
      
      // Update partner
      const updatedPartner = await storage.updateLendingPartner(partnerId, req.body);
      res.json(updatedPartner);
    } catch (error) {
      console.error("Error updating lending partner:", error);
      res.status(500).json({ message: "Failed to update lending partner" });
    }
  });

  // Co-Lending Arrangement Routes
  app.get("/api/co-lending-arrangements", isAuthenticated, hasPermissionMiddleware(Permission.VIEW_COLENDING_ARRANGEMENTS), async (req, res) => {
    try {
      // Check role - only admin and loan officers can view
      if (!["admin", "loan_officer"].includes(req.user.role)) {
        return res.status(403).json({ message: "Access denied" });
      }
      
      const arrangements = await storage.getCoLendingArrangements();
      res.json(arrangements);
    } catch (error) {
      console.error("Error fetching co-lending arrangements:", error);
      res.status(500).json({ message: "Failed to fetch co-lending arrangements" });
    }
  });

  app.get("/api/co-lending-arrangements/:id", isAuthenticated, hasPermissionMiddleware(Permission.VIEW_COLENDING_ARRANGEMENTS), async (req, res) => {
    try {
      // Check role - only admin and loan officers can view
      if (!["admin", "loan_officer"].includes(req.user.role)) {
        return res.status(403).json({ message: "Access denied" });
      }
      
      const arrangement = await storage.getCoLendingArrangement(parseInt(req.params.id));
      if (!arrangement) {
        return res.status(404).json({ message: "Co-lending arrangement not found" });
      }
      res.json(arrangement);
    } catch (error) {
      console.error("Error fetching co-lending arrangement:", error);
      res.status(500).json({ message: "Failed to fetch co-lending arrangement" });
    }
  });

  app.post("/api/co-lending-arrangements", isAuthenticated, hasPermissionMiddleware(Permission.CREATE_COLENDING_ARRANGEMENTS), createAuditLog("CREATE", "co_lending_arrangement"), async (req, res) => {
    try {
      // Check role - only admin can create
      if (req.user.role !== "admin") {
        return res.status(403).json({ message: "Access denied" });
      }
      
      // Create new co-lending arrangement with current user as creator
      const arrangementData = {
        ...req.body,
        createdBy: req.user.id,
      };
      
      // Validate data with schema
      const validatedData = insertCoLendingArrangementSchema.parse(arrangementData);
      
      // Create arrangement
      const arrangement = await storage.createCoLendingArrangement(validatedData);
      res.status(201).json(arrangement);
    } catch (error) {
      if (error instanceof ZodError) {
        return res.status(400).json({ message: fromZodError(error).message });
      }
      console.error("Error creating co-lending arrangement:", error);
      res.status(500).json({ message: "Failed to create co-lending arrangement" });
    }
  });

  app.patch("/api/co-lending-arrangements/:id", isAuthenticated, hasPermissionMiddleware(Permission.EDIT_COLENDING_ARRANGEMENTS), createAuditLog("UPDATE", "co_lending_arrangement"), async (req, res) => {
    try {
      // Check role - only admin can update
      if (req.user.role !== "admin") {
        return res.status(403).json({ message: "Access denied" });
      }
      
      const arrangementId = parseInt(req.params.id);
      const arrangement = await storage.getCoLendingArrangement(arrangementId);
      
      if (!arrangement) {
        return res.status(404).json({ message: "Co-lending arrangement not found" });
      }
      
      // Add updated timestamp
      req.body.updatedAt = new Date();
      
      // Update arrangement
      const updatedArrangement = await storage.updateCoLendingArrangement(arrangementId, req.body);
      res.json(updatedArrangement);
    } catch (error) {
      console.error("Error updating co-lending arrangement:", error);
      res.status(500).json({ message: "Failed to update co-lending arrangement" });
    }
  });

  // Co-Lending Participation Routes
  app.get("/api/co-lending-participations", isAuthenticated, hasPermissionMiddleware(Permission.VIEW_COLENDING_PARTICIPATIONS), async (req, res) => {
    try {
      // Check role - only admin and loan officers can view
      if (!["admin", "loan_officer"].includes(req.user.role)) {
        return res.status(403).json({ message: "Access denied" });
      }
      
      const participations = await storage.getCoLendingParticipations();
      res.json(participations);
    } catch (error) {
      console.error("Error fetching co-lending participations:", error);
      res.status(500).json({ message: "Failed to fetch co-lending participations" });
    }
  });

  app.get("/api/co-lending-participations/:id", isAuthenticated, hasPermissionMiddleware(Permission.VIEW_COLENDING_PARTICIPATIONS), async (req, res) => {
    try {
      // Check role - only admin and loan officers can view
      if (!["admin", "loan_officer"].includes(req.user.role)) {
        return res.status(403).json({ message: "Access denied" });
      }
      
      const participation = await storage.getCoLendingParticipation(parseInt(req.params.id));
      if (!participation) {
        return res.status(404).json({ message: "Co-lending participation not found" });
      }
      res.json(participation);
    } catch (error) {
      console.error("Error fetching co-lending participation:", error);
      res.status(500).json({ message: "Failed to fetch co-lending participation" });
    }
  });

  app.get("/api/loans/:loanId/co-lending-participations", isAuthenticated, hasPermissionMiddleware(Permission.VIEW_COLENDING_PARTICIPATIONS), async (req, res) => {
    try {
      // Check role - only admin and loan officers can view
      if (!["admin", "loan_officer"].includes(req.user.role)) {
        return res.status(403).json({ message: "Access denied" });
      }
      
      const loanId = parseInt(req.params.loanId);
      const participations = await storage.getCoLendingParticipationsByLoanId(loanId);
      res.json(participations);
    } catch (error) {
      console.error("Error fetching loan co-lending participations:", error);
      res.status(500).json({ message: "Failed to fetch loan co-lending participations" });
    }
  });

  app.post("/api/co-lending-participations", isAuthenticated, hasPermissionMiddleware(Permission.CREATE_COLENDING_PARTICIPATIONS), createAuditLog("CREATE", "co_lending_participation"), async (req, res) => {
    try {
      // Check role - only admin and loan officers can create
      if (!["admin", "loan_officer"].includes(req.user.role)) {
        return res.status(403).json({ message: "Access denied" });
      }
      
      // Validate data with schema
      const participationData = insertCoLendingParticipationSchema.parse(req.body);
      
      // Get the loan to verify it exists and check its status
      const loan = await storage.getLoan(participationData.loanId);
      if (!loan) {
        return res.status(404).json({ message: "Loan not found" });
      }
      
      // Ensure loan is in a state where participation can be added (not closed or defaulted)
      if (loan.status === "closed" || loan.status === "defaulted") {
        return res.status(400).json({ message: "Cannot add co-lending participation to a closed or defaulted loan" });
      }
      
      // Get the arrangement to verify it exists and check its status
      const arrangement = await storage.getCoLendingArrangement(participationData.arrangementId);
      if (!arrangement) {
        return res.status(404).json({ message: "Co-lending arrangement not found" });
      }
      
      // Ensure arrangement is active
      if (arrangement.status !== "active") {
        return res.status(400).json({ message: "Cannot add participation with an inactive co-lending arrangement" });
      }
      
      // Create participation
      const participation = await storage.createCoLendingParticipation(participationData);
      res.status(201).json(participation);
    } catch (error) {
      if (error instanceof ZodError) {
        return res.status(400).json({ message: fromZodError(error).message });
      }
      console.error("Error creating co-lending participation:", error);
      res.status(500).json({ message: "Failed to create co-lending participation" });
    }
  });

  app.patch("/api/co-lending-participations/:id", isAuthenticated, hasPermissionMiddleware(Permission.EDIT_COLENDING_PARTICIPATIONS), createAuditLog("UPDATE", "co_lending_participation"), async (req, res) => {
    try {
      // Check role - only admin and loan officers can update
      if (!["admin", "loan_officer"].includes(req.user.role)) {
        return res.status(403).json({ message: "Access denied" });
      }
      
      const participationId = parseInt(req.params.id);
      const participation = await storage.getCoLendingParticipation(participationId);
      
      if (!participation) {
        return res.status(404).json({ message: "Co-lending participation not found" });
      }
      
      // Add updated timestamp
      req.body.updatedAt = new Date();
      
      // Update participation
      const updatedParticipation = await storage.updateCoLendingParticipation(participationId, req.body);
      res.json(updatedParticipation);
    } catch (error) {
      console.error("Error updating co-lending participation:", error);
      res.status(500).json({ message: "Failed to update co-lending participation" });
    }
  });

  // API endpoint for initiating partner API calls for disbursement
  app.post("/api/co-lending-participations/:id/disburse", isAuthenticated, hasPermissionMiddleware(Permission.DISBURSE_COLENDING_PARTICIPATIONS), async (req, res) => {
    try {
      // Check role - only admin can disburse
      if (req.user.role !== "admin") {
        return res.status(403).json({ message: "Access denied" });
      }
      
      const participationId = parseInt(req.params.id);
      const participation = await storage.getCoLendingParticipation(participationId);
      
      if (!participation) {
        return res.status(404).json({ message: "Co-lending participation not found" });
      }
      
      const arrangement = await storage.getCoLendingArrangement(participation.arrangementId);
      if (!arrangement) {
        return res.status(404).json({ message: "Co-lending arrangement not found" });
      }
      
      const lendingPartner = await storage.getLendingPartner(arrangement.partnerId);
      if (!lendingPartner) {
        return res.status(404).json({ message: "Lending partner not found" });
      }
      
      // In a real application, this would call the partner's API to initiate disbursement
      // For simulation purposes, we'll just update the status
      const updatedParticipation = await storage.updateCoLendingParticipation(participationId, {
        disbursementStatus: "complete",
        partnerDisbursementId: `PD-${Date.now()}`,
        partnerDisbursementDate: new Date(),
      });
      
      // Log action
      await storage.createAuditLog({
        userId: req.user.id,
        action: "disburse",
        entityType: "co_lending_participation",
        entityId: participationId,
        details: { 
          participation: updatedParticipation,
          partnerId: lendingPartner.id,
          partnerName: lendingPartner.name
        },
        ipAddress: req.ip,
      });
      
      res.json(updatedParticipation);
    } catch (error) {
      console.error("Error processing co-lending disbursement:", error);
      res.status(500).json({ message: "Failed to process co-lending disbursement" });
    }
  });

  // Audit Logs
  app.get("/api/audit-logs", isAuthenticated, hasPermissionMiddleware(Permission.VIEW_AUDIT_LOGS), async (req, res) => {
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
  app.get("/api/alerts", isAuthenticated, hasPermissionMiddleware(Permission.VIEW_ALERTS), async (req, res) => {
    try {
      const alerts = await storage.getActiveAlerts();
      res.json(alerts);
    } catch (error) {
      console.error("Alerts error:", error);
      res.status(500).json({ message: "Failed to fetch alerts" });
    }
  });
  
  app.patch("/api/alerts/:id", isAuthenticated, hasPermissionMiddleware(Permission.EDIT_ALERTS), async (req, res) => {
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

  // Advanced Analytics API Endpoints
  app.get("/api/analytics/commodities", isAuthenticated, async (req, res) => {
    try {
      const commodities = getAllCommoditiesData();
      res.json(commodities);
    } catch (error) {
      console.error("Commodities data error:", error);
      res.status(500).json({ message: "Failed to fetch commodities data" });
    }
  });

  app.get("/api/analytics/commodities/:id", isAuthenticated, async (req, res) => {
    try {
      const id = req.params.id;
      const commodityData = getCommodityData(id);
      
      if (!commodityData) {
        return res.status(404).json({ message: "Commodity not found" });
      }
      
      res.json(commodityData);
    } catch (error) {
      console.error("Commodity data error:", error);
      res.status(500).json({ message: "Failed to fetch commodity data" });
    }
  });

  app.post("/api/analytics/commodities/:id/refresh-prediction", isAuthenticated, createAuditLog("UPDATE", "price_prediction"), async (req, res) => {
    try {
      const id = req.params.id;
      const updatedData = refreshPricePrediction(id);
      
      if (!updatedData) {
        return res.status(404).json({ message: "Commodity not found" });
      }
      
      res.json(updatedData);
    } catch (error) {
      console.error("Refresh prediction error:", error);
      res.status(500).json({ message: "Failed to refresh price prediction" });
    }
  });

  app.post("/api/analytics/portfolio-risk", isAuthenticated, async (req, res) => {
    try {
      const { commodities, quantities } = req.body;
      
      if (!Array.isArray(commodities) || !Array.isArray(quantities) || commodities.length !== quantities.length) {
        return res.status(400).json({ message: "Invalid request body format" });
      }
      
      const riskMetrics = calculatePortfolioRisk(commodities, quantities);
      res.json(riskMetrics);
    } catch (error) {
      console.error("Portfolio risk calculation error:", error);
      res.status(500).json({ message: "Failed to calculate portfolio risk" });
    }
  });

  return httpServer;
}
