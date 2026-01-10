import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { relations, sql } from "drizzle-orm";

export const users = sqliteTable("users", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  email: text("email").unique(),
  firstName: text("first_name"),
  lastName: text("last_name"),
  profileImageUrl: text("profile_image_url"),
  createdAt: integer("created_at", { mode: "timestamp" }).$defaultFn(() => new Date()),
  updatedAt: integer("updated_at", { mode: "timestamp" }).$defaultFn(() => new Date()),
});

export const parts = sqliteTable("parts", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  title: text("title").notNull(),
  description: text("description").notNull(),
  price: integer("price").notNull(),
  condition: text("condition").notNull(),
  quantity: integer("quantity").notNull().default(1),
  imageUrl: text("image_url").notNull(),
  sellerId: text("seller_id").notNull().references(() => users.id),
  createdAt: integer("created_at", { mode: "timestamp" }).$defaultFn(() => new Date()),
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
export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;
