import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { FileText, MessageSquare, Trash2, Clock, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react'
import { useDocumentContext } from '../context/DocumentContext'
import ConfirmModal from './ConfirmModal'

const STATUS_CONFIG = {
  ready: {
    icon: CheckCircle2,
    label: 'Ready',
    classes: 'bg-gray-700/60 text-gray-300 border border-gray-600/30',
  },
  processing: {
    icon: Loader2,
    label: 'Processing…',
    classes: 'bg-gray-800/60 text-gray-400 border border-gray-700/30',
    animate: true,
  },
  error: {
    icon: AlertCircle,
    label: 'Error',
    classes: 'bg-red-950/40 text-red-400 border border-red-900/30',
  },
}

function formatBytes(bytes) {
  if (!bytes) return ''
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export default function DocumentCard({ doc, onDelete, index = 0 }) {
  const navigate = useNavigate()
  const { setSelectedDocument } = useDocumentContext()
  const [confirmOpen, setConfirmOpen] = useState(false)

  const config = STATUS_CONFIG[doc.status] || STATUS_CONFIG.processing
  const StatusIcon = config.icon

  const handleChat = () => {
    setSelectedDocument(doc)
    navigate(`/chat/${doc.id}`)
  }

  const handleDeleteClick = (e) => {
    e.stopPropagation()
    setConfirmOpen(true)
  }

  const handleConfirmDelete = () => {
    setConfirmOpen(false)
    onDelete(doc.id)
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.06, duration: 0.35 }}
      className="glass-panel rounded-xl p-4 flex items-center gap-3 hover-lift group"
    >
      <div className="shrink-0 w-10 h-10 rounded-xl bg-gray-800/80 border border-gray-700/40 flex items-center justify-center group-hover:border-gray-600/60 transition-colors">
        <FileText className="w-5 h-5 text-gray-500 group-hover:text-gray-400 transition-colors" />
      </div>

      <div className="flex-1 min-w-0">
        <p className="text-gray-200 font-medium text-sm truncate">{doc.fileName}</p>
        <div className="flex items-center gap-1.5 mt-0.5">
          <Clock className="w-3 h-3 text-gray-600" />
          <p className="text-gray-500 text-xs">
            {doc.pageCount ? `${doc.pageCount} pages` : '—'}
            {doc.fileSize ? ` · ${formatBytes(doc.fileSize)}` : ''}
            {' · '}
            {new Date(doc.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
          </p>
        </div>
        {doc.status === 'error' && doc.errorMessage && (
          <p className="text-red-400 text-xs mt-1 truncate" title={doc.errorMessage}>
            {doc.errorMessage}
          </p>
        )}
      </div>

      <span className={`shrink-0 text-xs px-2.5 py-1 rounded-full font-medium flex items-center gap-1.5 ${config.classes}`}>
        <StatusIcon className={`w-3 h-3 ${config.animate ? 'animate-spin' : ''}`} />
        {config.label}
      </span>

      <button
        onClick={handleChat}
        disabled={doc.status !== 'ready'}
        title={doc.status !== 'ready' ? 'Wait for processing to complete' : 'Open chat'}
        className="shrink-0 btn-primary flex items-center gap-1.5 !px-3.5 !py-1.5 !text-xs !rounded-lg"
      >
        <MessageSquare className="w-3.5 h-3.5" />
        Chat
      </button>

      <button
        onClick={handleDeleteClick}
        title="Delete document"
        className="shrink-0 text-gray-600 hover:text-red-400 hover:bg-red-950/30 border border-transparent hover:border-red-900/30 text-xs px-2.5 py-1.5 rounded-lg transition-all duration-200"
      >
        <Trash2 className="w-3.5 h-3.5" />
      </button>

      <ConfirmModal
        isOpen={confirmOpen}
        title="Delete document?"
        message={`Remove "${doc.fileName}" and all of its embedded chunks and chat history? This cannot be undone.`}
        confirmLabel="Delete"
        onConfirm={handleConfirmDelete}
        onCancel={() => setConfirmOpen(false)}
      />
    </motion.div>
  )
}
