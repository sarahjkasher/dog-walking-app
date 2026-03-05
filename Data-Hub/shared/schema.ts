import { pgTable, text, serial, integer, numeric, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { relations } from "drizzle-orm";

export const clients = pgTable("clients", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
});

export const dogs = pgTable("dogs", {
  id: serial("id").primaryKey(),
  clientId: integer("client_id").notNull(),
  name: text("name").notNull(),
  notes: text("notes"),
});

export const logs = pgTable("logs", {
  id: serial("id").primaryKey(),
  dogId: integer("dog_id").notNull(),
  service: text("service").notNull(),
  duration: numeric("duration").notNull(),
  date: timestamp("date", { mode: 'string' }).notNull(),
  cost: numeric("cost").notNull(),
});

export const clientsRelations = relations(clients, ({ many }) => ({
    dogs: many(dogs),
}));

export const dogsRelations = relations(dogs, ({ one, many }) => ({
    client: one(clients, {
        fields: [dogs.clientId],
        references: [clients.id],
    }),
    logs: many(logs),
}));

export const logsRelations = relations(logs, ({ one }) => ({
    dog: one(dogs, {
        fields: [logs.dogId],
        references: [dogs.id],
    }),
}));

export const insertClientSchema = createInsertSchema(clients).omit({ id: true });
export const insertDogSchema = createInsertSchema(dogs).omit({ id: true });
export const insertLogSchema = createInsertSchema(logs).omit({ id: true });

export type InsertClient = z.infer<typeof insertClientSchema>;
export type Client = typeof clients.$inferSelect;

export type InsertDog = z.infer<typeof insertDogSchema>;
export type Dog = typeof dogs.$inferSelect;

export type InsertLog = z.infer<typeof insertLogSchema>;
export type Log = typeof logs.$inferSelect;
