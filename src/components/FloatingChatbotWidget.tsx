import { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Bot,
  Maximize2,
  MessageSquare,
  RefreshCw,
  RotateCcw,
  SendHorizontal,
  Wrench,
  X,
} from 'lucide-react';
import {
  CHAT_STARTER_PROMPTS,
  formatClockTime,
  type N8nChatController,
} from '../hooks/useN8nChat';

interface FloatingChatbotWidgetProps {
  chat: N8nChatController;
  onExpandFullPage: () => void;
}

export function FloatingChatbotWidget({
  chat,
  onExpandFullPage,
}: FloatingChatbotWidgetProps) {
  const [open, setOpen] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const endRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (open) {
      endRef.current?.scrollIntoView({ behavior: 'smooth' });
      inputRef.current?.focus();
    }
  }, [open, chat.messages, chat.isSending, chat.errorState]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const text = inputValue.trim();
    if (!text || chat.isSending) return;
    setInputValue('');
    void chat.sendMessage(text);
  };

  return (
    <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end">
      {/* Floating Chat Panel */}
      {open ? (
        <section
          aria-label="Jendela chatbot n8n"
          className="mb-3 w-[calc(100vw-2.5rem)] sm:w-[400px] h-[540px] max-h-[calc(100vh-7rem)] bg-white border border-slate-200 rounded-lg shadow-2xl flex flex-col overflow-hidden"
        >
          {/* Header */}
          <div className="px-4 py-3 bg-[#0F172A] text-white flex items-center justify-between gap-2 shrink-0">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <Bot className="w-4 h-4 text-emerald-300 shrink-0" aria-hidden="true" />
                <p className="text-sm font-semibold truncate">Asisten Chatbot</p>
              </div>
              <p className="text-[11px] text-slate-300 font-mono tabular-nums mt-0.5 truncate">
                {chat.environment === 'production' ? 'Production URL' : 'Test URL'} ·{' '}
                {chat.connectionMode === 'direct' ? 'Direct' : 'Proxy'}
              </p>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={chat.resetSession}
                title="Sesi baru"
                aria-label="Reset sesi chat"
                className="p-1.5 text-slate-300 hover:text-white hover:bg-slate-800 rounded transition-colors cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  onExpandFullPage();
                }}
                title="Buka layar penuh & pengaturan debug"
                aria-label="Buka halaman penuh chatbot dan pengaturan debug"
                className="p-1.5 text-slate-300 hover:text-white hover:bg-slate-800 rounded transition-colors cursor-pointer"
              >
                <Maximize2 className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Tutup chatbot"
                className="p-1.5 text-slate-300 hover:text-white hover:bg-slate-800 rounded transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Environment Switcher Strip (Production vs Test URL) */}
          <div className="px-4 py-2 bg-slate-50 border-b border-slate-200 flex items-center justify-between gap-2 shrink-0">
            <span className="text-[11px] font-medium text-slate-600">Webhook n8n:</span>
            <div className="inline-flex items-center gap-1 p-0.5 bg-slate-200/80 rounded-md">
              <button
                type="button"
                onClick={() => chat.setEnvironment('production')}
                className={`px-2.5 py-1 text-[11px] font-medium rounded transition-colors cursor-pointer whitespace-nowrap ${
                  chat.environment === 'production'
                    ? 'bg-white text-[#14532D] shadow-xs'
                    : 'text-slate-600 hover:text-[#0F172A]'
                }`}
              >
                Production
              </button>
              <button
                type="button"
                onClick={() => chat.setEnvironment('test')}
                className={`px-2.5 py-1 text-[11px] font-medium rounded transition-colors cursor-pointer whitespace-nowrap ${
                  chat.environment === 'test'
                    ? 'bg-white text-[#B45309] shadow-xs'
                    : 'text-slate-600 hover:text-[#0F172A]'
                }`}
              >
                Test URL
              </button>
            </div>
          </div>

          {/* Messages List */}
          <div
            role="log"
            aria-live="polite"
            className="flex-1 overflow-y-auto px-4 py-4 space-y-3.5 bg-[#F8FAFC]"
          >
            {chat.messages.length === 0 && !chat.isSending ? (
              <div className="py-4 space-y-3">
                <p className="text-xs text-slate-600 leading-relaxed">
                  Tanyakan apa saja seputar pengurangan sampah plastik, jejak karbon, atau uji
                  respons webhook n8n Anda langsung dari sini.
                </p>
                <div className="space-y-2">
                  {CHAT_STARTER_PROMPTS.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => void chat.sendMessage(prompt)}
                      className="w-full text-left px-3 py-2.5 text-xs text-slate-700 bg-white border border-slate-200 hover:border-[#14532D] rounded-md transition-colors cursor-pointer leading-snug"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              chat.messages.map((msg) => {
                const isUser = msg.role === 'user';
                return (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
                  >
                    <div
                      className={`max-w-[86%] px-3.5 py-2.5 rounded-lg text-xs sm:text-sm leading-relaxed whitespace-pre-wrap break-words ${
                        isUser
                          ? 'bg-[#14532D] text-white'
                          : 'bg-white border border-slate-200 text-[#0F172A]'
                      }`}
                    >
                      {msg.text}
                    </div>
                    <span className="mt-1 text-[10px] font-mono tabular-nums text-slate-400">
                      {isUser ? 'Anda' : 'Bot'} · {formatClockTime(msg.timestamp)}
                    </span>
                  </div>
                );
              })
            )}

            {chat.isSending ? (
              <div className="flex items-start">
                <div className="px-3.5 py-2.5 rounded-lg bg-white border border-slate-200 text-xs text-slate-600 flex items-center gap-2">
                  <span>Sedang mengetik...</span>
                  <span className="inline-flex items-center gap-1" aria-hidden="true">
                    <span className="w-1 h-1 rounded-full bg-slate-400 animate-bounce [animation-delay:-0.2s]" />
                    <span className="w-1 h-1 rounded-full bg-slate-400 animate-bounce [animation-delay:-0.1s]" />
                    <span className="w-1 h-1 rounded-full bg-slate-400 animate-bounce" />
                  </span>
                </div>
              </div>
            ) : null}

            {chat.errorState ? (
              <div
                role="alert"
                className="p-3 rounded-md bg-red-50 border border-[#991B1B]/25 text-xs text-[#991B1B] space-y-2"
              >
                <div className="flex items-start gap-2">
                  <AlertTriangle className="w-3.5 h-3.5 mt-0.5 shrink-0" aria-hidden="true" />
                  <div>
                    <p className="font-semibold">{chat.errorState.title}</p>
                    <p className="mt-0.5 text-[11px] leading-relaxed text-red-900">
                      {chat.errorState.detail}
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-1.5 pt-1">
                  <button
                    type="button"
                    onClick={() =>
                      void chat.sendMessage(chat.errorState!.failedText, { skipUserBubble: true })
                    }
                    className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium text-white bg-[#991B1B] hover:bg-[#7F1D1D] rounded cursor-pointer"
                  >
                    <RefreshCw className="w-3 h-3" aria-hidden="true" />
                    <span>Coba Lagi</span>
                  </button>
                  {chat.errorState.isLikelyCors ? (
                    <button
                      type="button"
                      onClick={chat.switchToProxyAndRetry}
                      className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium text-[#0F172A] bg-white border border-red-200 rounded cursor-pointer"
                    >
                      <Wrench className="w-3 h-3" aria-hidden="true" />
                      <span>Pakai Proxy</span>
                    </button>
                  ) : null}
                </div>
              </div>
            ) : null}

            <div ref={endRef} />
          </div>

          {/* Input Bar */}
          <form
            onSubmit={handleSubmit}
            className="p-3 bg-white border-t border-slate-200 flex items-center gap-2 shrink-0"
          >
            <label htmlFor="widget-chat-input" className="sr-only">
              Ketik pesan chatbot
            </label>
            <input
              id="widget-chat-input"
              ref={inputRef}
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Ketik pesan..."
              disabled={chat.isSending}
              className="flex-1 min-w-0 px-3 py-2 text-xs sm:text-sm text-[#0F172A] bg-[#F8FAFC] border border-slate-200 rounded-md focus:outline-none focus:border-[#14532D] disabled:opacity-60"
            />
            <button
              type="submit"
              disabled={chat.isSending || !inputValue.trim()}
              aria-label="Kirim pesan"
              className="inline-flex items-center justify-center w-9 h-9 text-white bg-[#14532D] hover:bg-[#166534] disabled:bg-slate-300 rounded-md transition-colors cursor-pointer disabled:cursor-not-allowed shrink-0"
            >
              <SendHorizontal className="w-4 h-4" aria-hidden="true" />
            </button>
          </form>
        </section>
      ) : null}

      {/* Compact Launcher Button */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-label={open ? 'Tutup chatbot' : 'Buka chatbot'}
        className="inline-flex items-center gap-2 px-4 py-3 text-sm font-medium text-white bg-[#14532D] hover:bg-[#166534] rounded-md shadow-lg transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#14532D]"
      >
        {open ? (
          <>
            <X className="w-4 h-4" aria-hidden="true" />
            <span>Tutup Chat</span>
          </>
        ) : (
          <>
            <MessageSquare className="w-4 h-4" aria-hidden="true" />
            <span>Chatbot</span>
          </>
        )}
      </button>
    </div>
  );
}
