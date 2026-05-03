import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { canManageIntegrations } from '@/access';
import { updateIntegrationsForProject } from '@/services/product-instance';
import { ProductInstance } from '@/models';
import { z } from 'zod';

const bodySchema = z.object({
  integrations: z.array(z.enum(['shopify', 'crm'])),
});

export async function PATCH(req: Request) {
  try {
    await dbConnect();
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    if (!canManageIntegrations(user, user.projectId)) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const json = await req.json();
    const parsed = bodySchema.parse(json);
    const doc = await updateIntegrationsForProject(user.projectId, parsed.integrations);
    return NextResponse.json(doc);
  } catch (error: unknown) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.flatten() }, { status: 400 });
    }
    const message = error instanceof Error ? error.message : 'Error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function GET() {
  try {
    await dbConnect();
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const pi = await ProductInstance.findOne({ projectId: user.projectId }).lean();
    if (!pi) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    return NextResponse.json({ integrations: pi.integrations ?? [] });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
