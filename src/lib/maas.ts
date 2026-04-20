// ⚠️  API key is embedded in the JS bundle (Vite VITE_ vars).
//    This is acceptable for local testing only.
//    For production, proxy calls through a backend server.

import { config } from './config'

export type MessageRole = 'system' | 'user' | 'assistant'

export interface Message {
  role: MessageRole
  content: string
}

export interface ChatOptions {
  model?: string
  messages: Message[]
  onChunk?: (chunk: string) => void
  signal?: AbortSignal
}

function friendlyError(status: number, raw: string): string {
  if (status === 401) return 'API anahtarı geçersiz veya eksik. .env.local dosyasını kontrol edin.'
  if (status === 403) return 'Bu modele erişim yetkiniz yok. Aboneliğinizi kontrol edin.'
  if (status === 404) return 'Model bulunamadı. MaaS panelinden aboneliğinizi kontrol edin.'
  if (status === 429) return 'İstek limiti aşıldı. Lütfen birkaç saniye bekleyin.'
  return raw || `HTTP ${status} hatası oluştu.`
}

export async function chat({
  model = 'deepseek-v3.2',
  messages,
  onChunk,
  signal,
}: ChatOptions): Promise<string> {
  const isStreaming = Boolean(onChunk)

  const response = await fetch(`${config.baseUrl}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${config.apiKey}`,
    },
    body: JSON.stringify({ model, messages, stream: isStreaming }),
    signal,
  })

  if (!response.ok) {
    let raw = ''
    try {
      const body = await response.json()
      raw = body.error?.message ?? body.message ?? ''
    } catch {
      /* ignore */
    }
    throw new Error(friendlyError(response.status, raw))
  }

  if (!isStreaming) {
    const data = await response.json()
    return data.choices[0].message.content as string
  }

  // SSE streaming
  const reader = response.body!.getReader()
  const decoder = new TextDecoder()
  let fullText = ''
  let buffer = ''

  while (true) {
    const { done, value } = await reader.read()
    if (done) break
    buffer += decoder.decode(value, { stream: true })

    const lines = buffer.split('\n')
    buffer = lines.pop() ?? ''

    for (const line of lines) {
      if (!line.startsWith('data: ')) continue
      const data = line.slice(6).trim()
      if (data === '[DONE]') continue
      try {
        const parsed = JSON.parse(data)
        const delta = parsed.choices?.[0]?.delta?.content ?? ''
        if (delta) {
          fullText += delta
          onChunk!(delta)
        }
      } catch {
        /* skip malformed chunk */
      }
    }
  }

  return fullText
}
