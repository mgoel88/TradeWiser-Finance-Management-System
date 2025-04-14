import { Express, Request, Response } from "express";
import { isAuthenticated, hasPermissionMiddleware } from "../middleware/auth";
import { successResponse, errorResponse, validateRequest } from "./utils";
import { webhookService } from "../services/webhook-service";
import { Permission } from "@shared/identity";
import { ActivityType } from "@shared/identity";
import { webhookEndpointSchema, WebhookEventType } from "@shared/webhook-types";
import { z } from "zod";
import { v4 as uuid } from "uuid";
import { auditLog } from "./utils";

/**
 * Webhook API Routes
 * Endpoints for managing webhook integrations
 */
export function registerWebhookRoutes(app: Express) {
  // Get all webhook endpoints
  app.get('/api/v1/webhooks',
    isAuthenticated,
    hasPermissionMiddleware(Permission.CONFIG_INTEGRATIONS),
    async (req, res) => {
      try {
        const endpoints = await webhookService.getWebhookEndpoints();
        res.json(successResponse(endpoints));
      } catch (error) {
        console.error('Error fetching webhook endpoints:', error);
        res.status(500).json(errorResponse(
          'INTERNAL_SERVER_ERROR',
          'Failed to fetch webhook endpoints'
        ));
      }
    }
  );

  // Get webhook endpoint by ID
  app.get('/api/v1/webhooks/:id',
    isAuthenticated,
    hasPermissionMiddleware(Permission.CONFIG_INTEGRATIONS),
    async (req, res) => {
      try {
        const id = parseInt(req.params.id);
        const endpoint = await webhookService.getWebhookEndpoint(id);
        
        if (!endpoint) {
          return res.status(404).json(errorResponse(
            'NOT_FOUND',
            'Webhook endpoint not found'
          ));
        }
        
        res.json(successResponse(endpoint));
      } catch (error) {
        console.error('Error fetching webhook endpoint:', error);
        res.status(500).json(errorResponse(
          'INTERNAL_SERVER_ERROR',
          'Failed to fetch webhook endpoint'
        ));
      }
    }
  );

  // Create webhook endpoint
  app.post('/api/v1/webhooks',
    isAuthenticated,
    hasPermissionMiddleware(Permission.CONFIG_INTEGRATIONS),
    auditLog(ActivityType.CREATE, 'webhook_endpoint'),
    validateRequest(webhookEndpointSchema.omit({ id: true })),
    async (req, res) => {
      try {
        // Add creator ID
        const endpointData = {
          ...req.body,
          createdById: req.user?.id
        };
        
        const endpoint = await webhookService.createWebhookEndpoint(endpointData);
        res.status(201).json(successResponse(endpoint));
      } catch (error) {
        console.error('Error creating webhook endpoint:', error);
        res.status(500).json(errorResponse(
          'INTERNAL_SERVER_ERROR',
          'Failed to create webhook endpoint'
        ));
      }
    }
  );

  // Update webhook endpoint
  app.patch('/api/v1/webhooks/:id',
    isAuthenticated,
    hasPermissionMiddleware(Permission.CONFIG_INTEGRATIONS),
    auditLog(ActivityType.UPDATE, 'webhook_endpoint'),
    async (req, res) => {
      try {
        const id = parseInt(req.params.id);
        const endpoint = await webhookService.getWebhookEndpoint(id);
        
        if (!endpoint) {
          return res.status(404).json(errorResponse(
            'NOT_FOUND',
            'Webhook endpoint not found'
          ));
        }
        
        const updatedEndpoint = await webhookService.updateWebhookEndpoint(id, {
          ...req.body,
          updatedAt: new Date()
        });
        
        res.json(successResponse(updatedEndpoint));
      } catch (error) {
        console.error('Error updating webhook endpoint:', error);
        res.status(500).json(errorResponse(
          'INTERNAL_SERVER_ERROR',
          'Failed to update webhook endpoint'
        ));
      }
    }
  );

  // Delete webhook endpoint
  app.delete('/api/v1/webhooks/:id',
    isAuthenticated,
    hasPermissionMiddleware(Permission.CONFIG_INTEGRATIONS),
    auditLog(ActivityType.DELETE, 'webhook_endpoint'),
    async (req, res) => {
      try {
        const id = parseInt(req.params.id);
        const endpoint = await webhookService.getWebhookEndpoint(id);
        
        if (!endpoint) {
          return res.status(404).json(errorResponse(
            'NOT_FOUND',
            'Webhook endpoint not found'
          ));
        }
        
        await webhookService.deleteWebhookEndpoint(id);
        res.json(successResponse({ deleted: true }));
      } catch (error) {
        console.error('Error deleting webhook endpoint:', error);
        res.status(500).json(errorResponse(
          'INTERNAL_SERVER_ERROR',
          'Failed to delete webhook endpoint'
        ));
      }
    }
  );

  // Get webhook events
  app.get('/api/v1/webhook-events',
    isAuthenticated,
    hasPermissionMiddleware(Permission.CONFIG_INTEGRATIONS),
    async (req, res) => {
      try {
        const filters: {
          eventTypes?: WebhookEventType[];
          entityType?: string;
          entityId?: number;
        } = {};
        
        // Parse optional query parameters
        if (req.query.types) {
          filters.eventTypes = (req.query.types as string).split(',') as WebhookEventType[];
        }
        
        if (req.query.entityType) {
          filters.entityType = req.query.entityType as string;
        }
        
        if (req.query.entityId) {
          filters.entityId = parseInt(req.query.entityId as string);
        }
        
        const events = await webhookService.getWebhookEvents(filters);
        res.json(successResponse(events));
      } catch (error) {
        console.error('Error fetching webhook events:', error);
        res.status(500).json(errorResponse(
          'INTERNAL_SERVER_ERROR',
          'Failed to fetch webhook events'
        ));
      }
    }
  );

  // Get webhook deliveries for an event
  app.get('/api/v1/webhook-events/:id/deliveries',
    isAuthenticated,
    hasPermissionMiddleware(Permission.CONFIG_INTEGRATIONS),
    async (req, res) => {
      try {
        const eventId = req.params.id;
        const deliveries = await webhookService.getWebhookDeliveries(eventId);
        res.json(successResponse(deliveries));
      } catch (error) {
        console.error('Error fetching webhook deliveries:', error);
        res.status(500).json(errorResponse(
          'INTERNAL_SERVER_ERROR',
          'Failed to fetch webhook deliveries'
        ));
      }
    }
  );

  // Create test webhook event
  // This is for testing and would be removed in production
  app.post('/api/v1/webhooks/test',
    isAuthenticated,
    hasPermissionMiddleware(Permission.CONFIG_INTEGRATIONS),
    async (req, res) => {
      try {
        // Validate request
        const schema = z.object({
          eventType: z.nativeEnum(WebhookEventType),
          entityType: z.string(),
          entityId: z.number(),
          data: z.any()
        });
        
        const validatedData = schema.parse(req.body);
        
        // Create test event
        const result = await webhookService.createEvent(
          validatedData.eventType,
          validatedData.data || { test: true, timestamp: new Date().toISOString() },
          validatedData.entityType,
          validatedData.entityId
        );
        
        res.status(201).json(successResponse({
          message: 'Test webhook event created',
          ...result
        }));
      } catch (error) {
        console.error('Error creating test webhook event:', error);
        res.status(500).json(errorResponse(
          'INTERNAL_SERVER_ERROR',
          'Failed to create test webhook event'
        ));
      }
    }
  );
}