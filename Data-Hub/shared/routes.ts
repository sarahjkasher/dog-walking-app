import { z } from 'zod';
import { insertClientSchema, insertDogSchema, insertLogSchema, clients, dogs, logs } from './schema';

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
};

export const dogWithClientSchema = z.object({
  id: z.number(),
  clientId: z.number(),
  name: z.string(),
  notes: z.string().nullable(),
  client: z.object({
    id: z.number(),
    name: z.string(),
  })
});

export const logWithDetailsSchema = z.object({
  id: z.number(),
  dogId: z.number(),
  service: z.string(),
  duration: z.string(),
  date: z.string(),
  cost: z.string(),
  dog: z.object({
    name: z.string(),
    client: z.object({
      name: z.string()
    })
  })
});

export const api = {
  clients: {
    list: {
      method: 'GET' as const,
      path: '/api/clients' as const,
      responses: {
        200: z.array(z.custom<typeof clients.$inferSelect>()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/clients' as const,
      input: insertClientSchema,
      responses: {
        201: z.custom<typeof clients.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
  },
  dogs: {
    list: {
      method: 'GET' as const,
      path: '/api/dogs' as const,
      responses: {
        200: z.array(dogWithClientSchema),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/dogs' as const,
      input: insertDogSchema,
      responses: {
        201: z.custom<typeof dogs.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
  },
  logs: {
    list: {
      method: 'GET' as const,
      path: '/api/logs' as const,
      input: z.object({
        clientId: z.string().optional(),
        startDate: z.string().optional(),
        endDate: z.string().optional(),
      }).optional(),
      responses: {
        200: z.array(logWithDetailsSchema),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/logs' as const,
      input: insertLogSchema,
      responses: {
        201: z.custom<typeof logs.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
  },
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}

export type ClientInput = z.infer<typeof api.clients.create.input>;
export type ClientResponse = z.infer<typeof api.clients.create.responses[201]>;
export type ClientsListResponse = z.infer<typeof api.clients.list.responses[200]>;

export type DogInput = z.infer<typeof api.dogs.create.input>;
export type DogResponse = z.infer<typeof api.dogs.create.responses[201]>;
export type DogsListResponse = z.infer<typeof api.dogs.list.responses[200]>;

export type LogInput = z.infer<typeof api.logs.create.input>;
export type LogResponse = z.infer<typeof api.logs.create.responses[201]>;
export type LogsListResponse = z.infer<typeof api.logs.list.responses[200]>;
