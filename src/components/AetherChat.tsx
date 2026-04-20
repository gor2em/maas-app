import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Send,
  Plus,
  Trash2,
  Copy,
  Check,
  Bot,
  User,
  MessageSquare,
  Square,
  Sparkles,
} from 'lucide-react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { chat, Message } from '../lib/maas'
import { TEXT_MODELS, DEFAULT_CHAT_MODEL, type ModelInfo } from '../lib/models'

/* ─── Types ─── */
interface ConversationMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: Date
}

interface Conversation {
  id: string
  title: string
  messages: ConversationMessage[]
  createdAt: Date
}

/* ─── Helpers ─── */
function uid() {
  return Math.random().toString(36).slice(2, 10)
}

/* ─── Sub-components ─── */
function CopyBtn({ text }: { text: string }) {
  const [copied, setCopied] = useState(false)
  return (
    <button
      onClick={() => {
        navigator.clipboard.writeText(text)
        setCopied(true)
        setTimeout(() => setCopied(false), 2000)
      }}
      className="p-1.5 rounded-md text-slate-400 hover:text-slate-600 dark:text-gray-600 dark:hover:text-gray-300 hover:bg-slate-100 dark:hover:bg-gray-700 transition-all"
      title="Kopyala"
    >
      {copied ? <Check size={13} className="text-emerald-500" /> : <Copy size={13} />}
    </button>
  )
}

function TypingDots() {
  return (
    <div className="flex gap-1.5 items-center py-1">
      {[0, 1, 2].map((i) => (
        <motion.div
          key={i}
          className="w-2 h-2 bg-slate-300 dark:bg-gray-600 rounded-full"
          animate={{ y: [0, -5, 0] }}
          transition={{ duration: 0.7, delay: i * 0.15, repeat: Infinity }}
        />
      ))}
    </div>
  )
}

const SUGGESTIONS = [
  'React ile nasıl başlanır?',
  'Python ve JavaScript farkı nedir?',
  'Makine öğrenmesi nedir?',
  'Bir REST API nasıl tasarlanır?',
]

const SYSTEM_PROMPT: Message = {
  role: 'system',
  content:
    'You are a helpful, knowledgeable, and friendly assistant. Respond in the same language the user writes in. Use markdown formatting (code blocks, lists, headers) when it improves clarity.',
}

