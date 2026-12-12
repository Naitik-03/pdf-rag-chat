import { useState } from 'react'
import { motion } from 'framer-motion'
import { Bot, User, ChevronDown, ChevronRight, AlertCircle } from 'lucide-react'
import SourceCitation from './SourceCitation'

export default function MessageBubble({ message, index = 0 }) {
  const isUser = message.role === 'user'
  const isError = message.isError === true
  const [showSources, setShowSources] = useState(false)

  const hasSources = !isUser && !isError && message.sources?.length > 0

  return (
    <motion.div
      initial={{ opacity: 0, x: isUser ? 12 : -12, y: 4 }}
      animate={{ opacity: 1, x: 0, y: 0 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
      className={`flex ${isUser ? 'justify-end' : 'justify-start'} mb-3`}
    >
      {!isUser && (
        <div className="shrink-0 w-7 h-7 rounded-full bg-gray-800 border border-gray-700/50 flex items-center justify-center mr-2.5 mt-1 shadow-sm">
          {isError ? (
            <AlertCircle className="w-3.5 h-3.5 text-red-400" />
          ) : (
            <Bot className="w-3.5 h-3.5 text-gray-400" />
          )}
        </div>
      )}

      <div className={`
        max-w-[78%] rounded-2xl px-4 py-3 text-sm leading-relaxed
        ${isUser
          ? 'bg-gray-200 text-gray-900 rounded-br-sm shadow-sm'
          : isError
            ? 'bg-red-950/30 text-red-300 border border-red-900/30 rounded-bl-sm'
            : 'glass-panel-light rounded-bl-sm'
        }
      `}>
        <p className="whitespace-pre-wrap break-words">{message.content}</p>

        {hasSources && (
          <div className="mt-2.5 pt-2.5 border-t border-gray-700/30">
            <button
              type="button"
              onClick={() => setShowSources((prev) => !prev)}
              className="flex items-center gap-1.5 text-xs font-medium text-gray-500 hover:text-gray-300 transition-colors"
            >
              {showSources ? (
                <ChevronDown className="w-3.5 h-3.5" />
              ) : (
                <ChevronRight className="w-3.5 h-3.5" />
              )}
              {message.sources.length} matching source{message.sources.length > 1 ? 's' : ''} from document
            </button>

            <motion.div
              initial={false}
              animate={{ height: showSources ? 'auto' : 0, opacity: showSources ? 1 : 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden"
            >
              {showSources && (
                <div className="mt-2 space-y-2">
                  {message.sources.map((s, i) => (
                    <SourceCitation key={i} source={s} index={i + 1} />
                  ))}
                </div>
              )}
            </motion.div>
          </div>
        )}
      </div>

      {isUser && (
        <div className="shrink-0 w-7 h-7 rounded-full bg-gray-300 flex items-center justify-center ml-2.5 mt-1 shadow-sm">
          <User className="w-3.5 h-3.5 text-gray-700" />
        </div>
      )}
    </motion.div>
  )
}
