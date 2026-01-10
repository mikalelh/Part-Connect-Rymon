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
    return db.select().from(parts).orderBy(desc(parts.createdAt)).all();
  }

  async getPart(id: number): Promise<Part | undefined> {
    const results = db.select().from(parts).where(eq(parts.id, id)).all();
    return results[0];
  }

  async createPart(insertPart: InsertPartWithSeller): Promise<Part> {
    const result = db.insert(parts).values(insertPart).returning().get();
    return result;
  }

  async getUserParts(userId: string): Promise<Part[]> {
    return db.select().from(parts).where(eq(parts.sellerId, userId)).orderBy(desc(parts.createdAt)).all();
  }
}

export const storage = new DatabaseStorage();
