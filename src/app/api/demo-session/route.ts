import { NextResponse } from 'next/server';
import { z } from 'zod';

const bodySchema = z.object({
  role: z.enum(['admin', 'member']),
});

export async function POST(req: Request) {
  try {
    const parsed = bodySchema.parse(await req.json());
    const res = NextResponse.json({ ok: true, role: parsed.role });
    res.cookies.set('mock_role', parsed.role, {
      path: '/',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 30,
    });
    return res;
  } catch {
    return NextResponse.json({ error: 'Invalid body' }, { status: 400 });
  }
}
