import { useState, useRef, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Eye,
  Upload,
  X,
  Send,
  Copy,
  Check,
  Loader2,
  Square,
  ImageIcon,
  AlertCircle,
} from 'lucide-react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { chat } from '../lib/maas'
import { IMAGE_MODEL } from '../lib/models'

/* ─── Constants ─── */
// Qwen2.5-VL-7B-32K is the vision model on Huawei MaaS. Requires a separate subscription.
// If you get a 404 error, check your MaaS dashboard and subscribe to the vision model.
const VISION_MODEL = IMAGE_MODEL

const PRESET_PROMPTS = [
  'Bu resimde ne var?',
  'Resmi ayrıntılı açıkla',
  'Metni oku ve özetle',
  'Renk ve kompozisyonu analiz et',
  'Teknik detayları listele',
  'Ürünü tarif et',
  'Grafik/tabloyu yorumla',
]

/* ─── Helpers ─── */
function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result as string)
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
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
      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs text-slate-500 dark:text-gray-400 hover:bg-slate-100 dark:hover:bg-gray-700 transition-all border border-slate-200 dark:border-gray-700"
    >
      {copied ? <Check size={12} className="text-emerald-500" /> : <Copy size={12} />}
      {copied ? 'Kopyalandı' : 'Kopyala'}
    </button>
  )
}

function TypingDots() {
  return (
    <div className="flex gap-1.5 items-center py-2">
      {[0, 1, 2].map((i) => (
        <motion.div
          key={i}
          className="w-2 h-2 bg-red-300 dark:bg-red-700 rounded-full"
          animate={{ y: [0, -5, 0] }}
          transition={{ duration: 0.7, delay: i * 0.15, repeat: Infinity }}
        />
      ))}
    </div>
  )
}

