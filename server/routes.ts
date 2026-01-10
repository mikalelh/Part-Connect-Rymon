import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { setupAuth, registerAuthRoutes, isAuthenticated } from "./replit_integrations/auth";
import { registerObjectStorageRoutes } from "./replit_integrations/object_storage";
import { getUncachableStripeClient, getStripePublishableKey } from "./stripeClient";
import { db } from "./db";
import * as schema from "@shared/schema";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Setup Auth first
  await setupAuth(app);
  registerAuthRoutes(app);
  
  // Register object storage routes for image uploads
  registerObjectStorageRoutes(app);

  // Parts Routes
  app.get(api.parts.list.path, async (req, res) => {
    const parts = await storage.getParts();
    res.json(parts);
  });

  app.get(api.parts.get.path, async (req, res) => {
    const part = await storage.getPart(Number(req.params.id));
    if (!part) {
      return res.status(404).json({ message: 'Part not found' });
    }
    res.json(part);
  });

  app.post(api.parts.create.path, isAuthenticated, async (req, res) => {
    try {
      const input = api.parts.create.input.parse(req.body);
      const user = req.user as any;
      const sellerId = user.claims.sub;

      const part = await storage.createPart({ ...input, sellerId });
      res.status(201).json(part);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  // Stripe Routes
  app.get('/api/stripe/config', async (req, res) => {
    try {
      const publishableKey = await getStripePublishableKey();
      res.json({ publishableKey });
    } catch (error) {
      res.status(500).json({ message: 'Stripe not configured' });
    }
  });

  app.post('/api/checkout', async (req, res) => {
    try {
      const { partId } = req.body;
      
      if (!partId) {
        return res.status(400).json({ message: 'Part ID is required' });
      }

      const part = await storage.getPart(Number(partId));
      if (!part) {
        return res.status(404).json({ message: 'Part not found' });
      }

      const stripe = await getUncachableStripeClient();
      
      const session = await stripe.checkout.sessions.create({
        payment_method_types: ['card'],
        line_items: [
          {
            price_data: {
              currency: 'usd',
              product_data: {
                name: part.title,
                description: part.description,
                images: part.imageUrl.startsWith('http') ? [part.imageUrl] : [],
              },
              unit_amount: part.price,
            },
            quantity: 1,
          },
        ],
        mode: 'payment',
        success_url: `${req.protocol}://${req.get('host')}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${req.protocol}://${req.get('host')}/part/${partId}`,
        metadata: {
          partId: String(partId),
        },
      });

      res.json({ url: session.url });
    } catch (error: any) {
      console.error('Checkout error:', error);
      res.status(500).json({ message: error.message || 'Failed to create checkout session' });
    }
  });

  // Seed Data
  const existingUsers = await db.select().from(schema.users).limit(1);
  if (existingUsers.length === 0) {
    const [user] = await db.insert(schema.users).values({
      id: 'seed-user',
      email: 'demo@example.com',
      firstName: 'Demo',
      lastName: 'Seller',
    }).returning();

    await storage.createPart({
      title: 'Brake Pads for 2020 Honda Civic',
      description: 'Brand new ceramic brake pads. Never opened.',
      price: 4500, // $45.00
      condition: 'new',
      imageUrl: 'https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?q=80&w=2864&auto=format&fit=crop',
      sellerId: user.id
    });
    
    await storage.createPart({
      title: 'Headlight Assembly - Ford F-150',
      description: 'Passenger side headlight. Good condition, minor scratch.',
      price: 12000, // $120.00
      condition: 'used',
      imageUrl: 'https://images.unsplash.com/photo-1489824904134-891ab64532f1?q=80&w=2831&auto=format&fit=crop',
      sellerId: user.id
    });
    console.log('Seeded database with demo data');
  }

  return httpServer;
}
