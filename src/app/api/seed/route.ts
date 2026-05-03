import { NextResponse } from 'next/server';
import { runSeed } from '@/lib/seed-data';

/** Resets and re-seeds the demo database (drops tenant data). */
export async function POST() {
  try {
    const result = await runSeed({ clear: true });
    return NextResponse.json(result);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Seed failed';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
