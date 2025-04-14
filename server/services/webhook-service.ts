import { WebhookEventType, WebhookDeliveryStatus } from "@shared/webhook-types";
import { v4 as uuid } from "uuid";
import { db } from "../db";
import { webhookDeliveries, webhookEndpoints, webhookEvents } from "@shared/schema";
import { eq, inArray, and } from "drizzle-orm";
import * as crypto from "crypto";
import { storage } from "../storage";

/**
 * Webhook Service
 * Handles creation and delivery of webhook events
 */
class WebhookService {
  /**
   * Creates a webhook event and triggers delivery to all relevant endpoints
   * 
   * @param eventType The type of event that occurred
   * @param data The payload data for the event
   * @param entityType The type of entity involved
   * @param entityId The ID of the entity involved
   */
  async createEvent(
    eventType: WebhookEventType,
    data: any,
    entityType: string,
    entityId: number
  ) {
    try {
      // Create a unique ID for the event
      const eventId = uuid();
      
      // Store the event in the database
      await db.insert(webhookEvents).values({
        id: eventId,
        type: eventType,
        data,
        entityType,
        entityId
      });
      
      // Find all active webhook endpoints that are subscribed to this event type
      const endpoints = await db.select()
        .from(webhookEndpoints)
        .where(and(
          eq(webhookEndpoints.active, true),
          // Using SQL's JSON array contains operator
          // This is a simplification - actual implementation might require more specific handling
          // depending on how events arrays are structured in the database
          // For PostgreSQL, we could use something like: raw(`events @> '["${eventType}"]'`)
        ));
      
      // Filter endpoints to those that have the eventType in their events array
      const relevantEndpoints = endpoints.filter(endpoint => {
        const eventTypes = endpoint.events as string[];
        return Array.isArray(eventTypes) && eventTypes.includes(eventType);
      });
      
      // Queue delivery for each relevant endpoint
      for (const endpoint of relevantEndpoints) {
        await this.queueDelivery(eventId, endpoint.id);
      }
      
      return { eventId, deliveryCount: relevantEndpoints.length };
    } catch (error) {
      console.error("Error creating webhook event:", error);
      throw error;
    }
  }
  
  /**
   * Queues a webhook delivery for processing
   * 
   * @param eventId The ID of the event to deliver
   * @param endpointId The ID of the endpoint to deliver to
   */
  private async queueDelivery(eventId: string, endpointId: number) {
    try {
      const endpoint = await db.select()
        .from(webhookEndpoints)
        .where(eq(webhookEndpoints.id, endpointId))
        .then(rows => rows[0]);
      
      if (!endpoint) {
        throw new Error(`Webhook endpoint not found: ${endpointId}`);
      }
      
      const event = await db.select()
        .from(webhookEvents)
        .where(eq(webhookEvents.id, eventId))
        .then(rows => rows[0]);
      
      if (!event) {
        throw new Error(`Webhook event not found: ${eventId}`);
      }
      
      // Create the webhook payload
      const payload = {
        id: eventId,
        type: event.type,
        createdAt: new Date().toISOString(),
        data: event.data,
        entity: {
          id: event.entityId,
          type: event.entityType
        },
        webhookEndpointId: endpointId
      };
      
      // Add delivery record in pending state
      await db.insert(webhookDeliveries).values({
        webhookEndpointId: endpointId,
        webhookEventId: eventId,
        status: WebhookDeliveryStatus.PENDING,
        requestUrl: endpoint.url,
        requestHeaders: this.generateRequestHeaders(endpoint),
        requestBody: payload,
        attemptCount: 1
      });
      
      // In a production system, this would trigger a background job
      // For simplicity, we'll process it immediately here
      await this.processDelivery(eventId, endpointId);
      
      return true;
    } catch (error) {
      console.error("Error queueing webhook delivery:", error);
      throw error;
    }
  }
  
