import { Sparkles } from 'lucide-react'

export default function Navbar() {
  return (
    <nav className="sticky top-0 z-30 shrink-0 glass-panel border-t-0 border-x-0 px-6 py-3.5 flex items-center gap-3">
      <div className="relative w-9 h-9 bg-gradient-to-br from-gray-300 to-gray-500 rounded-xl flex items-center justify-center shadow-lg shadow-gray-900/30">
        <Sparkles className="w-4.5 h-4.5 text-gray-900" size={18} />
        <div className="absolute inset-0 rounded-xl bg-gradient-to-br from-white/20 to-transparent" />
      </div>
      <div className="flex flex-col">
        <span className="text-sm font-semibold tracking-wide text-gray-100">
          RAG PDF Chat
        </span>
        <span className="text-[10px] text-gray-500 font-medium tracking-wider uppercase">
          Powered by Gemini
        </span>
      </div>
    </nav>
  )
}
