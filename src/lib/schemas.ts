import { z } from 'zod';

export const userSchema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  role: z.enum(['admin', 'member']),
  projectId: z.string(),
});

export const projectSchema = z.object({
  name: z.string().min(1),
  slug: z.string().min(1),
});

export const productInstanceSchema = z.object({
  name: z.string().min(1),
  projectId: z.string(),
  productType: z.string(),
  integrations: z.array(z.string()),
});

export const conversationSchema = z.object({
  projectId: z.string(),
  productInstanceId: z.string(),
  userId: z.string(),
  title: z.string().min(1),
});

export const messageSchema = z.object({
  conversationId: z.string(),
  role: z.enum(['user', 'assistant', 'system']),
  content: z.string(),
  metadata: z.record(z.string(), z.any()).optional(),
});

export const widgetSchema = z.object({
  id: z.string(),
  type: z.string(),
  title: z.string(),
  config: z.record(z.string(), z.any()).optional(),
});

export const dashboardConfigSchema = z.object({
  projectId: z.string(),
  layout: z.array(z.object({
    section: z.string(),
    widgets: z.array(widgetSchema),
  })),
});
