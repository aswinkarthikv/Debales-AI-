import { Project } from '@/models';

export async function getProjectBySlug(slug: string) {
  return Project.findOne({ slug }).lean();
}
