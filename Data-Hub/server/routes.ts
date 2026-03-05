import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";

async function seedDatabase() {
  const existingClients = await storage.getClients();
  if (existingClients.length === 0) {
    const client1 = await storage.createClient({ name: "Alice Smith" });
    const dog1 = await storage.createDog({ clientId: client1.id, name: "Buddy", notes: "Allergic to chicken" });
    
    await storage.createLog({
      dogId: dog1.id,
      service: "🐕 Dog Walking",
      duration: "1.0",
      date: new Date().toISOString(),
      cost: "24.0"
    });
  }
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  app.get(api.clients.list.path, async (req, res) => {
    const clients = await storage.getClients();
    res.json(clients);
  });

  app.post(api.clients.create.path, async (req, res) => {
    try {
      const input = api.clients.create.input.parse(req.body);
      const client = await storage.createClient(input);
      res.status(201).json(client);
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

  app.get(api.dogs.list.path, async (req, res) => {
    const dogs = await storage.getDogs();
    res.json(dogs);
  });

  app.post(api.dogs.create.path, async (req, res) => {
    try {
      const bodySchema = api.dogs.create.input.extend({
        clientId: z.coerce.number(),
      });
      const input = bodySchema.parse(req.body);
      const dog = await storage.createDog(input);
      res.status(201).json(dog);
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

  app.get(api.logs.list.path, async (req, res) => {
    try {
      const input = api.logs.list.input?.parse(req.query) || {};
      const clientId = input.clientId ? Number(input.clientId) : undefined;
      const logs = await storage.getLogs(clientId, input.startDate, input.endDate);
      res.json(logs);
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

  app.post(api.logs.create.path, async (req, res) => {
    try {
      const bodySchema = api.logs.create.input.extend({
        dogId: z.coerce.number(),
      });
      const input = bodySchema.parse(req.body);
      const log = await storage.createLog(input);
      res.status(201).json(log);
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

  // Seed on startup
  seedDatabase().catch(console.error);

  return httpServer;
}