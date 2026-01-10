import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { setupAuth, registerAuthRoutes, isAuthenticated } from "./replit_integrations/auth";
import { registerObjectStorageRoutes } from "./replit_integrations/object_storage";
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

  const isAdmin = (req: any, res: any, next: any) => {
    const user = req.user as any;
    const adminEmail = process.env.ADMIN_EMAIL;
    
    if (!adminEmail) {
      return next();
    }
    
    const userEmail = user?.claims?.email;
    if (userEmail && userEmail.toLowerCase() === adminEmail.toLowerCase()) {
      return next();
    }
    
    return res.status(403).json({ message: 'Only the shop owner can add parts' });
  };

  app.get('/api/auth/admin-status', isAuthenticated, (req, res) => {
    const user = req.user as any;
    const adminEmail = process.env.ADMIN_EMAIL;
    const userEmail = user?.claims?.email;
    const isAdminUser = !adminEmail || (userEmail && userEmail.toLowerCase() === adminEmail.toLowerCase());
    res.json({ isAdmin: isAdminUser });
  });

  app.post(api.parts.create.path, isAuthenticated, isAdmin, async (req, res) => {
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
