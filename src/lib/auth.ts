import { UserContext } from '@/access';
import { cookies } from 'next/headers';
import { SEED_PROJECT_ID, SEED_USER_ID } from '@/lib/demo-ids';

export { SEED_PROJECT_ID, SEED_USER_ID } from '@/lib/demo-ids';

// Demo session: role from cookie `mock_role` (admin | member), fixed user/project IDs.
export async function getCurrentUser(): Promise<UserContext | null> {
  const cookieStore = await cookies();
  const role = cookieStore.get('mock_role')?.value || 'admin';
  
  return {
    id: SEED_USER_ID,
    role: role as 'admin' | 'member',
    projectId: SEED_PROJECT_ID,
  };
}
