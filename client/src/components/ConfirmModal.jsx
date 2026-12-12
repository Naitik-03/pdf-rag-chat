import { motion, AnimatePresence } from 'framer-motion'
import { AlertTriangle, X } from 'lucide-react'

export default function ConfirmModal({
  isOpen,
  title = 'Confirm action',
  message,
  confirmLabel = 'Delete',
  cancelLabel = 'Cancel',
  onConfirm,
  onCancel,
}) {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-gray-950/70 backdrop-blur-sm px-4"
          onClick={onCancel}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 8 }}
            transition={{ duration: 0.2, type: 'spring', damping: 25 }}
            className="w-full max-w-sm glass-panel rounded-2xl p-6 shadow-2xl shadow-gray-950/50"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start gap-3 mb-4">
              <div className="w-9 h-9 rounded-xl bg-red-950/40 border border-red-900/30 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-4.5 h-4.5 text-red-400" size={18} />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="text-gray-100 text-base font-semibold">{title}</h3>
                <p className="text-gray-400 text-sm mt-1.5 leading-relaxed">{message}</p>
              </div>
              <button onClick={onCancel} className="text-gray-600 hover:text-gray-400 transition-colors">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={onCancel}
                className="btn-ghost !text-xs"
              >
                {cancelLabel}
              </button>
              <button
                type="button"
                onClick={onConfirm}
                className="px-4 py-1.5 text-xs font-medium text-red-300 bg-red-950/50 hover:bg-red-900/40 border border-red-900/40 rounded-lg transition-all duration-200"
              >
                {confirmLabel}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
