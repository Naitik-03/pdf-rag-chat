import { motion } from 'framer-motion'
import { FileX, Upload } from 'lucide-react'
import DocumentCard from './DocumentCard'

export default function DocumentList({ documents, loading, error, onDelete }) {
  if (loading) {
    return (
      <div className="space-y-3">
        {[1, 2, 3].map((i) => (
          <div key={i} className="glass-panel rounded-xl p-4 flex gap-3 items-center">
            <div className="w-10 h-10 bg-gray-800 rounded-xl animate-pulse" />
            <div className="flex-1 space-y-2">
              <div className="h-3.5 bg-gray-800 rounded-lg w-2/3 animate-pulse" />
              <div className="h-2.5 bg-gray-800/60 rounded-lg w-1/3 animate-pulse" />
            </div>
            <div className="w-20 h-6 bg-gray-800 rounded-full animate-pulse" />
            <div className="w-16 h-7 bg-gray-800 rounded-lg animate-pulse" />
          </div>
        ))}
      </div>
    )
  }

  if (error) {
    return (
      <div className="bg-red-950/30 border border-red-900/30 rounded-xl p-4 text-red-400 text-sm">
        {error}
      </div>
    )
  }

  if (documents.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="glass-panel border-dashed rounded-2xl p-12 text-center"
      >
        <div className="mx-auto w-12 h-12 rounded-xl bg-gray-800/60 flex items-center justify-center mb-4">
          <FileX className="w-6 h-6 text-gray-600" />
        </div>
        <p className="text-gray-400 text-sm font-medium">No documents yet</p>
        <p className="text-gray-600 text-xs mt-1.5 flex items-center justify-center gap-1.5">
          <Upload className="w-3 h-3" />
          Upload a PDF above to get started
        </p>
      </motion.div>
    )
  }

  return (
    <div className="space-y-2.5">
      {documents.map((doc, i) => (
        <DocumentCard key={doc.id} doc={doc} onDelete={onDelete} index={i} />
      ))}
    </div>
  )
}
