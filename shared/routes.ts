import { z } from 'zod';
import { insertPartSchema, parts } from './schema';

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  unauthorized: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
};

export const api = {
  parts: {
    list: {
      method: 'GET' as const,
      path: '/api/parts',
      responses: {
        200: z.array(z.custom<typeof parts.$inferSelect>()),
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/parts/:id',
      responses: {
        200: z.custom<typeof parts.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/parts',
      input: insertPartSchema,
      responses: {
        201: z.custom<typeof parts.$inferSelect>(),
        400: errorSchemas.validation,
        401: errorSchemas.unauthorized,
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

export type PartInput = z.infer<typeof api.parts.create.input>;
export type PartResponse = z.infer<typeof api.parts.create.responses[201]>;
export type PartsListResponse = z.infer<typeof api.parts.list.responses[200]>;
