import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { canCreateConversation } from '@/access';
import { createConversation, getConversations } from '@/services/chat';
import { z } from 'zod';
import { ProductInstance } from '@/models';

const createSchema = z.object({
  title: z.string().min(1),
  productInstanceId: z.string().optional(),
});

export async function GET() {
  try {
    await dbConnect();
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const conversations = await getConversations(user.projectId, user.id);
    return NextResponse.json(conversations);
  } catch (error: unknown) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.flatten() }, { status: 400 });
    }
    const message = error instanceof Error ? error.message : 'Error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    await dbConnect();
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json();
    const parsed = createSchema.parse(body);

    if (!canCreateConversation(user, user.projectId)) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    // Default to the first product instance in the project if none provided
    let pId = parsed.productInstanceId;
    if (!pId) {
       const pi = await ProductInstance.findOne({ projectId: user.projectId });
       if (!pi) throw new Error('No product instance found for this project');
       pId = pi._id.toString();
    }

    const conversation = await createConversation(user.projectId, pId as string, user.id, parsed.title);
    return NextResponse.json(conversation);
  } catch (error: unknown) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.flatten() }, { status: 400 });
    }
    const message = error instanceof Error ? error.message : 'Error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
