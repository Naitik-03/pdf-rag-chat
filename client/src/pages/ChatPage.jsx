import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { ChevronLeft, FileText, Trash2, Send, Loader2, Lock } from 'lucide-react'
import Navbar from '../components/Navbar'
import ChatWindow from '../components/ChatWindow'
import { usePdfChat } from '../hooks/usePdfChat'
import { useDocumentContext } from '../context/DocumentContext'
import { getDocument } from '../services/documentApi'

export default function ChatPage() {
  const { documentId } = useParams()
  const navigate = useNavigate()
  const { selectedDocument, setSelectedDocument } = useDocumentContext()
  const { messages, loading, error, sendMessage, clearChat } = usePdfChat(documentId)

  const [input, setInput] = useState('')
  const [docName, setDocName] = useState(selectedDocument?.fileName || '')
  const [clearConfirm, setClearConfirm] = useState(false)

  useEffect(() => {
    if (!documentId) return
    if (!selectedDocument || String(selectedDocument.id) !== String(documentId)) {
      getDocument(documentId)
        .then((res) => {
          const doc = res.data.data
          setSelectedDocument(doc)
          setDocName(doc.fileName)
        })
        .catch(() => navigate('/'))
    } else {
      setDocName(selectedDocument.fileName)
    }
  }, [documentId, selectedDocument, setSelectedDocument, navigate])

  const handleSend = () => {
    if (!input.trim() || loading) return
    sendMessage(input.trim())
    setInput('')
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const handleClearChat = async () => {
    if (!clearConfirm) {
      setClearConfirm(true)
      setTimeout(() => setClearConfirm(false), 3000)
      return
    }
    await clearChat()
    setClearConfirm(false)
  }

  return (
    <div className="h-screen overflow-hidden bg-gray-950 flex flex-col">
      <Navbar />

      <div className="shrink-0 glass-panel border-t-0 border-x-0 px-4 py-2.5 flex items-center gap-3">
        <Link
          to="/"
          className="shrink-0 flex items-center gap-1 text-gray-500 hover:text-gray-200 text-sm transition-colors group"
        >
          <ChevronLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
          <span className="hidden sm:inline text-xs">Back</span>
        </Link>

        <div className="h-4 w-px bg-gray-800" />

        <div className="flex items-center gap-2 flex-1 min-w-0">
          <div className="shrink-0 w-6 h-6 rounded-md bg-gray-800/80 border border-gray-700/40 flex items-center justify-center">
            <FileText className="w-3 h-3 text-gray-500" />
          </div>
          <span className="text-gray-300 text-sm font-medium truncate">
            {docName || `Document #${documentId}`}
          </span>
        </div>

        {messages.length > 0 && (
          <span className="shrink-0 text-xs text-gray-600 bg-gray-800/40 px-2 py-0.5 rounded-full">
            {Math.ceil(messages.length / 2)} Q&A
          </span>
        )}

        <button
          onClick={handleClearChat}
          title="Clear chat history"
          className={`shrink-0 text-xs px-3 py-1.5 rounded-lg border transition-all duration-200 flex items-center gap-1.5
            ${clearConfirm
              ? 'bg-red-950/40 border-red-900/40 text-red-400 hover:bg-red-900/30'
              : 'border-gray-800 text-gray-500 hover:text-gray-300 hover:border-gray-600'
            }`}
        >
          <Trash2 className="w-3 h-3" />
          {clearConfirm ? 'Confirm?' : 'Clear'}
        </button>
      </div>

      <ChatWindow messages={messages} loading={loading} />

      <AnimatePresence>
        {error && !loading && (
          <motion.div
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 4 }}
            className="mx-4 mb-2 bg-red-950/30 border border-red-900/30 text-red-400 text-xs rounded-xl px-3 py-2"
          >
            {error}
          </motion.div>
        )}
      </AnimatePresence>

      <div className="shrink-0 glass-panel border-b-0 border-x-0 px-4 py-3">
        <div className="max-w-4xl mx-auto flex gap-2.5 items-end">
          <div className="flex-1 relative">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask a question about this document… (Enter to send)"
              rows={1}
              disabled={loading}
              className="w-full input-dark leading-relaxed pr-3
                disabled:opacity-50 disabled:cursor-not-allowed"
              style={{ minHeight: '44px', maxHeight: '140px' }}
              onInput={(e) => {
                e.target.style.height = 'auto'
                e.target.style.height = `${Math.min(e.target.scrollHeight, 140)}px`
              }}
            />
          </div>
          <motion.button
            onClick={handleSend}
            disabled={loading || !input.trim()}
            whileTap={{ scale: 0.95 }}
            className="shrink-0 btn-primary flex items-center gap-2 !rounded-xl"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Thinking</span>
              </>
            ) : (
              <>
                <span>Send</span>
                <Send className="w-3.5 h-3.5" />
              </>
            )}
          </motion.button>
        </div>

        <p className="text-center text-[10px] text-gray-600 mt-2 flex items-center justify-center gap-1.5">
          <Lock className="w-2.5 h-2.5" />
          Answers sourced only from <strong className="text-gray-500 font-medium">{docName || 'this document'}</strong>
        </p>
      </div>
    </div>
  )
}