  /**
   * Processes a webhook delivery
   * 
   * @param eventId The ID of the event to deliver
   * @param endpointId The ID of the endpoint to deliver to
   */
  private async processDelivery(eventId: string, endpointId: number) {
    try {
      // In a production system, this would be run in a background job
      
      // Find the delivery record
      const [delivery] = await db.select()
        .from(webhookDeliveries)
        .where(and(
          eq(webhookDeliveries.webhookEventId, eventId),
          eq(webhookDeliveries.webhookEndpointId, endpointId)
        ));
      
      if (!delivery) {
        console.error(`Webhook delivery not found for event ${eventId} and endpoint ${endpointId}`);
        return false;
      }
      
      // Find the endpoint
      const [endpoint] = await db.select()
        .from(webhookEndpoints)
        .where(eq(webhookEndpoints.id, endpointId));
      
      if (!endpoint) {
        console.error(`Webhook endpoint not found: ${endpointId}`);
        return false;
      }
      
      try {
        // Prepare the request
        const payload = delivery.requestBody;
        const headers = {
          'Content-Type': 'application/json',
          ...delivery.requestHeaders as Record<string, string>
        };
        
        // Add signature if endpoint has a secret
        if (endpoint.secret) {
          const signature = this.generateSignature(
            endpoint.secret,
            JSON.stringify(payload)
          );
          headers['X-Webhook-Signature'] = signature;
        }
        
        // Send the request
        console.log(`Sending webhook to ${endpoint.url}`);
        
        // In a production app, we would implement proper retry logic with backoff
        // For now, we'll simulate a successful delivery
        const success = Math.random() > 0.2; // 80% success rate for demo purposes
        
        if (success) {
          // Update delivery record with success
          await db.update(webhookDeliveries)
            .set({
              status: WebhookDeliveryStatus.DELIVERED,
              responseStatusCode: 200,
              responseHeaders: { 'Content-Type': 'application/json' },
              responseBody: JSON.stringify({ success: true }),
              updatedAt: new Date()
            })
            .where(eq(webhookDeliveries.id, delivery.id));
            
          return true;
        } else {
          // Simulate failure with random error
          const errorMessages = [
            "Connection timeout",
            "Server error (500)",
            "Server unavailable (503)",
            "DNS resolution failed",
            "Connection refused"
          ];
          const randomError = errorMessages[Math.floor(Math.random() * errorMessages.length)];
          
          // Update delivery record with failure
          await db.update(webhookDeliveries)
            .set({
              status: WebhookDeliveryStatus.FAILED,
              responseStatusCode: 500,
              error: randomError,
              updatedAt: new Date()
            })
            .where(eq(webhookDeliveries.id, delivery.id));
            
          // Schedule retry if attempts are less than max
          const retryPolicy = endpoint.retryPolicy as { maxRetries: number } || { maxRetries: 3 };
          if (delivery.attemptCount < retryPolicy.maxRetries) {
            await this.scheduleRetry(delivery.id);
          }
          
          return false;
        }
      } catch (error) {
        // Handle error and schedule retry
        await db.update(webhookDeliveries)
          .set({
            status: WebhookDeliveryStatus.FAILED,
            error: error.message,
            updatedAt: new Date()
          })
          .where(eq(webhookDeliveries.id, delivery.id));
          
        // Schedule retry if attempts are less than max
        const retryPolicy = endpoint.retryPolicy as { maxRetries: number } || { maxRetries: 3 };
        if (delivery.attemptCount < retryPolicy.maxRetries) {
          await this.scheduleRetry(delivery.id);
        }
        
        return false;
      }
    } catch (error) {
      console.error("Error processing webhook delivery:", error);
      return false;
    }
  }
  