/* ─── Main Component ─── */
export default function AetherChat() {
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [activeId, setActiveId] = useState<string | null>(null)
  const [input, setInput] = useState('')
  const [streamingText, setStreamingText] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [selectedModel, setSelectedModel] = useState<ModelInfo>(TEXT_MODELS.find(m => m.id === DEFAULT_CHAT_MODEL) ?? TEXT_MODELS[0])
  const [showModelPicker, setShowModelPicker] = useState(false)
  const abortRef = useRef<AbortController | null>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const activeConv = conversations.find((c) => c.id === activeId) ?? null

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [activeConv?.messages.length, streamingText])

  function newConversation() {
    const conv: Conversation = {
      id: uid(),
      title: 'Yeni Sohbet',
      messages: [],
      createdAt: new Date(),
    }
    setConversations((prev) => [conv, ...prev])
    setActiveId(conv.id)
    setInput('')
  }

  function deleteConversation(id: string) {
    setConversations((prev) => prev.filter((c) => c.id !== id))
    if (activeId === id) setActiveId(null)
  }

  async function sendMessage(overrideInput?: string) {
    const text = (overrideInput ?? input).trim()
    if (!text || isLoading) return

    // Capture previous messages before any state updates
    let convId = activeId
    let prevMessages: ConversationMessage[] = []

    if (!convId) {
      const conv: Conversation = {
        id: uid(),
        title: text.slice(0, 42),
        messages: [],
        createdAt: new Date(),
      }
      setConversations((prev) => [conv, ...prev])
      convId = conv.id
      setActiveId(convId)
    } else {
      prevMessages = conversations.find((c) => c.id === convId)?.messages ?? []
    }

    const userMsg: ConversationMessage = {
      id: uid(),
      role: 'user',
      content: text,
      timestamp: new Date(),
    }

    const capturedConvId = convId

    setConversations((prev) =>
      prev.map((c) => {
        if (c.id !== capturedConvId) return c
        const title = c.messages.length === 0 ? text.slice(0, 42) : c.title
        return { ...c, title, messages: [...c.messages, userMsg] }
      }),
    )
    setInput('')
    setIsLoading(true)
    setStreamingText('')

    const controller = new AbortController()
    abortRef.current = controller

    const history: Message[] = [
      SYSTEM_PROMPT,
      ...prevMessages.map((m) => ({ role: m.role, content: m.content })),
      { role: 'user', content: text },
    ]

    try {
      let fullText = ''
      await chat({
        model: selectedModel.id,
        messages: history,
        onChunk: (chunk) => {
          fullText += chunk
          setStreamingText(fullText)
        },
        signal: controller.signal,
      })

      const aiMsg: ConversationMessage = {
        id: uid(),
        role: 'assistant',
        content: fullText,
        timestamp: new Date(),
      }
      setConversations((prev) =>
        prev.map((c) =>
          c.id === capturedConvId ? { ...c, messages: [...c.messages, aiMsg] } : c,
        ),
      )
    } catch (err) {
      if ((err as Error).name !== 'AbortError') {
        const errMsg: ConversationMessage = {
          id: uid(),
          role: 'assistant',
          content: `❌ **Hata:** ${(err as Error).message}`,
          timestamp: new Date(),
        }
        setConversations((prev) =>
          prev.map((c) =>
            c.id === capturedConvId ? { ...c, messages: [...c.messages, errMsg] } : c,
          ),
        )
      }
    } finally {
      setIsLoading(false)
      setStreamingText('')
      abortRef.current = null
    }
  }

  function stopGeneration() {
    abortRef.current?.abort()
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  return (
    <div className="flex h-[calc(100vh-2.5rem)] rounded-2xl overflow-hidden border border-slate-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm">
      {/* ── Sidebar ── */}
      <aside className="w-60 flex-shrink-0 border-r border-slate-200 dark:border-gray-800 bg-slate-50 dark:bg-gray-900/60 flex flex-col">
        <div className="p-3">
          <button
            onClick={newConversation}
            className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-red-500 hover:bg-red-600 active:bg-red-700 text-white text-sm font-medium transition-all duration-150 shadow-sm"
          >
            <Plus size={15} />
            Yeni Sohbet
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-2 pb-2">
          {conversations.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center px-4 gap-2">
              <MessageSquare size={28} className="text-slate-300 dark:text-gray-700" />
              <p className="text-xs text-slate-400 dark:text-gray-600">Henüz sohbet yok</p>
            </div>
          ) : (
            <AnimatePresence>
              {conversations.map((conv) => (
                <motion.div
                  key={conv.id}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -8 }}
                  className={`group flex items-center gap-2 w-full px-3 py-2.5 rounded-xl text-sm transition-all duration-150 mb-0.5 cursor-pointer ${
                    activeId === conv.id
                      ? 'bg-white dark:bg-gray-800 text-slate-900 dark:text-white shadow-sm'
                      : 'text-slate-600 dark:text-gray-400 hover:bg-white dark:hover:bg-gray-800 hover:text-slate-900 dark:hover:text-white'
                  }`}
                  onClick={() => setActiveId(conv.id)}
                >
                  <MessageSquare size={13} className="flex-shrink-0 opacity-50" />
                  <span className="flex-1 truncate text-xs">{conv.title}</span>
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      deleteConversation(conv.id)
                    }}
                    className="opacity-0 group-hover:opacity-100 p-1 rounded-md hover:bg-red-100 dark:hover:bg-red-900/30 text-slate-400 hover:text-red-500 transition-all flex-shrink-0"
                  >
                    <Trash2 size={11} />
                  </button>
                </motion.div>
              ))}
            </AnimatePresence>
          )}
        </div>

        {/* Model picker */}
        <div className="p-3 border-t border-slate-200 dark:border-gray-800 relative">
          <button
            onClick={() => setShowModelPicker((v) => !v)}
            className="w-full flex items-center gap-2 px-2.5 py-2 rounded-lg hover:bg-slate-100 dark:hover:bg-gray-800 transition-all text-left"
          >
            <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full flex-shrink-0 animate-pulse" />
            <span className="flex-1 text-xs text-slate-500 dark:text-gray-400 truncate">{selectedModel.name}</span>
            <span className="text-[10px] text-slate-400 dark:text-gray-600 flex-shrink-0">{selectedModel.context}</span>
          </button>
          {showModelPicker && (
            <div className="absolute bottom-full left-2 right-2 mb-1 bg-white dark:bg-gray-800 rounded-xl border border-slate-200 dark:border-gray-700 shadow-xl overflow-hidden z-50">
              <div className="p-2 border-b border-slate-100 dark:border-gray-700">
                <p className="text-xs font-medium text-slate-500 dark:text-gray-400">Model Seç</p>
              </div>
              <div className="overflow-y-auto" style={{ maxHeight: '240px' }}>
                {TEXT_MODELS.map((m) => (
                  <button
                    key={m.id}
                    onClick={() => { setSelectedModel(m); setShowModelPicker(false) }}
                    className={`w-full flex items-start gap-2 px-3 py-2 text-left transition-all hover:bg-slate-50 dark:hover:bg-gray-700 ${
                      selectedModel.id === m.id ? 'bg-red-50 dark:bg-red-950/30' : ''
                    }`}
                  >
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className={`text-xs font-medium truncate ${selectedModel.id === m.id ? 'text-red-600 dark:text-red-400' : 'text-slate-700 dark:text-gray-300'}`}>{m.name}</span>
                        <span className="text-[10px] text-slate-400 dark:text-gray-600 flex-shrink-0">{m.context}</span>
                      </div>
                      <span className="text-[10px] text-slate-400 dark:text-gray-600">{m.vendor}</span>
                    </div>
                    {selectedModel.id === m.id && (
                      <div className="w-1.5 h-1.5 bg-red-500 rounded-full mt-1.5 flex-shrink-0" />
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </aside>

      {/* ── Main ── */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Messages area */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {/* Welcome screen */}
          {!activeId && (
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-col items-center justify-center h-full text-center"
            >
              <div className="w-16 h-16 bg-gradient-to-br from-red-500 to-red-600 rounded-2xl flex items-center justify-center mb-5 shadow-lg shadow-red-200 dark:shadow-red-900/40">
                <Sparkles size={26} className="text-white" />
              </div>
              <h2 className="text-2xl font-semibold text-slate-800 dark:text-white mb-2">
                Sohbet
              </h2>
              <p className="text-slate-500 dark:text-gray-400 text-sm max-w-sm leading-relaxed">
                Herhangi bir konuda hızlı ve doğru cevap alın — teknik sorular, genel bilgi,
                özetleme ve daha fazlası.
              </p>
              <div className="mt-6 flex flex-wrap gap-2 justify-center max-w-md">
                {SUGGESTIONS.map((q) => (
                  <button
                    key={q}
                    onClick={() => sendMessage(q)}
                    className="px-3 py-1.5 rounded-full border border-slate-200 dark:border-gray-700 text-xs text-slate-600 dark:text-gray-400 hover:bg-red-50 dark:hover:bg-red-950/30 hover:border-red-300 dark:hover:border-red-800 hover:text-red-600 dark:hover:text-red-400 transition-all"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </motion.div>
          )}

          {/* Empty active conversation */}
          {activeId && activeConv && activeConv.messages.length === 0 && !isLoading && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-col items-center justify-center h-full text-center"
            >
              <Bot size={36} className="text-slate-300 dark:text-gray-700 mb-3" />
              <p className="text-sm text-slate-400 dark:text-gray-600">
                Bir şeyler sorun, cevap vereyim.
              </p>
            </motion.div>
          )}

          {/* Messages */}
          {activeConv?.messages.map((msg) => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}
            >
              {/* Avatar */}
              <div
                className={`w-8 h-8 rounded-xl flex-shrink-0 flex items-center justify-center ${
                  msg.role === 'user'
                    ? 'bg-red-500'
                    : 'bg-slate-100 dark:bg-gray-800 border border-slate-200 dark:border-gray-700'
                }`}
              >
                {msg.role === 'user' ? (
                  <User size={14} className="text-white" />
                ) : (
                  <Bot size={14} className="text-slate-500 dark:text-gray-400" />
                )}
              </div>

              {/* Bubble */}
              <div
                className={`group flex flex-col gap-1 max-w-[78%] ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`px-4 py-3 rounded-2xl text-sm leading-relaxed ${
                    msg.role === 'user'
                      ? 'bg-red-500 text-white rounded-br-sm'
                      : 'bg-slate-100 dark:bg-gray-800 text-slate-800 dark:text-gray-200 rounded-bl-sm border border-slate-200 dark:border-gray-700'
                  }`}
                >
                  {msg.role === 'assistant' ? (
                    <div className="prose prose-slate dark:prose-invert prose-sm max-w-none prose-pre:bg-gray-900 prose-pre:rounded-xl prose-code:text-xs">
                      <ReactMarkdown remarkPlugins={[remarkGfm]}>{msg.content}</ReactMarkdown>
                    </div>
                  ) : (
                    <p className="whitespace-pre-wrap">{msg.content}</p>
                  )}
                </div>
                {msg.role === 'assistant' && (
                  <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                    <CopyBtn text={msg.content} />
                  </div>
                )}
              </div>
            </motion.div>
          ))}

          {/* Streaming bubble */}
          {isLoading && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex gap-3"
            >
              <div className="w-8 h-8 rounded-xl flex-shrink-0 flex items-center justify-center bg-slate-100 dark:bg-gray-800 border border-slate-200 dark:border-gray-700">
                <Bot size={14} className="text-slate-500 dark:text-gray-400" />
              </div>
              <div className="max-w-[78%] px-4 py-3 rounded-2xl rounded-bl-sm bg-slate-100 dark:bg-gray-800 text-slate-800 dark:text-gray-200 border border-slate-200 dark:border-gray-700 text-sm">
                {streamingText ? (
                  <div className="prose prose-slate dark:prose-invert prose-sm max-w-none prose-pre:bg-gray-900 prose-pre:rounded-xl prose-code:text-xs">
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>{streamingText}</ReactMarkdown>
                  </div>
                ) : (
                  <TypingDots />
                )}
              </div>
            </motion.div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input bar */}
        <div className="p-4 border-t border-slate-200 dark:border-gray-800">
          <div className="flex gap-2.5 items-end">
            <textarea
              value={input}
              onChange={(e) => {
                setInput(e.target.value)
                e.target.style.height = 'auto'
                e.target.style.height = `${Math.min(e.target.scrollHeight, 120)}px`
              }}
              onKeyDown={handleKeyDown}
              placeholder="Bir şeyler sorun… (Enter göndер, Shift+Enter yeni satır)"
              rows={1}
              style={{ resize: 'none', maxHeight: '120px' }}
              className="flex-1 px-4 py-3 rounded-xl border border-slate-200 dark:border-gray-700 bg-slate-50 dark:bg-gray-800 text-slate-800 dark:text-gray-200 placeholder-slate-400 dark:placeholder-gray-500 text-sm focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent transition-all overflow-hidden"
            />
            {isLoading ? (
              <button
                onClick={stopGeneration}
                className="w-11 h-11 flex items-center justify-center rounded-xl bg-red-500 hover:bg-red-600 text-white transition-all duration-150 flex-shrink-0"
                title="Durdur"
              >
                <Square size={15} fill="white" />
              </button>
            ) : (
              <button
                onClick={() => sendMessage()}
                disabled={!input.trim()}
                className="w-11 h-11 flex items-center justify-center rounded-xl bg-red-500 hover:bg-red-600 disabled:opacity-40 disabled:cursor-not-allowed text-white transition-all duration-150 flex-shrink-0"
              >
                <Send size={15} />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
