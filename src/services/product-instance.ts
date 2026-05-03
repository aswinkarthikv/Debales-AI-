import { ProductInstance } from '@/models';

const ALLOWED_INTEGRATIONS = new Set(['shopify', 'crm']);

export function normalizeIntegrations(integrations: string[]) {
  return [...new Set(integrations.filter((i) => ALLOWED_INTEGRATIONS.has(i)))];
}

export async function updateIntegrationsForProject(projectId: string, integrations: string[]) {
  const next = normalizeIntegrations(integrations);
  const doc = await ProductInstance.findOneAndUpdate(
    { projectId },
    { integrations: next },
    { new: true },
  );
  if (!doc) throw new Error('No product instance for this project');
  return doc;
}
