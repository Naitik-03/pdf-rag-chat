import { motion } from 'framer-motion'
import { Upload, FileText, Sparkles, ArrowRight, Zap } from 'lucide-react'
import Navbar from '../components/Navbar'
import PdfUploader from '../components/PdfUploader'
import DocumentList from '../components/DocumentList'
import { useDocuments } from '../hooks/useDocuments'

export default function HomePage() {
  const {
    documents,
    loading,
    uploading,
    uploadProgress,
    error,
    clearError,
    upload,
    remove,
  } = useDocuments()

  return (
    <div className="min-h-screen bg-gray-950 flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-3xl w-full mx-auto px-4 py-10 space-y-8">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center pt-4 pb-2"
        >
          <div className="relative inline-block mb-4">
            <div className="w-14 h-14 rounded-2xl bg-gray-800/60 border border-gray-700/30 flex items-center justify-center mx-auto">
              <Sparkles className="w-7 h-7 text-gray-500" />
            </div>
            <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-gray-800 border border-gray-700/30 flex items-center justify-center">
              <Zap className="w-2.5 h-2.5 text-gray-500" />
            </div>
          </div>
          <h1 className="text-2xl font-bold text-gray-100 tracking-tight">
            Chat with your PDFs
          </h1>
          <p className="text-gray-500 text-sm mt-2 max-w-md mx-auto">
            Upload documents and get AI-powered answers sourced directly from your files
          </p>
        </motion.div>

        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15, duration: 0.4 }}
        >
          <div className="flex items-center gap-2 mb-3">
            <Upload className="w-4 h-4 text-gray-600" />
            <h2 className="text-gray-300 text-sm font-semibold">Upload PDF</h2>
          </div>
          <PdfUploader
            onUpload={upload}
            uploading={uploading}
            progress={uploadProgress}
          />
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-3 bg-red-950/30 border border-red-900/30 text-red-400 text-sm rounded-xl px-4 py-2.5 flex items-center justify-between gap-2"
            >
              <span>{error}</span>
              <button
                type="button"
                onClick={clearError}
                className="text-xs text-red-500 hover:text-red-300 underline shrink-0 transition-colors"
              >
                Dismiss
              </button>
            </motion.div>
          )}
        </motion.section>

        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25, duration: 0.4 }}
        >
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <FileText className="w-4 h-4 text-gray-600" />
              <h2 className="text-gray-300 text-sm font-semibold">
                Your Documents
                {documents.length > 0 && (
                  <span className="ml-2 text-xs text-gray-600 font-normal bg-gray-800/60 px-2 py-0.5 rounded-full">
                    {documents.length}
                  </span>
                )}
              </h2>
            </div>
          </div>
          <DocumentList
            documents={documents}
            loading={loading}
            error={null}
            onDelete={remove}
          />
        </motion.section>

        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35, duration: 0.4 }}
          className="glass-panel rounded-2xl px-5 py-4"
        >
          <p className="text-gray-300 text-sm font-medium mb-3 flex items-center gap-2">
            <Zap className="w-3.5 h-3.5 text-gray-500" />
            How it works
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {[
              { step: '1', text: 'Upload a PDF — it gets parsed and embedded automatically' },
              { step: '2', text: 'Wait for status to show Ready' },
              { step: '3', text: 'Click Chat to ask questions about that document' },
              { step: '4', text: 'Answers come only from your selected document' },
            ].map((item) => (
              <div key={item.step} className="flex items-start gap-2.5 text-xs text-gray-500">
                <span className="shrink-0 w-5 h-5 rounded-md bg-gray-800/80 border border-gray-700/30 flex items-center justify-center text-gray-400 font-semibold text-[10px]">
                  {item.step}
                </span>
                <span className="pt-0.5">{item.text}</span>
              </div>
            ))}
          </div>
        </motion.section>
      </main>
    </div>
  )
}
