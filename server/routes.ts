import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { setupAuth, isAuthenticated, isAdmin } from "./auth/simpleAuth";
import { registerUploadRoutes } from "./storage/localRoutes";
import { db, initializeDatabase } from "./db";
import * as schema from "@shared/schema";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Initialize SQLite database
  initializeDatabase();
  
  // Setup simple password-based auth
  await setupAuth(app);
  
  // Register local upload routes
  registerUploadRoutes(app);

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

  app.post(api.parts.create.path, isAuthenticated, isAdmin, async (req, res) => {
    try {
      const input = api.parts.create.input.parse(req.body);
      const session = req.session as any;
      const sellerId = session.user?.id || "admin";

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
  const existingUsers = db.select().from(schema.users).limit(1).all();
  if (existingUsers.length === 0) {
    db.insert(schema.users).values({
      id: 'seed-user',
      email: 'demo@example.com',
      firstName: 'Demo',
      lastName: 'Seller',
    }).run();

    await storage.createPart({
      title: 'Brake Pads for 2020 Honda Civic',
      description: 'Brand new ceramic brake pads. Never opened.',
      price: 4500,
      condition: 'new',
      imageUrl: 'https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?q=80&w=2864&auto=format&fit=crop',
      sellerId: 'seed-user'
    });
    
    await storage.createPart({
      title: 'Headlight Assembly - Ford F-150',
      description: 'Passenger side headlight. Good condition, minor scratch.',
      price: 12000,
      condition: 'used',
      imageUrl: 'https://images.unsplash.com/photo-1489824904134-891ab64532f1?q=80&w=2831&auto=format&fit=crop',
      sellerId: 'seed-user'
    });
    console.log('Seeded database with demo data');
  }

  return httpServer;
}
