import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { getMessagesForUser, addMessageAndGetReply } from '@/services/chat';
import { z } from 'zod';

const messageSchema = z.object({
  content: z.string().min(1),
});

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await dbConnect();
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const p = await params;
    const idParsed = z.string().min(1).safeParse(p.id);
    if (!idParsed.success) {
      return NextResponse.json({ error: 'Invalid conversation id' }, { status: 400 });
    }

    const messages = await getMessagesForUser(idParsed.data, user.projectId, user.id);
    if (!messages) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 });
    }
    return NextResponse.json(messages);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await dbConnect();
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json();
    const parsed = messageSchema.parse(body);
    const p = await params;
    const idParsed = z.string().min(1).safeParse(p.id);
    if (!idParsed.success) {
      return NextResponse.json({ error: 'Invalid conversation id' }, { status: 400 });
    }

    const result = await addMessageAndGetReply(
      user.projectId,
      idParsed.data,
      parsed.content,
      user.id,
    );
    return NextResponse.json(result);
  } catch (error: unknown) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.flatten() }, { status: 400 });
    }
    const message = error instanceof Error ? error.message : 'Error';
    const status = message.includes('not found') || message.includes('access denied') ? 404 : 500;
    return NextResponse.json({ error: message }, { status });
  }
}
