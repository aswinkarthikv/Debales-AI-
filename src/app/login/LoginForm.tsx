'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { DEFAULT_PROJECT_SLUG } from '@/lib/demo-ids';

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = searchParams.get('next') || `/${DEFAULT_PROJECT_SLUG}/chat`;
  const [pending, setPending] = useState<'admin' | 'member' | null>(null);

  async function setRole(role: 'admin' | 'member') {
    setPending(role);
    try {
      const res = await fetch('/api/demo-session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role }),
      });
      if (!res.ok) throw new Error('Failed');
      router.push(next);
      router.refresh();
    } finally {
      setPending(null);
    }
  }

  return (
    <div className="max-w-md w-full space-y-6 rounded-2xl border border-zinc-800 bg-zinc-900/50 p-8">
      <div>
        <h1 className="text-2xl font-semibold">Demo login</h1>
        <p className="text-zinc-400 text-sm mt-2">
          No real authentication—this sets a cookie so the server can enforce{' '}
          <span className="text-zinc-300">admin</span> vs <span className="text-zinc-300">member</span>{' '}
          rules.
        </p>
      </div>
      <div className="flex flex-col gap-3">
        <button
          type="button"
          disabled={pending !== null}
          onClick={() => setRole('admin')}
          className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 font-medium"
        >
          {pending === 'admin' ? 'Signing in…' : 'Continue as Admin'}
        </button>
        <button
          type="button"
          disabled={pending !== null}
          onClick={() => setRole('member')}
          className="w-full py-3 rounded-xl bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 disabled:opacity-50 font-medium"
        >
          {pending === 'member' ? 'Signing in…' : 'Continue as Member'}
        </button>
      </div>
      <p className="text-xs text-zinc-500">
        After login you will be redirected to: <code className="text-zinc-400">{next}</code>
      </p>
    </div>
  );
}
