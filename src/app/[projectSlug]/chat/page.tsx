import { Sparkles } from 'lucide-react';

export default function ChatHome() {
  return (
    <div className="flex-1 flex flex-col items-center justify-center p-8 text-center h-full">
      <div className="w-16 h-16 bg-indigo-500/10 rounded-2xl flex items-center justify-center mb-6 ring-1 ring-indigo-500/20 shadow-[0_0_30px_rgba(99,102,241,0.15)]">
        <Sparkles className="text-indigo-400 w-8 h-8" />
      </div>
      <h1 className="text-2xl font-semibold text-zinc-100 mb-2">Welcome to Debales AI</h1>
      <p className="text-zinc-400 max-w-md">
        Select a conversation from the sidebar or start a new one to interact with the AI Sales
        Assistant.
      </p>
    </div>
  );
}