/* ─── Main Component ─── */
export default function VistaAI() {
  const [image, setImage] = useState<{ file: File; base64: string } | null>(null)
  const [prompt, setPrompt] = useState('')
  const [result, setResult] = useState('')
  const [streamingResult, setStreamingResult] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [isDragging, setIsDragging] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const abortRef = useRef<AbortController | null>(null)

  const handleFile = useCallback(async (file: File) => {
    if (!file.type.startsWith('image/')) return
    const base64 = await fileToBase64(file)
    setImage({ file, base64 })
    setResult('')
    setStreamingResult('')
  }, [])

  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault()
      setIsDragging(false)
      const file = e.dataTransfer.files[0]
      if (file) handleFile(file)
    },
    [handleFile],
  )

  async function analyze() {
    if (!image || !prompt.trim() || isLoading) return

    setIsLoading(true)
    setResult('')
    setStreamingResult('')

    const controller = new AbortController()
    abortRef.current = controller

    try {
      let full = ''
      await chat({
        model: VISION_MODEL,
        messages: [
          {
            role: 'system',
            content:
              'You are a helpful vision assistant. Analyze images carefully and respond in the same language the user writes in. Use markdown for structured responses.',
          },
          {
            role: 'user',
            content: [
              { type: 'image_url', image_url: { url: image.base64 } },
              { type: 'text', text: prompt },
            ],
          },
        ],
        onChunk: (chunk) => {
          full += chunk
          setStreamingResult(full)
        },
        signal: controller.signal,
      })
      setResult(full)
    } catch (err) {
      if ((err as Error).name !== 'AbortError') {
        setResult(`❌ **Hata:** ${(err as Error).message}`)
      }
    } finally {
      setIsLoading(false)
      setStreamingResult('')
      abortRef.current = null
    }
  }

  const displayResult = isLoading ? streamingResult : result

  return (
    <div className="flex flex-col gap-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-red-500 to-red-600 rounded-xl flex items-center justify-center shadow-sm shadow-red-200 dark:shadow-red-900/30">
            <Eye size={19} className="text-white" />
          </div>
          <div>
            <h1 className="text-lg font-semibold text-slate-800 dark:text-white">Görsel Analiz</h1>
            <p className="text-xs text-slate-500 dark:text-gray-400">
              Görselleri analiz et, metinleri oku, içerikleri anla
            </p>
          </div>
        </div>

        {/* Model badge */}
        <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-gray-700 bg-slate-50 dark:bg-gray-800">
          <div className="w-1.5 h-1.5 bg-red-400 rounded-full" />
          <span className="text-xs text-slate-500 dark:text-gray-400">{VISION_MODEL}</span>
        </div>
      </div>

      {/* Subscription note */}
      <div className="flex items-start gap-2.5 px-4 py-3 rounded-xl bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/40">
        <AlertCircle size={15} className="text-amber-500 flex-shrink-0 mt-0.5" />
        <p className="text-xs text-amber-700 dark:text-amber-400">
          Görsel Analiz, <strong>Qwen2.5-VL-7B-32K</strong> modelini kullanır. MaaS panelinizde bu
          modele abone olduğunuzdan emin olun. Abone değilseniz 404 hatası alırsınız.
        </p>
      </div>

      {/* Main grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Left — Upload + controls */}
        <div className="flex flex-col gap-3">
          {/* Drop zone */}
          <div
            onDragOver={(e) => {
              e.preventDefault()
              setIsDragging(true)
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={onDrop}
            onClick={() => !image && fileInputRef.current?.click()}
            className={`relative rounded-2xl border-2 border-dashed transition-all duration-200 overflow-hidden ${
              isDragging
                ? 'border-red-400 bg-red-50 dark:bg-red-950/20 scale-[1.01]'
                : image
                  ? 'border-slate-200 dark:border-gray-700 bg-slate-50 dark:bg-gray-900 cursor-default'
                  : 'border-slate-300 dark:border-gray-700 bg-slate-50 dark:bg-gray-900 hover:border-red-400 hover:bg-red-50/30 dark:hover:bg-red-950/10 cursor-pointer'
            }`}
            style={{ minHeight: '280px' }}
          >
            <AnimatePresence mode="wait">
              {image ? (
                <motion.div
                  key="image"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="relative w-full h-full"
                >
                  <img
                    src={image.base64}
                    alt="Yüklenen görsel"
                    className="w-full object-contain"
                    style={{ maxHeight: '320px' }}
                  />
                  {/* Overlay actions */}
                  <div className="absolute top-2 right-2 flex gap-1.5">
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        fileInputRef.current?.click()
                      }}
                      className="px-2.5 py-1 bg-black/50 hover:bg-black/70 text-white rounded-lg text-xs flex items-center gap-1 transition-all backdrop-blur-sm"
                    >
                      <Upload size={10} />
                      Değiştir
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        setImage(null)
                        setResult('')
                      }}
                      className="w-6 h-6 bg-black/50 hover:bg-black/70 text-white rounded-full flex items-center justify-center transition-all backdrop-blur-sm"
                    >
                      <X size={12} />
                    </button>
                  </div>
                  {/* File info */}
                  <div className="absolute bottom-2 left-2">
                    <span className="px-2 py-0.5 bg-black/40 text-white rounded-md text-xs backdrop-blur-sm">
                      {image.file.name}
                    </span>
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="empty"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex flex-col items-center justify-center h-full py-16 px-8 text-center"
                >
                  <div
                    className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-4 transition-all ${
                      isDragging ? 'bg-red-500 scale-110' : 'bg-slate-200 dark:bg-gray-800'
                    }`}
                  >
                    <Upload
                      size={22}
                      className={isDragging ? 'text-white' : 'text-slate-400 dark:text-gray-500'}
                    />
                  </div>
                  <p className="text-sm font-medium text-slate-600 dark:text-gray-300 mb-1">
                    {isDragging ? 'Bırakın!' : 'Görsel yükleyin'}
                  </p>
                  <p className="text-xs text-slate-400 dark:text-gray-600">
                    Sürükle & bırak ya da tıkla — PNG, JPG, WebP
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0]
              if (f) handleFile(f)
              e.target.value = ''
            }}
          />

          {/* Preset chips */}
          <div className="flex flex-wrap gap-1.5">
            {PRESET_PROMPTS.map((p) => (
              <button
                key={p}
                onClick={() => setPrompt(p)}
                className={`px-2.5 py-1 rounded-full text-xs border transition-all duration-150 ${
                  prompt === p
                    ? 'bg-red-500 border-red-500 text-white shadow-sm'
                    : 'border-slate-200 dark:border-gray-700 text-slate-600 dark:text-gray-400 hover:border-red-400 hover:text-red-600 dark:hover:text-red-400'
                }`}
              >
                {p}
              </button>
            ))}
          </div>

          {/* Prompt input */}
          <div className="flex gap-2">
            <input
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && analyze()}
              placeholder="Görsel hakkında sorunuzu yazın…"
              className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-slate-800 dark:text-gray-200 text-sm placeholder-slate-400 dark:placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent transition-all"
            />
            {isLoading ? (
              <button
                onClick={() => abortRef.current?.abort()}
                className="w-11 h-11 flex items-center justify-center rounded-xl bg-red-500 hover:bg-red-600 text-white transition-all flex-shrink-0"
                title="Durdur"
              >
                <Square size={14} fill="white" />
              </button>
            ) : (
              <button
                onClick={analyze}
                disabled={!image || !prompt.trim()}
                className="w-11 h-11 flex items-center justify-center rounded-xl bg-red-500 hover:bg-red-600 disabled:opacity-40 disabled:cursor-not-allowed text-white transition-all flex-shrink-0"
              >
                {isLoading ? <Loader2 size={15} className="animate-spin" /> : <Send size={15} />}
              </button>
            )}
          </div>
        </div>

        {/* Right — Result panel */}
        <div
          className="flex flex-col rounded-2xl border border-slate-200 dark:border-gray-800 bg-white dark:bg-gray-900 overflow-hidden"
          style={{ minHeight: '400px' }}
        >
          {/* Panel header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100 dark:border-gray-800 bg-slate-50/50 dark:bg-gray-900/50">
            <div className="flex items-center gap-2">
              <div
                className={`w-2 h-2 rounded-full transition-colors ${
                  isLoading
                    ? 'bg-amber-400 animate-pulse'
                    : displayResult
                      ? 'bg-red-400'
                      : 'bg-slate-300 dark:bg-gray-600'
                }`}
              />
              <span className="text-xs font-medium text-slate-500 dark:text-gray-400">
                {isLoading ? 'Analiz ediliyor…' : displayResult ? 'Analiz tamamlandı' : 'Sonuç'}
              </span>
            </div>
            {displayResult && <CopyBtn text={displayResult} />}
          </div>

          {/* Result */}
          <div className="flex-1 overflow-y-auto p-4">
            {!displayResult && !isLoading ? (
              <div className="flex flex-col items-center justify-center h-full text-center gap-3">
                <ImageIcon size={40} className="text-slate-200 dark:text-gray-700" />
                <p className="text-sm text-slate-400 dark:text-gray-600">
                  Görsel yükleyin ve soru sorun
                </p>
              </div>
            ) : isLoading && !streamingResult ? (
              <TypingDots />
            ) : (
              <div className="prose prose-slate dark:prose-invert prose-sm max-w-none prose-pre:bg-gray-900 prose-pre:rounded-xl prose-code:text-xs">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>{displayResult}</ReactMarkdown>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
