import { useQuery } from '@tanstack/react-query';

export function useAdminConfig() {
  return useQuery({
    queryKey: ['adminConfig'],
    queryFn: async () => {
      const res = await fetch('/api/admin/config');
      if (!res.ok) throw new Error('Failed to fetch admin config');
      return res.json();
    },
  });
}
