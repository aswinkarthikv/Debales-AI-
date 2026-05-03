import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { canAccessAdminDashboard } from '@/access';
import { DashboardConfig } from '@/models';

export async function GET() {
  try {
    await dbConnect();
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    if (!canAccessAdminDashboard(user, user.projectId)) {
      return NextResponse.json({ error: 'Forbidden. Admin access required.' }, { status: 403 });
    }

    const config = await DashboardConfig.findOne({ projectId: user.projectId });
    return NextResponse.json(config || { layout: [] });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
