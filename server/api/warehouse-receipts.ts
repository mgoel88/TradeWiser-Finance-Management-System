/**
 * Warehouse Receipts API Module
 * Standardized endpoints for warehouse receipt operations
 */

import { Express, Request, Response } from 'express';
import { z } from 'zod';
import { storage } from '../storage';
import { isAuthenticated, hasPermissionMiddleware } from '../middleware/auth';
import { Permission, ActivityType } from '@shared/identity';
import { validateRequest, auditLog, successResponse, errorResponse } from '../api/utils';
import { insertWarehouseReceiptSchema } from '@shared/schema';

// Extended validation schema for warehouse receipts with additional checks
const createWarehouseReceiptSchema = insertWarehouseReceiptSchema.extend({
  imageUrls: z.array(z.string().url()).optional(),
  qrCodeValue: z.string().optional(),
  geoLocation: z.object({
    latitude: z.number(),
    longitude: z.number()
  }).optional()
});

export function registerWarehouseReceiptRoutes(app: Express) {
  // Get all warehouse receipts with pagination and filtering
  app.get('/api/v1/warehouse-receipts',
    isAuthenticated,
    hasPermissionMiddleware(Permission.VIEW_WAREHOUSE_RECEIPTS),
    async (req, res) => {
      try {
        const page = parseInt(req.query.page as string) || 1;
        const pageSize = parseInt(req.query.pageSize as string) || 20;
        const borrowerId = req.query.borrowerId ? parseInt(req.query.borrowerId as string) : undefined;
        const commodityType = req.query.commodityType as string;
        const status = req.query.status as string;
        
        // Base query
        let receipts: any[] = [];
        let totalCount = 0;
        
        // Apply filters based on user role and query parameters
        if (req.user?.role === 'borrower') {
          // Borrowers can only see their own receipts
          const borrower = await storage.getBorrowerByUserId(req.user.id);
          if (borrower) {
            receipts = await storage.getWarehouseReceiptsByBorrowerId(borrower.id);
            totalCount = receipts.length;
          }
        } else if (borrowerId) {
          // Filter by borrower ID if specified
          receipts = await storage.getWarehouseReceiptsByBorrowerId(borrowerId);
          totalCount = receipts.length;
        } else {
          // Get all receipts for staff (with pagination)
          // This would be implemented in a real scenario
          receipts = [];
          totalCount = 0;
        }
        
        // Simple pagination (in a real implementation, this would be done at the database level)
        const paginatedReceipts = receipts.slice((page - 1) * pageSize, page * pageSize);
        
        res.json(successResponse(
          paginatedReceipts,
          {
            page,
            pageSize,
            totalCount,
            totalPages: Math.ceil(totalCount / pageSize)
          }
        ));
      } catch (error) {
        console.error('Error fetching warehouse receipts:', error);
        res.status(500).json(errorResponse(
          'INTERNAL_SERVER_ERROR',
          'Failed to fetch warehouse receipts'
        ));
      }
    }
  );
  
  // Get a single warehouse receipt by ID
  app.get('/api/v1/warehouse-receipts/:id',
    isAuthenticated,
    hasPermissionMiddleware(Permission.VIEW_WAREHOUSE_RECEIPTS),
    async (req, res) => {
      try {
        const id = parseInt(req.params.id);
        const receipt = await storage.getWarehouseReceipt(id);
        
        if (!receipt) {
          return res.status(404).json(errorResponse(
            'NOT_FOUND',
            'Warehouse receipt not found'
          ));
        }
        
        // Check if user has permission to view this receipt
        if (req.user?.role === 'borrower') {
          const borrower = await storage.getBorrowerByUserId(req.user.id);
          if (!borrower || receipt.borrowerId !== borrower.id) {
            return res.status(403).json(errorResponse(
              'FORBIDDEN',
              'You do not have permission to view this receipt'
            ));
          }
        }
        
        res.json(successResponse(receipt));
      } catch (error) {
        console.error('Error fetching warehouse receipt:', error);
        res.status(500).json(errorResponse(
          'INTERNAL_SERVER_ERROR',
          'Failed to fetch warehouse receipt'
        ));
      }
    }
  );
  
  // Create a new warehouse receipt
  app.post('/api/v1/warehouse-receipts',
    isAuthenticated,
    hasPermissionMiddleware(Permission.CREATE_WAREHOUSE_RECEIPTS),
    validateRequest(createWarehouseReceiptSchema),
    auditLog(ActivityType.CREATE, 'warehouse_receipt'),
    async (req, res) => {
      try {
        // Check if receipt number already exists
        const existingReceipt = await storage.getWarehouseReceiptByNumber(req.body.receiptNumber);
        if (existingReceipt) {
          return res.status(409).json(errorResponse(
            'CONFLICT',
            'Warehouse receipt number already exists'
          ));
        }
        
        // Extract the base receipt data
        const { imageUrls, qrCodeValue, geoLocation, ...receiptData } = req.body;
        
        // Create the warehouse receipt
        const newReceipt = await storage.createWarehouseReceipt(receiptData);
        
        // In a real implementation, we would also handle the additional fields
        // like saving images, QR code data, and geolocation
        
        res.status(201).json(successResponse(newReceipt));
      } catch (error) {
        console.error('Error creating warehouse receipt:', error);
        res.status(500).json(errorResponse(
          'INTERNAL_SERVER_ERROR',
          'Failed to create warehouse receipt'
        ));
      }
    }
  );
  
  // Update an existing warehouse receipt
  app.patch('/api/v1/warehouse-receipts/:id',
    isAuthenticated,
    hasPermissionMiddleware(Permission.EDIT_WAREHOUSE_RECEIPTS),
    auditLog(ActivityType.UPDATE, 'warehouse_receipt'),
    async (req, res) => {
      try {
        const id = parseInt(req.params.id);
        
        // Check if receipt exists
        const existingReceipt = await storage.getWarehouseReceipt(id);
        if (!existingReceipt) {
          return res.status(404).json(errorResponse(
            'NOT_FOUND',
            'Warehouse receipt not found'
          ));
        }
        
        // Check if user has permission to update this receipt
        if (req.user?.role === 'borrower') {
          const borrower = await storage.getBorrowerByUserId(req.user.id);
          if (!borrower || existingReceipt.borrowerId !== borrower.id) {
            return res.status(403).json(errorResponse(
              'FORBIDDEN',
              'You do not have permission to update this receipt'
            ));
          }
        }
        
        // Update the receipt
        const updatedReceipt = await storage.updateWarehouseReceipt(id, req.body);
        
        res.json(successResponse(updatedReceipt));
      } catch (error) {
        console.error('Error updating warehouse receipt:', error);
        res.status(500).json(errorResponse(
          'INTERNAL_SERVER_ERROR',
          'Failed to update warehouse receipt'
        ));
      }
    }
  );
  
  // Verify a warehouse receipt (blockchain or QR code verification)
  app.post('/api/v1/warehouse-receipts/:id/verify',
    isAuthenticated,
    hasPermissionMiddleware(Permission.VERIFY_WAREHOUSE_RECEIPTS),
    auditLog(ActivityType.VERIFY, 'warehouse_receipt'),
    async (req, res) => {
      try {
        const id = parseInt(req.params.id);
        
        // Check if receipt exists
        const existingReceipt = await storage.getWarehouseReceipt(id);
        if (!existingReceipt) {
          return res.status(404).json(errorResponse(
            'NOT_FOUND',
            'Warehouse receipt not found'
          ));
        }
        
        // Verify the receipt - this would be implemented based on
        // verification mechanism (blockchain, digital signature, etc.)
        
        // For now, just mark it as verified
        const updatedReceipt = await storage.updateWarehouseReceipt(id, {
          verificationStatus: 'verified',
          verifiedAt: new Date(),
          verifiedBy: req.user?.id
        });
        
        res.json(successResponse({
          verified: true,
          receipt: updatedReceipt
        }));
      } catch (error) {
        console.error('Error verifying warehouse receipt:', error);
        res.status(500).json(errorResponse(
          'INTERNAL_SERVER_ERROR',
          'Failed to verify warehouse receipt'
        ));
      }
    }
  );
  
  // Generate QR code for a warehouse receipt
  app.get('/api/v1/warehouse-receipts/:id/qr-code',
    isAuthenticated,
    hasPermissionMiddleware(Permission.VIEW_WAREHOUSE_RECEIPTS),
    async (req, res) => {
      try {
        const id = parseInt(req.params.id);
        
        // Check if receipt exists
        const receipt = await storage.getWarehouseReceipt(id);
        if (!receipt) {
          return res.status(404).json(errorResponse(
            'NOT_FOUND',
            'Warehouse receipt not found'
          ));
        }
        
        // In a real implementation, we would generate a QR code here
        // For now, just return a dummy URL
        
        res.json(successResponse({
          qrCodeUrl: `https://api.example.com/qr-codes/warehouse-receipt-${id}`,
          receiptNumber: receipt.receiptNumber
        }));
      } catch (error) {
        console.error('Error generating QR code:', error);
        res.status(500).json(errorResponse(
          'INTERNAL_SERVER_ERROR',
          'Failed to generate QR code'
        ));
      }
    }
  );
}