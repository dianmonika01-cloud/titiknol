import { useEffect, useMemo, useState } from 'react';

export const N8N_WEBHOOK_URLS = {
  production:
    'https://otomasi-n8n.a9nfic.easypanel.host/webhook/db823047-58ed-4560-a3e1-e5e46e7efddc',
  test: 'https://otomasi-n8n.a9nfic.easypanel.host/webhook-test/db823047-58ed-4560-a3e1-e5e46e7efddc',
} as const;

export type WebhookEnvironment = keyof typeof N8N_WEBHOOK_URLS;
export type ConnectionMode = 'direct' | 'proxy';

export interface ChatMessage {
  id: string;
  role: 'user' | 'bot';
  text: string;
  timestamp: string;
  matchedKey?: string;
}

export interface DebugLogEntry {
  id: string;
  timestamp: string;
  environment: WebhookEnvironment;
  mode: ConnectionMode;
  status: number | 'NETWORK/CORS' | 'TIMEOUT';
  ok: boolean;
  latencyMs: number;
  payload: Record<string, string>;
  responsePreview: string;
  matchedKey?: string;
  errorDetail?: string;
}

export interface ChatErrorState {
  title: string;
  detail: string;
  isLikelyCors: boolean;
  failedText: string;
}

const SESSION_STORAGE_KEY = 'jejaknol_n8n_chat_session_v2';

const RESPONSE_KEYS = [
  'output',
  'text',
  'reply',
  'message',
  'response',
  'answer',
  'content',
  'result',
];

export const CHAT_STARTER_PROMPTS = [
  'Halo, apa saja yang bisa kamu bantu hari ini?',
  'Bisa jelaskan informasi atau produk yang tersedia?',
  'Bagaimana cara pemesanan atau konsultasi lebih lanjut?',
];

