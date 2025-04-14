import { Router } from "express";
import { storage } from "../storage";
import { isAuthenticated } from "../middleware/permissions";
import { insertTenantSchema } from "@shared/schema";
import { z } from "zod";
import { ActivityType } from "@shared/identity";
import { createAuditLog } from "../services/audit-service";

const router = Router();

// Get all tenants (admin only)
router.get("/", isAuthenticated(["admin"]), async (req, res) => {
  try {
    const tenants = await storage.getAllTenants();
    res.json(tenants);
  } catch (error) {
    console.error("Error fetching tenants:", error);
    res.status(500).json({ message: "Failed to fetch tenants" });
  }
});

// Get tenant by ID
router.get("/:id", isAuthenticated(["admin"]), async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const tenant = await storage.getTenant(id);
    if (!tenant) {
      return res.status(404).json({ message: "Tenant not found" });
    }
    res.json(tenant);
  } catch (error) {
    console.error("Error fetching tenant:", error);
    res.status(500).json({ message: "Failed to fetch tenant" });
  }
});

// Create new tenant (admin only)
router.post("/", isAuthenticated(["admin"]), async (req, res) => {
  try {
    // Validate request body
    const validatedData = insertTenantSchema.parse(req.body);
    
    // Check if tenant with same code already exists
    const existingTenant = await storage.getTenantByCode(validatedData.code);
    if (existingTenant) {
      return res.status(400).json({ message: "Tenant with this code already exists" });
    }
    
    // Create tenant
    const tenant = await storage.createTenant({
      ...validatedData,
      active: true,
      createdAt: new Date(),
    });
    
    // Create audit log
    await createAuditLog({
      userId: req.user.id,
      action: ActivityType.TENANT_CREATE,
      entityType: "tenant",
      entityId: tenant.id,
      details: {
        name: tenant.name,
        code: tenant.code,
      },
      ipAddress: req.ip,
    });
    
    res.status(201).json(tenant);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ message: "Invalid tenant data", errors: error.errors });
    }
    console.error("Error creating tenant:", error);
    res.status(500).json({ message: "Failed to create tenant" });
  }
});

// Update tenant (admin only)
router.patch("/:id", isAuthenticated(["admin"]), async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    
    // Check if tenant exists
    const tenant = await storage.getTenant(id);
    if (!tenant) {
      return res.status(404).json({ message: "Tenant not found" });
    }
    
    // Update tenant
    const updatedTenant = await storage.updateTenant(id, req.body);
    
    // Create audit log
    await createAuditLog({
      userId: req.user.id,
      action: ActivityType.TENANT_UPDATE,
      entityType: "tenant",
      entityId: id,
      details: {
        updates: req.body,
      },
      ipAddress: req.ip,
    });
    
    res.json(updatedTenant);
  } catch (error) {
    console.error("Error updating tenant:", error);
    res.status(500).json({ message: "Failed to update tenant" });
  }
});

// Get users by tenant ID
router.get("/:id/users", isAuthenticated(["admin"]), async (req, res) => {
  try {
    const tenantId = parseInt(req.params.id);
    
    // Check if tenant exists
    const tenant = await storage.getTenant(tenantId);
    if (!tenant) {
      return res.status(404).json({ message: "Tenant not found" });
    }
    
    // Get users
    const users = await storage.getUsersByTenant(tenantId);
    
    // Remove sensitive data
    const sanitizedUsers = users.map(user => {
      const { password, passwordHistory, twoFactorSecret, customPermissions, ...rest } = user;
      return rest;
    });
    
    res.json(sanitizedUsers);
  } catch (error) {
    console.error("Error fetching tenant users:", error);
    res.status(500).json({ message: "Failed to fetch tenant users" });
  }
});

// Get current tenant
router.get("/current", isAuthenticated(), async (req, res) => {
  try {
    // If user has no tenant, return null
    if (!req.user.tenantId) {
      return res.json(null);
    }
    
    // Get tenant
    const tenant = await storage.getTenant(req.user.tenantId);
    if (!tenant) {
      return res.status(404).json({ message: "Tenant not found" });
    }
    
    res.json(tenant);
  } catch (error) {
    console.error("Error fetching current tenant:", error);
    res.status(500).json({ message: "Failed to fetch current tenant" });
  }
});

export default router;