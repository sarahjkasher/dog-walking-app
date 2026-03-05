import { db } from "./db";
import {
  clients,
  dogs,
  logs,
  type Client,
  type InsertClient,
  type Dog,
  type InsertDog,
  type Log,
  type InsertLog,
} from "@shared/schema";
import { eq, and, gte, lte } from "drizzle-orm";
import { dogWithClientSchema, logWithDetailsSchema } from "@shared/routes";
import { z } from "zod";

type DogWithClient = z.infer<typeof dogWithClientSchema>;
type LogWithDetails = z.infer<typeof logWithDetailsSchema>;

export interface IStorage {
  // Clients
  getClients(): Promise<Client[]>;
  getClient(id: number): Promise<Client | undefined>;
  createClient(client: InsertClient): Promise<Client>;

  // Dogs
  getDogs(): Promise<DogWithClient[]>;
  getDog(id: number): Promise<DogWithClient | undefined>;
  createDog(dog: InsertDog): Promise<Dog>;

  // Logs
  getLogs(clientId?: number, startDate?: string, endDate?: string): Promise<LogWithDetails[]>;
  createLog(log: InsertLog): Promise<Log>;
}

export class DatabaseStorage implements IStorage {
  async getClients(): Promise<Client[]> {
    return await db.select().from(clients);
  }

  async getClient(id: number): Promise<Client | undefined> {
    const [client] = await db.select().from(clients).where(eq(clients.id, id));
    return client;
  }

  async createClient(client: InsertClient): Promise<Client> {
    const [newClient] = await db.insert(clients).values(client).returning();
    return newClient;
  }

  async getDogs(): Promise<DogWithClient[]> {
    const allDogs = await db
      .select({
        dog: dogs,
        client: clients
      })
      .from(dogs)
      .innerJoin(clients, eq(dogs.clientId, clients.id));

    return allDogs.map(row => ({
      id: row.dog.id,
      clientId: row.dog.clientId,
      name: row.dog.name,
      notes: row.dog.notes,
      client: {
        id: row.client.id,
        name: row.client.name
      }
    }));
  }

  async getDog(id: number): Promise<DogWithClient | undefined> {
    const [result] = await db
      .select({
        dog: dogs,
        client: clients
      })
      .from(dogs)
      .innerJoin(clients, eq(dogs.clientId, clients.id))
      .where(eq(dogs.id, id));

    if (!result) return undefined;

    return {
      id: result.dog.id,
      clientId: result.dog.clientId,
      name: result.dog.name,
      notes: result.dog.notes,
      client: {
        id: result.client.id,
        name: result.client.name
      }
    };
  }

  async createDog(dog: InsertDog): Promise<Dog> {
    const [newDog] = await db.insert(dogs).values(dog).returning();
    return newDog;
  }

  async getLogs(clientId?: number, startDate?: string, endDate?: string): Promise<LogWithDetails[]> {
    let query = db
      .select({
        log: logs,
        dog: dogs,
        client: clients
      })
      .from(logs)
      .innerJoin(dogs, eq(logs.dogId, dogs.id))
      .innerJoin(clients, eq(dogs.clientId, clients.id));

    const conditions = [];
    if (clientId) {
      conditions.push(eq(clients.id, clientId));
    }
    if (startDate) {
      conditions.push(gte(logs.date, startDate));
    }
    if (endDate) {
      conditions.push(lte(logs.date, endDate));
    }

    if (conditions.length > 0) {
      query = query.where(and(...conditions)) as any;
    }

    const results = await query;
    return results.map(row => ({
      id: row.log.id,
      dogId: row.log.dogId,
      service: row.log.service,
      duration: row.log.duration,
      date: row.log.date,
      cost: row.log.cost,
      dog: {
        name: row.dog.name,
        client: {
          name: row.client.name
        }
      }
    }));
  }

  async createLog(log: InsertLog): Promise<Log> {
    const [newLog] = await db.insert(logs).values(log).returning();
    return newLog;
  }
}

export const storage = new DatabaseStorage();