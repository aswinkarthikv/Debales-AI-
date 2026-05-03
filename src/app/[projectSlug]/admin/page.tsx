'use client';

import { useAdminConfig } from '@/hooks/useAdmin';
import {
  ArrowLeft,
  LayoutDashboard,
  MessageSquare,
  Activity,
  Settings,
  Users,
  Plug,
} from 'lucide-react';
import Link from 'next/link';
import { useParams } from 'next/navigation';

function WidgetRenderer({ widget }: { widget: Record<string, unknown> }) {
  const IconMap: Record<string, typeof MessageSquare> = {
    message: MessageSquare,
    plugin: Plug,
    activity: Activity,
    users: Users,
  };

  const w = widget as {
    type: string;
    title: string;
    config?: { icon?: string; value?: number; limit?: number };
  };

  if (w.type === 'stat_card') {
    const Icon = (w.config?.icon && IconMap[w.config.icon]) || Activity;
    return (
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 shadow-sm flex items-center gap-4 transition-all hover:border-zinc-700 hover:shadow-md">
        <div className="bg-indigo-500/10 p-4 rounded-xl text-indigo-400 ring-1 ring-indigo-500/20">
          <Icon size={24} />
        </div>
        <div>
          <p className="text-zinc-400 text-sm font-medium">{w.title}</p>
          <p className="text-2xl font-semibold text-zinc-100 mt-1">{w.config?.value}</p>
        </div>
      </div>
    );
  }

  if (w.type === 'activity_list') {
    const limit = w.config?.limit ?? 3;
    return (
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 shadow-sm col-span-1 md:col-span-2">
        <h3 className="text-lg font-medium text-zinc-100 mb-4">{w.title}</h3>
        <div className="space-y-4">
          {[...Array(limit)].map((_, i) => (
            <div
              key={i}
              className="flex items-center gap-4 py-3 border-b border-zinc-800/50 last:border-0 last:pb-0"
            >
              <div className="w-10 h-10 rounded-full bg-zinc-800 flex items-center justify-center text-zinc-400">
                <MessageSquare size={16} />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-zinc-200">Conversation {100 + i}</p>
                <p className="text-xs text-zinc-500 mt-0.5">Updated {i + 1} hours ago</p>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-400 text-xs font-medium border border-emerald-500/20">
                Active
              </span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-zinc-900 border border-zinc-800 border-dashed rounded-xl p-6 flex flex-col items-center justify-center text-zinc-500">
      <Settings size={24} className="mb-2 opacity-50" />
      <p className="text-sm">Unknown Widget Type: {w.type}</p>
    </div>
  );
}

export default function AdminDashboard() {
  const params = useParams<{ projectSlug: string }>();
  const projectSlug = params.projectSlug;
  const { data: config, isLoading, error } = useAdminConfig();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center text-zinc-100">
        <div className="flex flex-col items-center gap-4">
          <div className="animate-spin w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full" />
          <p className="text-zinc-400">Loading Dashboard Config...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center p-8">
        <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-6 rounded-xl max-w-lg text-center">
          <h2 className="text-lg font-semibold mb-2">Access Denied</h2>
          <p className="text-sm mb-4">
            You do not have permission to view the admin dashboard or an error occurred.
          </p>
          <Link
            href={`/${projectSlug}/chat`}
            className="text-indigo-400 hover:text-indigo-300 text-sm font-medium underline underline-offset-4"
          >
            Return to Chat
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div
      className="min-h-screen bg-zinc-950 text-zinc-50 p-6 md:p-10"
      data-testid="admin-dashboard"
    >
      <div className="max-w-6xl mx-auto space-y-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-zinc-800 pb-6">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <Link
                href={`/${projectSlug}/chat`}
                className="p-1.5 bg-zinc-900 hover:bg-zinc-800 rounded-md text-zinc-400 hover:text-zinc-200 transition-colors border border-zinc-800"
              >
                <ArrowLeft size={16} />
              </Link>
              <div className="flex items-center gap-2 text-zinc-500 text-sm font-medium">
                <LayoutDashboard size={16} />
                <span>Admin / Project Dashboard</span>
              </div>
            </div>
            <h1 className="text-3xl font-bold text-zinc-100">Project Overview</h1>
            <p className="text-zinc-400 mt-1">Layout and widgets are loaded from MongoDB.</p>
          </div>
          <div className="px-4 py-2 bg-indigo-500/10 border border-indigo-500/20 rounded-lg text-indigo-400 text-sm font-medium flex items-center gap-2 shadow-sm">
            <Settings size={16} />
            Config-Driven UI Active
          </div>
        </div>

        <div className="space-y-10">
          {config?.layout?.map(
            (section: { section: string; widgets: Record<string, unknown>[] }, idx: number) => (
              <div key={idx} className="space-y-4">
                <h2 className="text-xl font-semibold text-zinc-200 flex items-center gap-2">
                  <span className="w-1.5 h-6 bg-indigo-500 rounded-full inline-block" />
                  {section.section}
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {section.widgets.map((widget) => (
                    <WidgetRenderer key={String(widget.id)} widget={widget} />
                  ))}
                </div>
              </div>
            ),
          )}

          {(!config?.layout || config.layout.length === 0) && (
            <div className="text-center py-20 bg-zinc-900/50 border border-zinc-800 border-dashed rounded-xl">
              <Settings className="w-12 h-12 text-zinc-700 mx-auto mb-4" />
              <p className="text-zinc-500 font-medium">No dashboard configuration found in MongoDB.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
