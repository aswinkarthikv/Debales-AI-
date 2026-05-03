'use client';

import { useMessages, useSendMessage } from '@/hooks/useChat';
import { use, useState, useRef, useEffect } from 'react';
import { Send, User as UserIcon, Bot, Command } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import clsx from 'clsx';

export default function ChatView({ params }: { params: Promise<{ id: string }> }) {
  const unwrappedParams = use(params);
  const conversationId = unwrappedParams.id;

  const { data: messages, isLoading, error } = useMessages(conversationId);
  const sendMessage = useSendMessage();
  const [input, setInput] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, sendMessage.isPending]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || sendMessage.isPending) return;
    sendMessage.mutate({ conversationId, content: input.trim() });
    setInput('');
  };

  return (
    <div className="flex flex-col h-full w-full max-w-4xl mx-auto" data-testid="chat-thread">
      <div className="flex-1 overflow-y-auto p-4 md:p-8 space-y-6">
        {isLoading ? (
          <div className="flex justify-center items-center h-full">
            <div className="animate-pulse flex space-x-2">
              <div className="h-2 w-2 bg-indigo-500 rounded-full" />
              <div className="h-2 w-2 bg-indigo-500 rounded-full" />
              <div className="h-2 w-2 bg-indigo-500 rounded-full" />
            </div>
          </div>
        ) : error ? (
          <div className="text-center text-red-400 mt-10 text-sm">
            Could not load messages. You may not have access to this conversation.
          </div>
        ) : messages?.length === 0 ? (
          <div className="text-center text-zinc-500 mt-10">Start a conversation!</div>
        ) : (
          messages?.map(
            (msg: {
              _id: string;
              role: string;
              content: string;
              metadata?: { action?: string; integration?: string };
            }) => (
              <div
                key={msg._id}
                className={clsx('flex gap-4', msg.role === 'user' ? 'flex-row-reverse' : 'flex-row')}
              >
                <div
                  className={clsx(
                    'flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center mt-1',
                    msg.role === 'user'
                      ? 'bg-zinc-800 border border-zinc-700'
                      : 'bg-indigo-600 shadow-md shadow-indigo-500/20',
                  )}
                >
                  {msg.role === 'user' ? (
                    <UserIcon size={16} className="text-zinc-300" />
                  ) : (
                    <Bot size={16} className="text-white" />
                  )}
                </div>
                <div
                  className={clsx(
                    'max-w-[80%] rounded-2xl px-5 py-3.5',
                    msg.role === 'user'
                      ? 'bg-zinc-800 text-zinc-100 rounded-tr-sm'
                      : 'bg-zinc-900 border border-zinc-800 text-zinc-200 rounded-tl-sm shadow-sm',
                  )}
                >
                  {msg.metadata?.action === 'integration_call' && (
                    <div className="flex items-center gap-1.5 text-xs font-medium text-indigo-400 mb-2 bg-indigo-500/10 self-start px-2 py-1 rounded-md w-max border border-indigo-500/20">
                      <Command size={12} />
                      Calling {msg.metadata.integration} integration...
                    </div>
                  )}
                  <div className="prose prose-invert prose-sm max-w-none">
                    <ReactMarkdown>{msg.content}</ReactMarkdown>
                  </div>
                </div>
              </div>
            ),
          )
        )}

        {sendMessage.isPending && (
          <div className="flex gap-4 flex-row">
            <div className="flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center mt-1 bg-indigo-600 shadow-md shadow-indigo-500/20">
              <Bot size={16} className="text-white" />
            </div>
            <div className="max-w-[80%] rounded-2xl px-5 py-3.5 bg-zinc-900 border border-zinc-800 text-zinc-400 rounded-tl-sm flex items-center gap-2">
              <span className="text-xs text-zinc-500 mr-2">Analyzing &amp; drafting reply…</span>
              <div className="animate-bounce h-1.5 w-1.5 bg-zinc-500 rounded-full" />
              <div
                className="animate-bounce h-1.5 w-1.5 bg-zinc-500 rounded-full"
                style={{ animationDelay: '0.2s' }}
              />
              <div
                className="animate-bounce h-1.5 w-1.5 bg-zinc-500 rounded-full"
                style={{ animationDelay: '0.4s' }}
              />
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="p-4 md:p-6 bg-zinc-950/80 backdrop-blur-md border-t border-zinc-800/50">
        <form onSubmit={handleSubmit} className="relative flex items-center">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={sendMessage.isPending}
            placeholder="Try: “check Shopify orders” or “open CRM customer”…"
            className="w-full bg-zinc-900 border border-zinc-700 rounded-xl py-3.5 pl-4 pr-12 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-zinc-100 placeholder-zinc-500 disabled:opacity-50 transition-all shadow-inner"
          />
          <button
            type="submit"
            disabled={!input.trim() || sendMessage.isPending}
            className="absolute right-2 p-2 bg-indigo-600 hover:bg-indigo-500 disabled:bg-zinc-800 disabled:text-zinc-600 text-white rounded-lg transition-colors flex items-center justify-center shadow-sm"
          >
            <Send size={18} />
          </button>
        </form>
      </div>
    </div>
  );
}
