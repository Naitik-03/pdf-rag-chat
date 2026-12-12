import { useState, useEffect, useCallback, useRef } from 'react'
import {
  listDocuments,
  uploadDocument,
  deleteDocument,
  getDocumentStatus,
} from '../services/documentApi'

export function useDocuments() {
  const [documents,      setDocuments]      = useState([])
  const [loading,        setLoading]        = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [uploading,      setUploading]      = useState(false)
  const [error,          setError]          = useState(null)

  const pollingRef = useRef({})

  const fetchDocuments = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await listDocuments()
      setDocuments(res.data.data)
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load documents.')
    } finally {
      setLoading(false)
    }
  }, [])

  const startPolling = useCallback((docId) => {
    if (pollingRef.current[docId]) return

    pollingRef.current[docId] = setInterval(async () => {
      try {
        const res = await getDocumentStatus(docId)
        const { status, pageCount, chunkCount, errorMessage } = res.data.data

        if (status === 'ready' || status === 'error') {
          setDocuments((prev) =>
            prev.map((d) =>
              d.id === docId
                ? { ...d, status, pageCount, chunkCount, errorMessage }
                : d
            )
          )
          clearInterval(pollingRef.current[docId])
          delete pollingRef.current[docId]
        }
      } catch {
        clearInterval(pollingRef.current[docId])
        delete pollingRef.current[docId]
      }
    }, 4000)
  }, [])

  const upload = useCallback(async (file) => {
    setUploading(true)
    setUploadProgress(0)
    setError(null)

    try {
      const formData = new FormData()
      formData.append('file', file)

      const res = await uploadDocument(formData, setUploadProgress)
      const newDoc = {
        id:        res.data.data.documentId,
        fileName:  res.data.data.fileName,
        fileSize:  res.data.data.fileSize,
        status:    'processing',
        createdAt: new Date().toISOString(),
      }

      setDocuments((prev) => [newDoc, ...prev])
      startPolling(newDoc.id)
    } catch (err) {
      const msg = err.response?.data?.message || 'Upload failed. Please try again.'
      setError(msg)
    } finally {
      setUploading(false)
      setUploadProgress(0)
    }
  }, [startPolling])

  const remove = useCallback(async (id) => {
    setError(null)
    try {
      await deleteDocument(id)
      setDocuments((prev) => prev.filter((d) => d.id !== id))
      if (pollingRef.current[id]) {
        clearInterval(pollingRef.current[id])
        delete pollingRef.current[id]
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete document.')
    }
  }, [])

  useEffect(() => {
    fetchDocuments()
    return () => {
      Object.values(pollingRef.current).forEach(clearInterval)
    }
  }, [fetchDocuments])

  useEffect(() => {
    documents
      .filter((d) => d.status === 'processing')
      .forEach((d) => startPolling(d.id))
  }, [documents, startPolling])

  const clearError = useCallback(() => setError(null), [])

  return {
    documents,
    loading,
    uploading,
    uploadProgress,
    error,
    clearError,
    upload,
    remove,
    refetch: fetchDocuments,
  }
}
