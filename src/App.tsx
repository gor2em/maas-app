import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { MessageSquare, Code2, Moon, Sun } from 'lucide-react'
import { useTheme } from './hooks/useTheme'
import AetherChat from './components/AetherChat'
import CodeLens from './components/CodeLens'

type Tab = 'chat' | 'code'

const TABS: Array<{
  id: Tab
  label: string
  sub: string
  icon: React.ComponentType<{ size?: number; className?: string }>
}> = [
  { id: 'chat', label: 'Sohbet', sub: 'Genel asistan', icon: MessageSquare },
  { id: 'code', label: 'Kod Analizi', sub: 'Kod editörü', icon: Code2 },
]

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>('chat')
  const { theme, toggleTheme } = useTheme()

  return (
    <div className={theme === 'dark' ? 'dark' : ''}>
      <div className="flex h-screen bg-slate-50 dark:bg-gray-950 transition-colors duration-300 font-sans overflow-hidden">

        {/* ── Sidebar ── */}
        <aside className="w-52 flex-shrink-0 flex flex-col border-r border-slate-200 dark:border-gray-800 bg-white dark:bg-gray-900">
          {/* Brand */}
          <div className="px-5 pt-6 pb-5">
            <div className="text-base font-black leading-tight text-slate-900 dark:text-white">
              <span className="text-red-500">ai.</span>gorkac.com
            </div>
            <p className="text-[10px] text-slate-400 dark:text-gray-500 mt-0.5">Huawei Cloud MaaS</p>
          </div>

          <div className="mx-4 h-px bg-slate-100 dark:bg-gray-800" />

          {/* Nav */}
          <nav className="flex-1 p-3 space-y-0.5 mt-1">
            {TABS.map((tab) => {
              const Icon = tab.icon
              const isActive = activeTab === tab.id
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`relative w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-all duration-150 ${
                    isActive
                      ? 'text-slate-900 dark:text-white'
                      : 'text-slate-500 dark:text-gray-400 hover:text-slate-700 dark:hover:text-gray-200 hover:bg-slate-50 dark:hover:bg-gray-800'
                  }`}
                >
                  {isActive && (
                    <motion.div
                      layoutId="activeSidebar"
                      className="absolute inset-0 bg-slate-100 dark:bg-gray-800 rounded-xl"
                      transition={{ type: 'spring', bounce: 0.2, duration: 0.35 }}
                    />
                  )}
                  <Icon size={15} className="relative z-10 flex-shrink-0" />
                  <div className="relative z-10 min-w-0">
                    <div className="text-sm font-medium truncate">{tab.label}</div>
                    <div className="text-[11px] text-slate-400 dark:text-gray-500 truncate">{tab.sub}</div>
                  </div>
                </button>
              )
            })}
          </nav>

          {/* Theme toggle */}
          <div className="p-3 border-t border-slate-100 dark:border-gray-800">
            <button
              onClick={toggleTheme}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-slate-500 dark:text-gray-400 hover:text-slate-700 dark:hover:text-gray-200 hover:bg-slate-50 dark:hover:bg-gray-800 transition-all duration-150"
            >
              {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
              <span className="text-sm">{theme === 'dark' ? 'Açık mod' : 'Koyu mod'}</span>
            </button>
          </div>
        </aside>

        {/* ── Main content ── */}
        <main className="flex-1 overflow-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18 }}
              className="h-full p-5"
            >
              {activeTab === 'chat' && <AetherChat />}
              {activeTab === 'code' && <CodeLens />}
            </motion.div>
          </AnimatePresence>
        </main>

      </div>
    </div>
  )
}