function generateSessionId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `sess-${crypto.randomUUID()}`;
  }
  return `sess-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export function formatClockTime(iso: string): string {
  try {
    return new Intl.DateTimeFormat('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(iso));
  } catch {
    return '';
  }
}

function extractTextFromObject(
  value: unknown,
  depth = 0
): { text: string; matchedKey: string } | null {
  if (depth > 4 || value === null || value === undefined) return null;

  if (typeof value === 'string') {
    const trimmed = value.trim();
    return trimmed ? { text: trimmed, matchedKey: 'string' } : null;
  }

  if (Array.isArray(value)) {
    const parts: string[] = [];
    let firstKey = 'array';
    for (const item of value) {
      const found = extractTextFromObject(item, depth + 1);
      if (found) {
        if (parts.length === 0) firstKey = `array[].${found.matchedKey}`;
        parts.push(found.text);
      }
    }
    if (parts.length > 0) {
      return { text: parts.join('\n\n'), matchedKey: firstKey };
    }
    return null;
  }

  if (typeof value === 'object') {
    const record = value as Record<string, unknown>;

    for (const key of RESPONSE_KEYS) {
      const candidate = record[key];
      if (typeof candidate === 'string' && candidate.trim()) {
        return { text: candidate.trim(), matchedKey: key };
      }
    }

    const entries = Object.entries(record);
    for (const [k, v] of entries) {
      if (RESPONSE_KEYS.includes(k.toLowerCase()) && typeof v === 'string' && v.trim()) {
        return { text: v.trim(), matchedKey: k };
      }
    }

    for (const wrapperKey of ['json', 'data', 'body', 'payload']) {
      if (record[wrapperKey] !== undefined) {
        const nested = extractTextFromObject(record[wrapperKey], depth + 1);
        if (nested) {
          return {
            text: nested.text,
            matchedKey: `${wrapperKey}.${nested.matchedKey}`,
          };
        }
      }
    }

    for (const [k, v] of entries) {
      if (typeof v === 'string' && v.trim()) {
        return { text: v.trim(), matchedKey: k };
      }
    }
  }

  return null;
}

function parseN8nResponse(rawText: string): { text: string; matchedKey: string } {
  const trimmed = rawText.trim();
  if (!trimmed) {
    return {
      text: 'Webhook merespons dengan status sukses, namun isi balasan kosong.',
      matchedKey: 'empty',
    };
  }

  try {
    const parsed: unknown = JSON.parse(trimmed);
    const extracted = extractTextFromObject(parsed);
    if (extracted) {
      return extracted;
    }
    return {
      text: JSON.stringify(parsed, null, 2),
      matchedKey: 'raw-json',
    };
  } catch {
    if (trimmed.includes('\n') && trimmed.startsWith('{')) {
      const lines = trimmed
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean);
      const chunks: string[] = [];
      let isNdjson = true;

      for (const line of lines) {
        try {
          const obj = JSON.parse(line) as Record<string, unknown>;
          if (typeof obj.content === 'string') {
            chunks.push(obj.content);
          } else if (typeof obj.output === 'string') {
            chunks.push(obj.output);
          } else if (typeof obj.text === 'string') {
            chunks.push(obj.text);
          }
        } catch {
          isNdjson = false;
          break;
        }
      }

      if (isNdjson && chunks.length > 0) {
        return { text: chunks.join(''), matchedKey: 'ndjson.content' };
      }
    }

    return { text: trimmed, matchedKey: 'plain-text' };
  }
}

function sanitizeKeyName(raw: string, fallback: string): string {
  const trimmed = raw.trim();
  return /^[A-Za-z_][A-Za-z0-9_-]{0,39}$/.test(trimmed) ? trimmed : fallback;
}

export function useN8nChat() {
  const [environment, setEnvironment] = useState<WebhookEnvironment>('production');
  const [connectionMode, setConnectionMode] = useState<ConnectionMode>('direct');
  const [inputKey, setInputKey] = useState('message');
  const [sessionKey, setSessionKey] = useState('sessionId');
  const [includeSessionId, setIncludeSessionId] = useState(true);

  const [sessionId, setSessionId] = useState<string>(() => {
    try {
      const saved = sessionStorage.getItem(SESSION_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as { sessionId?: string };
        if (parsed.sessionId) return parsed.sessionId;
      }
    } catch {
      // Ignore storage access errors
    }
    return generateSessionId();
  });

  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    try {
      const saved = sessionStorage.getItem(SESSION_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as { messages?: ChatMessage[] };
        if (Array.isArray(parsed.messages)) return parsed.messages;
      }
    } catch {
      // Ignore storage access errors
    }
    return [];
  });

  const [isSending, setIsSending] = useState(false);
  const [errorState, setErrorState] = useState<ChatErrorState | null>(null);
  const [logs, setLogs] = useState<DebugLogEntry[]>([]);

  useEffect(() => {
    try {
      sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify({ sessionId, messages }));
    } catch {
      // Ignore storage errors
    }
  }, [sessionId, messages]);

  const effectiveInputKey = sanitizeKeyName(inputKey, 'message');
  const effectiveSessionKey = sanitizeKeyName(sessionKey, 'sessionId');
  const activeWebhookUrl = N8N_WEBHOOK_URLS[environment];

  const buildPayload = (messageText: string): Record<string, string> => {
    const obj: Record<string, string> = {
      [effectiveInputKey]: messageText,
    };
    if (includeSessionId) {
      obj[effectiveSessionKey] = sessionId;
    }
    return obj;
  };

  const appendLog = (entry: DebugLogEntry) => {
    setLogs((prev) => [entry, ...prev].slice(0, 25));
  };

  const sendMessage = async (
    rawMessage: string,
    options?: {
      overrideMode?: ConnectionMode;
      overrideEnv?: WebhookEnvironment;
      skipUserBubble?: boolean;
    }
  ) => {
    const text = rawMessage.trim();
    if (!text || isSending) return;

    const modeToUse = options?.overrideMode ?? connectionMode;
    const envToUse = options?.overrideEnv ?? environment;
    const urlToUse = N8N_WEBHOOK_URLS[envToUse];

    setErrorState(null);
    setIsSending(true);

    if (!options?.skipUserBubble) {
      const userMsg: ChatMessage = {
        id: `u-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        role: 'user',
        text,
        timestamp: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, userMsg]);
    }

    const payload = buildPayload(text);
    const startedAt = performance.now();

    try {
      let ok = false;
      let status = 0;
      let statusText = '';
      let rawResponseText = '';

      if (modeToUse === 'direct') {
        const res = await fetch(urlToUse, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json, text/plain, */*',
          },
          body: JSON.stringify(payload),
          signal: AbortSignal.timeout(30000),
        });
        ok = res.ok;
        status = res.status;
        statusText = res.statusText;
        rawResponseText = await res.text();
      } else {
        const res = await fetch('/api/n8n-chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            message: text,
            sessionId,
            inputKey: effectiveInputKey,
            sessionKey: effectiveSessionKey,
            includeSessionId,
            environment: envToUse,
          }),
          signal: AbortSignal.timeout(32000),
        });
        const data = (await res.json()) as {
          ok?: boolean;
          status?: number;
          statusText?: string;
          rawText?: string;
          error?: string;
        };
        ok = Boolean(data.ok);
        status = data.status ?? res.status;
        statusText = data.statusText ?? res.statusText;
        rawResponseText = data.rawText ?? data.error ?? '';
      }

      const latencyMs = Math.round(performance.now() - startedAt);

      if (!ok) {
        const snippet = rawResponseText.trim().slice(0, 260);
        const testHint =
          envToUse === 'test' && status === 404
            ? ' Untuk URL Test n8n, pastikan Anda sudah menekan tombol "Execute Workflow" / "Listen for Test Event" di editor n8n sebelum mengirim pesan.'
            : ' Pastikan workflow n8n dalam status Active dan menerima POST JSON.';

        const detailMsg = snippet
          ? `Webhook (${envToUse}) merespons HTTP ${status} ${statusText}. Detail: ${snippet}`
          : `Webhook (${envToUse}) merespons HTTP ${status} ${statusText}.${testHint}`;

        setErrorState({
          title: `Permintaan gagal (HTTP ${status})`,
          detail: detailMsg,
          isLikelyCors: false,
          failedText: text,
        });

        appendLog({
          id: `log-${Date.now()}`,
          timestamp: new Date().toISOString(),
          environment: envToUse,
          mode: modeToUse,
          status,
          ok: false,
          latencyMs,
          payload,
          responsePreview: snippet || '(Respons kosong)',
          errorDetail: detailMsg,
        });
        return;
      }

      const parsed = parseN8nResponse(rawResponseText);

      const botMsg: ChatMessage = {
        id: `b-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        role: 'bot',
        text: parsed.text,
        timestamp: new Date().toISOString(),
        matchedKey: parsed.matchedKey,
      };
      setMessages((prev) => [...prev, botMsg]);

      appendLog({
        id: `log-${Date.now()}`,
        timestamp: new Date().toISOString(),
        environment: envToUse,
        mode: modeToUse,
        status,
        ok: true,
        latencyMs,
        payload,
        responsePreview: rawResponseText.slice(0, 320),
        matchedKey: parsed.matchedKey,
      });
    } catch (err) {
      const latencyMs = Math.round(performance.now() - startedAt);
      const isTimeout =
        err instanceof DOMException && (err.name === 'TimeoutError' || err.name === 'AbortError');
      const isLikelyCors = modeToUse === 'direct' && !isTimeout;
      const errMessage = err instanceof Error ? err.message : 'Kegagalan jaringan tidak diketahui';

      const detail = isTimeout
        ? 'Webhook n8n tidak merespons dalam 30 detik. Periksa waktu eksekusi workflow di n8n.'
        : isLikelyCors
          ? 'Browser gagal membaca respons dari webhook n8n (kemungkinan besar diblokir kebijakan CORS di n8n atau jaringan terputus). Anda dapat mengaktifkan Mode Proxy Server di bawah untuk meneruskan permintaan secara aman.'
          : `Gagal terhubung ke server: ${errMessage}`;

      setErrorState({
        title: isTimeout
          ? 'Waktu permintaan habis (Timeout)'
          : isLikelyCors
            ? 'Kegagalan Jaringan atau Blokir CORS'
            : 'Kegagalan Jaringan',
        detail,
        isLikelyCors,
        failedText: text,
      });

      appendLog({
        id: `log-${Date.now()}`,
        timestamp: new Date().toISOString(),
        environment: envToUse,
        mode: modeToUse,
        status: isTimeout ? 'TIMEOUT' : 'NETWORK/CORS',
        ok: false,
        latencyMs,
        payload,
        responsePreview: '-',
        errorDetail: `${errMessage} — ${detail}`,
      });
    } finally {
      setIsSending(false);
    }
  };

  const resetSession = () => {
    setSessionId(generateSessionId());
    setMessages([]);
    setErrorState(null);
    try {
      sessionStorage.removeItem(SESSION_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  };

  const switchToProxyAndRetry = () => {
    const failedText = errorState?.failedText;
    setConnectionMode('proxy');
    if (failedText) {
      void sendMessage(failedText, { overrideMode: 'proxy', skipUserBubble: true });
    }
  };

  const clearLogs = () => setLogs([]);

  const errorCount = useMemo(() => logs.filter((l) => !l.ok).length, [logs]);

  return {
    environment,
    setEnvironment,
    connectionMode,
    setConnectionMode,
    activeWebhookUrl,
    inputKey,
    setInputKey,
    sessionKey,
    setSessionKey,
    includeSessionId,
    setIncludeSessionId,
    effectiveInputKey,
    effectiveSessionKey,
    sessionId,
    messages,
    isSending,
    errorState,
    setErrorState,
    logs,
    errorCount,
    buildPayload,
    sendMessage,
    resetSession,
    switchToProxyAndRetry,
    clearLogs,
  };
}

export type N8nChatController = ReturnType<typeof useN8nChat>;
