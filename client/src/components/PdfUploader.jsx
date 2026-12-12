import { useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Upload, FileWarning, Loader2 } from 'lucide-react'

export default function PdfUploader({ onUpload, uploading, progress }) {
  const inputRef = useRef()
  const [dragging, setDragging] = useState(false)
  const [dragError, setDragError] = useState('')

  const handleFile = (file) => {
    setDragError('')
    if (!file) return
    if (file.type !== 'application/pdf') {
      setDragError('Only PDF files are supported.')
      return
    }
    if (file.size > 50 * 1024 * 1024) {
      setDragError('File size must be under 50 MB.')
      return
    }
    onUpload(file)
  }

  const onDrop = (e) => {
    e.preventDefault()
    setDragging(false)
    handleFile(e.dataTransfer.files[0])
  }

  return (
    <div>
      <motion.div
        onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        onClick={() => !uploading && inputRef.current.click()}
        whileHover={!uploading ? { scale: 1.005 } : {}}
        whileTap={!uploading ? { scale: 0.995 } : {}}
        className={`
          relative overflow-hidden rounded-2xl p-8 text-center select-none
          transition-all duration-300
          ${uploading
            ? 'glass-panel cursor-not-allowed opacity-70'
            : dragging
              ? 'glass-panel border-gray-500 cursor-copy shadow-lg shadow-gray-900/30'
              : 'glass-panel hover:border-gray-600 cursor-pointer'
          }
        `}
      >
        <div className="absolute inset-0 bg-grid-pattern bg-grid-24 animate-grid-fade opacity-[0.03]" />

        <input
          ref={inputRef}
          type="file"
          accept=".pdf,application/pdf"
          className="hidden"
          onChange={(e) => handleFile(e.target.files[0])}
          disabled={uploading}
        />

        <div className="relative z-10">
          <motion.div
            className="mx-auto w-14 h-14 rounded-2xl bg-gray-800/80 border border-gray-700/50 flex items-center justify-center mb-4"
            animate={dragging ? { y: -4, scale: 1.05 } : { y: 0, scale: 1 }}
            transition={{ type: 'spring', stiffness: 300, damping: 20 }}
          >
            {uploading ? (
              <Loader2 className="w-6 h-6 text-gray-400 animate-spin" />
            ) : (
              <Upload className="w-6 h-6 text-gray-400" />
            )}
          </motion.div>

          {uploading ? (
            <div>
              <p className="text-gray-400 text-sm font-medium">Uploading document…</p>
              {progress > 0 && (
                <div className="mt-4 mx-auto max-w-xs">
                  <div className="h-1 bg-gray-800 rounded-full overflow-hidden">
                    <motion.div
                      className="h-full bg-gradient-to-r from-gray-500 to-gray-300 rounded-full"
                      initial={{ width: 0 }}
                      animate={{ width: `${progress}%` }}
                      transition={{ duration: 0.3 }}
                    />
                  </div>
                  <p className="text-gray-500 text-xs mt-2">{progress}%</p>
                </div>
              )}
            </div>
          ) : (
            <>
              <p className="text-gray-300 text-sm font-medium">
                Drop a PDF here, or{' '}
                <span className="text-gray-100 underline underline-offset-2 decoration-gray-500">
                  browse files
                </span>
              </p>
              <p className="text-gray-600 text-xs mt-2 flex items-center justify-center gap-1.5">
                <span className="w-1 h-1 rounded-full bg-gray-600" />
                PDF only
                <span className="w-1 h-1 rounded-full bg-gray-600" />
                Max 50 MB
              </p>
            </>
          )}
        </div>
      </motion.div>

      <AnimatePresence>
        {dragError && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="mt-3 flex items-center gap-2 text-sm text-red-400 bg-red-950/30 border border-red-900/30 rounded-xl px-4 py-2.5"
          >
            <FileWarning className="w-4 h-4 shrink-0" />
            {dragError}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
