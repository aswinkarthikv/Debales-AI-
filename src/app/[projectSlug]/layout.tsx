import dbConnect from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { canAccessProject } from '@/access';
import { getProjectBySlug } from '@/services/project';
import { notFound, redirect } from 'next/navigation';

export default async function TenantLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ projectSlug: string }>;
}) {
  await dbConnect();
  const { projectSlug } = await params;
  const project = await getProjectBySlug(projectSlug);
  if (!project) notFound();

  const user = await getCurrentUser();
  if (!user || !canAccessProject(user, String(project._id))) {
    redirect(`/login?next=/${encodeURIComponent(projectSlug)}/chat`);
  }

  return <>{children}</>;
}
