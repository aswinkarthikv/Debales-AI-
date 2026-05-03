import { useQuery } from '@tanstack/react-query';

export type MeResponse = {
  id: string;
  role: 'admin' | 'member';
  projectId: string;
  projectSlug: string | null;
  projectName: string | null;
};

export function useMe() {
  return useQuery({
    queryKey: ['me'],
    queryFn: async (): Promise<MeResponse> => {
      const res = await fetch('/api/me');
      if (!res.ok) throw new Error('Failed to load session');
      return res.json();
    },
  });
}
