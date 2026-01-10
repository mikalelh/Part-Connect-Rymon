import { parts, type Part, type InsertPartWithSeller } from "@shared/schema";
import { db } from "./db";
import { eq, desc } from "drizzle-orm";

export interface IStorage {
  getParts(): Promise<Part[]>;
  getPart(id: number): Promise<Part | undefined>;
  createPart(part: InsertPartWithSeller): Promise<Part>;
  getUserParts(userId: string): Promise<Part[]>;
}

export class DatabaseStorage implements IStorage {
  async getParts(): Promise<Part[]> {
    return await db.select().from(parts).orderBy(desc(parts.createdAt));
  }

  async getPart(id: number): Promise<Part | undefined> {
    const [part] = await db.select().from(parts).where(eq(parts.id, id));
    return part;
  }

  async createPart(insertPart: InsertPartWithSeller): Promise<Part> {
    const [part] = await db.insert(parts).values(insertPart).returning();
    return part;
  }

  async getUserParts(userId: string): Promise<Part[]> {
    return await db.select().from(parts).where(eq(parts.sellerId, userId)).orderBy(desc(parts.createdAt));
  }
}

export const storage = new DatabaseStorage();
