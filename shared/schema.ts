export * from "./models/auth";
import { pgTable, text, serial, integer, boolean, timestamp, varchar } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { users } from "./models/auth";
import { relations } from "drizzle-orm";

export const parts = pgTable("parts", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  price: integer("price").notNull(), // stored in cents
  condition: text("condition").notNull(), // "new", "used", "refurbished"
  quantity: integer("quantity").notNull().default(1),
  imageUrl: text("image_url").notNull(),
  sellerId: varchar("seller_id").notNull().references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
});

export const partsRelations = relations(parts, ({ one }) => ({
  seller: one(users, {
    fields: [parts.sellerId],
    references: [users.id],
  }),
}));

export const usersRelations = relations(users, ({ many }) => ({
  parts: many(parts),
}));

export const insertPartSchema = createInsertSchema(parts).omit({
  id: true,
  createdAt: true,
  sellerId: true
});

export const insertPartWithSellerSchema = createInsertSchema(parts).omit({
  id: true,
  createdAt: true,
});

export type Part = typeof parts.$inferSelect;
export type InsertPart = z.infer<typeof insertPartSchema>;
export type InsertPartWithSeller = z.infer<typeof insertPartWithSellerSchema>;
