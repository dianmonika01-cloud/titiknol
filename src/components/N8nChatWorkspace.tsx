import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Bot,
  Check,
  Copy,
  RefreshCw,
  RotateCcw,
  SendHorizontal,
  Settings2,
  Trash2,
  User,
  Wrench,
  X,
} from 'lucide-react';
import {
  CHAT_STARTER_PROMPTS,
  N8N_WEBHOOK_URLS,
  formatClockTime,
  type N8nChatController,
} from '../hooks/useN8nChat';

interface N8nChatWorkspaceProps {
  chat: N8nChatController;
}

export function N8nChatWorkspace({ chat }: N8nChatWorkspaceProps) {
  const [inputValue, setInputValue] = useState('');
  const [showDebugPanel, setShowDebugPanel] = useState(false);
  const [copiedSession, setCopiedSession] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chat.messages, chat.isSending, chat.errorState]);

  const previewPayload = useMemo(
    () => chat.buildPayload(inputValue.trim() || 'Halo, ini pesan contoh'),
    [chat, inputValue]
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const text = inputValue.trim();
    if (!text || chat.isSending) return;
    setInputValue('');
    void chat.sendMessage(text);
    textareaRef.current?.focus();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      const text = inputValue.trim();
      if (!text || chat.isSending) return;
      setInputValue('');
      void chat.sendMessage(text);
    }
  };

  const handleCopySession = async () => {
    try {
      await navigator.clipboard.writeText(chat.sessionId);
      setCopiedSession(true);
      setTimeout(() => setCopiedSession(false), 1800);
    } catch {
      setCopiedSession(false);
    }
  };

  return (
    <section
      aria-label="Workspace chat webhook n8n"
      className="py-8 lg:py-10 bg-[#F8FAFC] min-h-[calc(100vh-4rem)] flex flex-col"
    >
      <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 flex-1 flex flex-col">
        {/* Top Context Strip & Controls */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-5 border-b border-slate-200">
          <div>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
              <span className="font-medium text-[#14532D]">Chatbot Webhook n8n</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">
                Env: {chat.environment === 'production' ? 'Production' : 'Test URL'}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">
                Mode: {chat.connectionMode === 'direct' ? 'POST Langsung' : 'Proxy Server'}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">Sesi: {chat.sessionId.slice(0, 14)}…</span>
            </div>
            <h1 className="mt-1.5 font-serif text-2xl sm:text-3xl font-medium text-[#0F172A] tracking-tight">
              Chat Interaktif Asisten n8n
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {/* Production / Test URL Switcher */}
            <div className="inline-flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg">
              <button
                type="button"
                onClick={() => chat.setEnvironment('production')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                  chat.environment === 'production'
                    ? 'bg-white text-[#14532D] shadow-sm'
                    : 'text-slate-600 hover:text-[#0F172A]'
                }`}
              >
                Production URL
              </button>
              <button
                type="button"
                onClick={() => chat.setEnvironment('test')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                  chat.environment === 'test'
                    ? 'bg-white text-[#B45309] shadow-sm'
                    : 'text-slate-600 hover:text-[#0F172A]'
                }`}
              >
                Test URL
              </button>
            </div>

            <button
              type="button"
              onClick={() => setShowDebugPanel((prev) => !prev)}
              aria-expanded={showDebugPanel}
              className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                showDebugPanel
                  ? 'bg-[#0F172A] text-white border-[#0F172A]'
                  : 'bg-white text-[#0F172A] border-slate-200 hover:bg-slate-100'
              }`}
            >
              <Settings2 className="w-4 h-4" aria-hidden="true" />
              <span>
                Pengaturan &amp; Debug{chat.errorCount > 0 ? ` (${chat.errorCount} error)` : ''}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                chat.resetSession();
                setInputValue('');
                textareaRef.current?.focus();
              }}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-xs sm:text-sm font-medium text-[#0F172A] bg-white border border-slate-200 hover:bg-slate-100 rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span>Sesi Baru</span>
            </button>
          </div>
        </div>

        {/* Main Responsive Grid: Chat Stage + Optional Debug/Settings Panel */}
        <div className="mt-6 flex-1 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Primary Chat Container */}
          <div
            className={`${
              showDebugPanel ? 'lg:col-span-7 xl:col-span-8' : 'lg:col-span-12'
            } bg-white border border-slate-200 rounded-lg flex flex-col min-h-[560px] max-h-[calc(100vh-13.5rem)] overflow-hidden`}
          >
            {/* Conversation History Viewport */}
            <div
              role="log"
              aria-live="polite"
              aria-label="Riwayat percakapan"
              className="flex-1 overflow-y-auto px-4 sm:px-6 py-6 space-y-5 bg-[#F8FAFC]/50"
            >
              {chat.messages.length === 0 && !chat.isSending ? (
                <div className="h-full flex flex-col items-center justify-center text-center max-w-xl mx-auto py-8">
                  <div className="w-11 h-11 rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center text-[#14532D]">
                    <Bot className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <h2 className="mt-4 font-serif text-xl sm:text-2xl font-medium text-[#0F172A]">
                    Mulai Percakapan dengan Chatbot n8n
                  </h2>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                    Saat ini mengarah ke{' '}
                    <span className="font-semibold text-[#0F172A]">
                      {chat.environment === 'production' ? 'Production URL' : 'Test URL'}
                    </span>{' '}
                    melalui <span className="font-mono">POST JSON</span> dengan key{' '}
                    <span className="font-mono">{chat.effectiveInputKey}</span> dan{' '}
                    <span className="font-mono">{chat.effectiveSessionKey}</span>.
                  </p>

                  <div className="mt-6 w-full grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-left">
                    {CHAT_STARTER_PROMPTS.map((prompt) => (
                      <button
                        key={prompt}
                        type="button"
                        onClick={() => void chat.sendMessage(prompt)}
                        className="p-3.5 text-xs text-slate-700 bg-white border border-slate-200 hover:border-[#14532D] hover:text-[#0F172A] rounded-md transition-colors cursor-pointer leading-relaxed"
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
                      className={`flex items-end gap-2.5 ${isUser ? 'justify-end' : 'justify-start'}`}
                    >
                      {!isUser && (
                        <div
                          className="w-8 h-8 rounded-md bg-slate-100 border border-slate-200 flex items-center justify-center text-[#14532D] shrink-0"
                          aria-hidden="true"
                        >
                          <Bot className="w-4 h-4" />
                        </div>
                      )}

                      <div
                        className={`max-w-[85%] sm:max-w-[74%] flex flex-col ${
                          isUser ? 'items-end' : 'items-start'
                        }`}
                      >
                        <div
                          className={`px-4 py-3 rounded-lg text-sm leading-relaxed whitespace-pre-wrap break-words ${
                            isUser
                              ? 'bg-[#14532D] text-white'
                              : 'bg-white border border-slate-200 text-[#0F172A]'
                          }`}
                        >
                          {msg.text}
                        </div>
                        <div className="mt-1.5 flex items-center gap-2 text-[11px] text-slate-500">
                          <span>{isUser ? 'Anda' : 'Asisten'}</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono tabular-nums">
                            {formatClockTime(msg.timestamp)}
                          </span>
                          {!isUser && showDebugPanel && msg.matchedKey ? (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="font-mono text-slate-400">
                                key: {msg.matchedKey}
                              </span>
                            </>
                          ) : null}
                        </div>
                      </div>

                      {isUser && (
                        <div
                          className="w-8 h-8 rounded-md bg-[#14532D]/10 border border-[#14532D]/20 flex items-center justify-center text-[#14532D] shrink-0"
                          aria-hidden="true"
                        >
                          <User className="w-4 h-4" />
                        </div>
                      )}
                    </div>
                  );
                })
              )}

              {/* Active Typing Indicator */}
              {chat.isSending ? (
                <div className="flex items-end gap-2.5 justify-start">
                  <div
                    className="w-8 h-8 rounded-md bg-slate-100 border border-slate-200 flex items-center justify-center text-[#14532D] shrink-0"
                    aria-hidden="true"
                  >
                    <Bot className="w-4 h-4" />
                  </div>
                  <div className="px-4 py-3 rounded-lg bg-white border border-slate-200 text-sm text-slate-600 flex items-center gap-2.5">
                    <span>Sedang mengetik...</span>
                    <span className="inline-flex items-center gap-1" aria-hidden="true">
                      <span className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-bounce [animation-delay:-0.2s]" />
                      <span className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-bounce [animation-delay:-0.1s]" />
                      <span className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-bounce" />
                    </span>
                  </div>
                </div>
              ) : null}

              {/* Inline Actionable Error Banner */}
              {chat.errorState ? (
                <div
                  role="alert"
                  className="p-4 rounded-lg bg-red-50/90 border border-[#991B1B]/25 text-sm text-[#991B1B]"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-2.5">
                      <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
                      <div>
                        <p className="font-semibold">{chat.errorState.title}</p>
                        <p className="mt-1 text-xs text-red-900/90 leading-relaxed">
                          {chat.errorState.detail}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => chat.setErrorState(null)}
                      aria-label="Tutup pesan error"
                      className="p-1 text-red-800 hover:bg-red-100 rounded cursor-pointer"
                    >
                      <X className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>

                  <div className="mt-3 pt-3 border-t border-red-200/80 flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        void chat.sendMessage(chat.errorState!.failedText, { skipUserBubble: true })
                      }
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-[#991B1B] hover:bg-[#7F1D1D] rounded-md transition-colors cursor-pointer"
                    >
                      <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Kirim Ulang</span>
                    </button>

                    {chat.errorState.isLikelyCors ? (
                      <button
                        type="button"
                        onClick={chat.switchToProxyAndRetry}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#0F172A] bg-white border border-red-200 hover:bg-red-100/50 rounded-md transition-colors cursor-pointer"
                      >
                        <Wrench className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Coba via Proxy Server (Anti-CORS)</span>
                      </button>
                    ) : null}

                    {!showDebugPanel ? (
                      <button
                        type="button"
                        onClick={() => setShowDebugPanel(true)}
                        className="px-3 py-1.5 text-xs font-medium text-red-900 underline underline-offset-2 cursor-pointer"
                      >
                        Lihat Log Debug
                      </button>
                    ) : null}
                  </div>
                </div>
              ) : null}

              <div ref={messagesEndRef} />
            </div>

            {/* Bottom Input Composer */}
            <form
              onSubmit={handleSubmit}
              className="p-4 bg-white border-t border-slate-200 flex items-end gap-3"
            >
              <label htmlFor="chat-message-input" className="sr-only">
                Ketik pesan untuk chatbot n8n
              </label>
              <textarea
                id="chat-message-input"
                ref={textareaRef}
                rows={1}
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ketik pesan Anda... (Enter untuk kirim, Shift+Enter baris baru)"
                disabled={chat.isSending}
                className="flex-1 resize-none min-h-[44px] max-h-36 px-3.5 py-2.5 text-sm text-[#0F172A] bg-[#F8FAFC] border border-slate-200 rounded-md focus:outline-none focus:border-[#14532D] focus:ring-2 focus:ring-[#14532D]/15 disabled:opacity-60"
              />
              <button
                type="submit"
                disabled={chat.isSending || !inputValue.trim()}
                className="inline-flex items-center justify-center gap-2 h-[44px] px-5 text-sm font-medium text-white bg-[#14532D] hover:bg-[#166534] disabled:bg-slate-300 disabled:text-slate-500 rounded-md transition-colors cursor-pointer disabled:cursor-not-allowed whitespace-nowrap shrink-0"
              >
                <span>Kirim</span>
                <SendHorizontal className="w-4 h-4" aria-hidden="true" />
              </button>
            </form>
          </div>

          {/* Optional Debug & Payload Configuration Panel */}
          {showDebugPanel ? (
            <aside
              aria-label="Pengaturan payload dan log debug webhook n8n"
              className="lg:col-span-5 xl:col-span-4 bg-white border border-slate-200 rounded-lg p-5 flex flex-col max-h-[calc(100vh-13.5rem)] overflow-y-auto space-y-6"
            >
              <div className="flex items-center justify-between pb-3 border-b border-slate-200">
                <div>
                  <h2 className="text-sm font-semibold text-[#0F172A]">
                    Pengaturan &amp; Debug Webhook n8n
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Pilih URL Production/Test, atur payload, atau cek log error.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowDebugPanel(false)}
                  aria-label="Tutup panel debug"
                  className="p-1.5 text-slate-500 hover:text-[#0F172A] hover:bg-slate-100 rounded-md cursor-pointer"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>

              {/* Endpoint & Transport Mode */}
              <div className="space-y-3">
                <div>
                  <p className="text-xs font-semibold text-slate-700 mb-1.5">
                    Pilih Endpoint Webhook
                  </p>
                  <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-lg">
                    <button
                      type="button"
                      onClick={() => chat.setEnvironment('production')}
                      className={`py-1.5 px-2 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                        chat.environment === 'production'
                          ? 'bg-white text-[#14532D] shadow-sm'
                          : 'text-slate-600 hover:text-[#0F172A]'
                      }`}
                    >
                      Production
                    </button>
                    <button
                      type="button"
                      onClick={() => chat.setEnvironment('test')}
                      className={`py-1.5 px-2 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                        chat.environment === 'test'
                          ? 'bg-white text-[#B45309] shadow-sm'
                          : 'text-slate-600 hover:text-[#0F172A]'
                      }`}
                    >
                      Test URL
                    </button>
                  </div>
                  <p className="mt-2 p-2.5 rounded-md bg-slate-50 border border-slate-200 font-mono text-[11px] text-slate-600 break-all">
                    {N8N_WEBHOOK_URLS[chat.environment]}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-semibold text-slate-700 mb-1.5">Metode Pengiriman</p>
                  <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-lg">
                    <button
                      type="button"
                      onClick={() => chat.setConnectionMode('direct')}
                      className={`py-1.5 px-2 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                        chat.connectionMode === 'direct'
                          ? 'bg-white text-[#0F172A] shadow-sm'
                          : 'text-slate-600 hover:text-[#0F172A]'
                      }`}
                    >
                      Browser POST
                    </button>
                    <button
                      type="button"
                      onClick={() => chat.setConnectionMode('proxy')}
                      className={`py-1.5 px-2 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                        chat.connectionMode === 'proxy'
                          ? 'bg-white text-[#0F172A] shadow-sm'
                          : 'text-slate-600 hover:text-[#0F172A]'
                      }`}
                    >
                      Proxy Anti-CORS
                    </button>
                  </div>
                </div>
              </div>

              {/* Payload Key Customization */}
              <div className="pt-4 border-t border-slate-200 space-y-3.5">
                <p className="text-xs font-semibold text-slate-700">Kustomisasi Key Payload JSON</p>

                <div>
                  <label htmlFor="cfg-input-key" className="block text-xs text-slate-600 mb-1">
                    Nama key pesan user
                  </label>
                  <input
                    id="cfg-input-key"
                    type="text"
                    value={chat.inputKey}
                    onChange={(e) => chat.setInputKey(e.target.value)}
                    placeholder="message"
                    className="w-full px-3 py-1.5 text-xs font-mono text-[#0F172A] bg-slate-50 border border-slate-200 rounded-md focus:outline-none focus:border-[#14532D]"
                  />
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {['message', 'chatInput', 'prompt', 'text'].map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => chat.setInputKey(preset)}
                        className={`px-2 py-0.5 text-[11px] font-mono rounded border cursor-pointer ${
                          chat.inputKey === preset
                            ? 'bg-slate-900 text-white border-slate-900'
                            : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        {preset}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label htmlFor="cfg-session-key" className="text-xs text-slate-600">
                      Nama key ID sesi
                    </label>
                    <label className="inline-flex items-center gap-1.5 text-[11px] text-slate-600 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={chat.includeSessionId}
                        onChange={(e) => chat.setIncludeSessionId(e.target.checked)}
                        className="accent-[#14532D]"
                      />
                      Sertakan
                    </label>
                  </div>
                  <input
                    id="cfg-session-key"
                    type="text"
                    value={chat.sessionKey}
                    disabled={!chat.includeSessionId}
                    onChange={(e) => chat.setSessionKey(e.target.value)}
                    placeholder="sessionId"
                    className="w-full px-3 py-1.5 text-xs font-mono text-[#0F172A] bg-slate-50 border border-slate-200 rounded-md focus:outline-none focus:border-[#14532D] disabled:opacity-50"
                  />
                </div>

                {/* Active Session ID with Copy */}
                <div className="flex items-center justify-between gap-2 text-xs bg-slate-50 border border-slate-200 rounded-md px-3 py-2">
                  <span className="font-mono text-[11px] text-slate-600 truncate">
                    {chat.sessionId}
                  </span>
                  <button
                    type="button"
                    onClick={handleCopySession}
                    className="inline-flex items-center gap-1 text-[11px] font-medium text-[#14532D] hover:underline shrink-0 cursor-pointer"
                  >
                    {copiedSession ? (
                      <>
                        <Check className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Tersalin</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Salin ID</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Live Payload Preview */}
                <div>
                  <p className="text-[11px] font-medium text-slate-500 mb-1">
                    Pratinjau Body JSON POST
                  </p>
                  <pre className="p-2.5 rounded-md bg-[#0F172A] text-slate-100 font-mono text-[11px] overflow-x-auto leading-relaxed">
                    {JSON.stringify(previewPayload, null, 2)}
                  </pre>
                </div>

                <button
                  type="button"
                  disabled={chat.isSending}
                  onClick={() => void chat.sendMessage('Halo, ini tes ping koneksi webhook n8n.')}
                  className="w-full py-2 px-3 text-xs font-medium text-white bg-[#0F172A] hover:bg-slate-800 disabled:opacity-50 rounded-md transition-colors cursor-pointer"
                >
                  Kirim Pesan Uji ({chat.environment === 'production' ? 'Production' : 'Test'})
                </button>
              </div>

              {/* Request & Error Logs */}
              <div className="pt-4 border-t border-slate-200 flex-1 flex flex-col min-h-[160px]">
                <div className="flex items-center justify-between mb-3">
                  <p className="text-xs font-semibold text-slate-700">
                    Log Permintaan &amp; Error ({chat.logs.length})
                  </p>
                  {chat.logs.length > 0 ? (
                    <button
                      type="button"
                      onClick={chat.clearLogs}
                      className="inline-flex items-center gap-1 text-[11px] text-slate-500 hover:text-[#991B1B] cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" aria-hidden="true" />
                      <span>Bersihkan</span>
                    </button>
                  ) : null}
                </div>

                {chat.logs.length === 0 ? (
                  <p className="text-xs text-slate-500 py-4 text-center bg-slate-50 rounded-md border border-slate-200/70">
                    Belum ada log. Kirim pesan untuk melihat status HTTP, waktu respons, dan isi
                    mentah dari n8n.
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {chat.logs.map((entry) => (
                      <div
                        key={entry.id}
                        className="p-3 rounded-md border border-slate-200 bg-slate-50/70 text-[11px] space-y-1.5"
                      >
                        <div className="flex items-center justify-between gap-2 font-mono tabular-nums">
                          <span
                            className={`font-semibold ${
                              entry.ok ? 'text-[#14532D]' : 'text-[#991B1B]'
                            }`}
                          >
                            {entry.ok ? `OK ${entry.status}` : `ERR ${entry.status}`}
                          </span>
                          <span className="text-slate-500">
                            {entry.environment === 'production' ? 'Prod' : 'Test'} ·{' '}
                            {entry.mode === 'direct' ? 'Direct' : 'Proxy'} · {entry.latencyMs}ms ·{' '}
                            {formatClockTime(entry.timestamp)}
                          </span>
                        </div>
                        {entry.matchedKey ? (
                          <p className="font-mono text-slate-600">
                            Key terdeteksi: <strong>{entry.matchedKey}</strong>
                          </p>
                        ) : null}
                        {entry.errorDetail ? (
                          <p className="text-[#991B1B] leading-relaxed break-words">
                            {entry.errorDetail}
                          </p>
                        ) : (
                          <p className="font-mono text-slate-600 break-all line-clamp-3">
                            {entry.responsePreview}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </aside>
          ) : null}
        </div>
      </div>
    </section>
  );
}
