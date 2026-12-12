import { motion } from 'framer-motion'
import { BookOpen, Hash } from 'lucide-react'

export default function SourceCitation({ source, index }) {
  const matchPercent = (source.score * 100).toFixed(1)

  return (
    <motion.div
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      className="bg-gray-900/60 border border-gray-700/30 rounded-lg p-2.5 text-xs"
    >
      <div className="flex items-center gap-1.5 mb-1.5">
        <BookOpen className="w-3 h-3 text-gray-500" />
        <span className="font-semibold text-gray-300">Source {index}</span>
        {source.pageNumber && (
          <span className="text-gray-600 flex items-center gap-0.5">
            <Hash className="w-2.5 h-2.5" />
            Page {source.pageNumber}
          </span>
        )}
        <span className="ml-auto text-gray-500 font-mono text-[10px] bg-gray-800/60 px-1.5 py-0.5 rounded">
          {matchPercent}%
        </span>
      </div>
      <p className="text-gray-500 italic leading-relaxed line-clamp-3">
        "{source.text}"
      </p>
    </motion.div>
  )
}
