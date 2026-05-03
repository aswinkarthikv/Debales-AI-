import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { Project } from '@/models';

export async function GET() {
  try {
    await dbConnect();
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const project = await Project.findById(user.projectId).lean();
    return NextResponse.json({
      id: user.id,
      role: user.role,
      projectId: user.projectId,
      projectSlug: project?.slug ?? null,
      projectName: project?.name ?? null,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