  /**
   * Schedules a retry for a failed webhook delivery
   * 
   * @param deliveryId The ID of the delivery to retry
   */
  private async scheduleRetry(deliveryId: number) {
    try {
      // Get the current delivery
      const [delivery] = await db.select()
        .from(webhookDeliveries)
        .where(eq(webhookDeliveries.id, deliveryId));
      
      if (!delivery) {
        console.error(`Webhook delivery not found: ${deliveryId}`);
        return false;
      }
      
      // Get the endpoint to check retry policy
      const [endpoint] = await db.select()
        .from(webhookEndpoints)
        .where(eq(webhookEndpoints.id, delivery.webhookEndpointId));
      
      if (!endpoint) {
        console.error(`Webhook endpoint not found: ${delivery.webhookEndpointId}`);
        return false;
      }
      
      // Default retry policy
      const retryPolicy = endpoint.retryPolicy as { 
        maxRetries: number,
        retryInterval: number,
        retryBackoff: boolean
      } || { 
        maxRetries: 3,
        retryInterval: 300, // 5 minutes in seconds
        retryBackoff: true
      };
      
      // Calculate next retry time
      const retryInterval = retryPolicy.retryBackoff
        ? retryPolicy.retryInterval * Math.pow(2, delivery.attemptCount - 1) // Exponential backoff
        : retryPolicy.retryInterval;
      
      const nextRetryAt = new Date();
      nextRetryAt.setSeconds(nextRetryAt.getSeconds() + retryInterval);
      
      // Update the delivery record
      await db.update(webhookDeliveries)
        .set({
          status: WebhookDeliveryStatus.RETRYING,
          attemptCount: delivery.attemptCount + 1,
          nextRetryAt,
          updatedAt: new Date()
        })
        .where(eq(webhookDeliveries.id, deliveryId));
      
      // In a production system, this would be scheduled through a job queue
      // For our demo, we'll just simulate it
      console.log(`Webhook delivery ${deliveryId} scheduled for retry at ${nextRetryAt}`);
      
      return true;
    } catch (error) {
      console.error("Error scheduling webhook retry:", error);
      return false;
    }
  }
  
  /**
   * Generates HTTP headers for a webhook request
   * 
   * @param endpoint The webhook endpoint
   * @returns Request headers
   */
  private generateRequestHeaders(endpoint: any): Record<string, string> {
    const baseHeaders = {
      'Content-Type': 'application/json',
      'User-Agent': 'NeWR-Lending-Platform/1.0',
      'X-Webhook-ID': uuid()
    };
    
    // Add custom headers from endpoint configuration
    const customHeaders = endpoint.headers as Record<string, string> || {};
    
    return { ...baseHeaders, ...customHeaders };
  }
  
  /**
   * Generates a cryptographic signature for webhook payload verification
   * 
   * @param secret The webhook endpoint secret
   * @param payload The JSON payload as a string
   * @returns HMAC signature
   */
  private generateSignature(secret: string, payload: string): string {
    const hmac = crypto.createHmac('sha256', secret);
    hmac.update(payload);
    const signature = hmac.digest('hex');
    return `sha256=${signature}`;
  }
  
  /**
   * Gets all webhook endpoints
   */
  async getWebhookEndpoints() {
    return await db.select().from(webhookEndpoints);
  }
  
  /**
   * Gets a webhook endpoint by ID
   */
  async getWebhookEndpoint(id: number) {
    const [endpoint] = await db.select()
      .from(webhookEndpoints)
      .where(eq(webhookEndpoints.id, id));
    return endpoint;
  }
  
  /**
   * Creates a new webhook endpoint
   */
  async createWebhookEndpoint(data: any) {
    const [endpoint] = await db.insert(webhookEndpoints)
      .values(data)
      .returning();
    return endpoint;
  }
  
  /**
   * Updates a webhook endpoint
   */
  async updateWebhookEndpoint(id: number, data: any) {
    const [endpoint] = await db.update(webhookEndpoints)
      .set(data)
      .where(eq(webhookEndpoints.id, id))
      .returning();
    return endpoint;
  }
  
  /**
   * Deletes a webhook endpoint
   */
  async deleteWebhookEndpoint(id: number) {
    await db.delete(webhookEndpoints)
      .where(eq(webhookEndpoints.id, id));
    return true;
  }
  
  /**
   * Gets webhook events with optional filtering
   */
  async getWebhookEvents(filters?: { 
    eventTypes?: WebhookEventType[],
    entityType?: string,
    entityId?: number
  }) {
    let query = db.select().from(webhookEvents);
    
    if (filters) {
      if (filters.eventTypes && filters.eventTypes.length > 0) {
        query = query.where(inArray(webhookEvents.type as any, filters.eventTypes));
      }
      
      if (filters.entityType) {
        query = query.where(eq(webhookEvents.entityType, filters.entityType));
      }
      
      if (filters.entityId) {
        query = query.where(eq(webhookEvents.entityId, filters.entityId));
      }
    }
    
    return await query;
  }
  
  /**
   * Gets webhook deliveries for an event
   */
  async getWebhookDeliveries(eventId: string) {
    return await db.select()
      .from(webhookDeliveries)
      .where(eq(webhookDeliveries.webhookEventId, eventId));
  }
}

export const webhookService = new WebhookService();