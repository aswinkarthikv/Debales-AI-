'use client';

import { useConversations, useCreateConversation } from '@/hooks/useChat';
import { useMe } from '@/hooks/useMe';
import { PlusCircle, MessageSquare, Settings } from 'lucide-react';
import Link from 'next/link';
import { useRouter, usePathname, useParams } from 'next/navigation';

export default function ChatLayout({ children }: { children: React.ReactNode }) {
  const params = useParams<{ projectSlug: string }>();
  const projectSlug = params.projectSlug;
  const { data: conversations, isLoading } = useConversations();
  const { data: me } = useMe();
  const createConversation = useCreateConversation();
  const router = useRouter();
  const pathname = usePathname();

  const handleNewChat = async () => {
    const title = `New Chat ${new Date().toLocaleTimeString()}`;
    const newConv = await createConversation.mutateAsync(title);
    router.push(`/${projectSlug}/chat/${newConv._id}`);
  };

  return (
    <div
      className="flex h-screen overflow-hidden bg-zinc-950 text-zinc-50"
      data-testid="chat-shell"
    >
      <div className="w-64 bg-zinc-900 border-r border-zinc-800 flex flex-col transition-all">
        <div className="p-4 border-b border-zinc-800 flex items-center justify-between">
          <h2 className="font-semibold text-lg bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-indigo-400">
            Debales AI
          </h2>
          {me?.role === 'admin' ? (
            <Link
              href={`/${projectSlug}/admin`}
              className="text-zinc-400 hover:text-white transition-colors"
              title="Admin Dashboard"
              data-testid="link-admin"
            >
              <Settings size={18} />
            </Link>
          ) : (
            <span className="text-zinc-600" title="Members cannot access admin">
              <Settings size={18} className="opacity-40" />
            </span>
          )}
        </div>

        <div className="p-4">
          <button
            type="button"
            onClick={handleNewChat}
            disabled={createConversation.isPending}
            className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-lg py-2.5 px-4 transition-all shadow-md shadow-indigo-900/20"
          >
            <PlusCircle size={18} />
            <span className="font-medium">
              {createConversation.isPending ? 'Creating...' : 'New Chat'}
            </span>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-3 pb-4 space-y-1">
          {isLoading ? (
            <div className="text-sm text-zinc-500 text-center mt-4">Loading chats...</div>
          ) : conversations?.length === 0 ? (
            <div className="text-sm text-zinc-500 text-center mt-4">No conversations yet</div>
          ) : (
            conversations?.map((conv: { _id: string; title: string }) => (
              <Link
                key={conv._id}
                href={`/${projectSlug}/chat/${conv._id}`}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${
                  pathname === `/${projectSlug}/chat/${conv._id}`
                    ? 'bg-zinc-800 text-indigo-300'
                    : 'text-zinc-300 hover:bg-zinc-800/50 hover:text-white'
                }`}
              >
                <MessageSquare
                  size={16}
                  className={
                    pathname === `/${projectSlug}/chat/${conv._id}`
                      ? 'text-indigo-400'
                      : 'text-zinc-500'
                  }
                />
                <span className="truncate">{conv.title}</span>
              </Link>
            ))
          )}
        </div>

        <div className="p-3 border-t border-zinc-800 text-xs text-zinc-500">
          <Link href="/login" className="text-indigo-400 hover:text-indigo-300">
            Switch demo user
          </Link>
        </div>
      </div>

      <div className="flex-1 flex flex-col relative">{children}</div>
    </div>
  );
}
