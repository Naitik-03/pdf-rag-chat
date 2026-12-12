import { useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import { MessageCircle, Sparkles } from 'lucide-react'
import MessageBubble from './MessageBubble'
import LoadingSpinner from './LoadingSpinner'

export default function ChatWindow({ messages, loading }) {
  const bottomRef = useRef(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])

  return (
    <div className="flex-1 min-h-0 overflow-y-auto px-4 py-5">
      {messages.length === 0 && !loading && (
        <div className="flex flex-col items-center justify-center h-full text-center pt-16 pb-8">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="relative"
          >
            <div className="w-16 h-16 rounded-2xl bg-gray-800/60 border border-gray-700/30 flex items-center justify-center mb-5 mx-auto">
              <MessageCircle className="w-7 h-7 text-gray-600" />
            </div>
            <Sparkles className="absolute -top-1 -right-1 w-4 h-4 text-gray-600 animate-pulse-glow" />
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
          >
            <p className="text-gray-400 text-sm font-medium">Start a conversation</p>
            <p className="text-gray-600 text-xs mt-1.5">
              Ask a question about this document below
            </p>
          </motion.div>
        </div>
      )}

      {messages.map((msg, i) => (
        <MessageBubble key={i} message={msg} index={i} />
      ))}

      {loading && <LoadingSpinner />}

      <div ref={bottomRef} />
    </div>
  )
}
