import { Bot } from 'lucide-react'

export default function LoadingSpinner() {
  return (
    <div className="flex justify-start mb-3 animate-fade-in">
      <div className="flex items-start gap-2.5">
        <div className="shrink-0 w-7 h-7 rounded-full bg-gray-800 border border-gray-700/50 flex items-center justify-center mt-1">
          <Bot className="w-3.5 h-3.5 text-gray-500 animate-pulse-glow" />
        </div>
        <div className="glass-panel-light rounded-2xl rounded-bl-sm px-4 py-3">
          <div className="flex gap-1.5 items-center h-5">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="w-1.5 h-1.5 bg-gray-500 rounded-full dot-bounce"
                style={{ animationDelay: `${i * 0.18}s` }}
              />
            ))}
            <span className="text-xs text-gray-600 ml-1.5">Thinking</span>
          </div>
        </div>
      </div>
    </div>
  )
}
