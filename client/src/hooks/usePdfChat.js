import { useState, useEffect, useCallback } from 'react'
import { askQuestion, getChatHistory, clearChatHistory } from '../services/chatApi'

export function usePdfChat(documentId) {
  const [messages, setMessages] = useState([])
  const [loading,  setLoading]  = useState(false)
  const [error,    setError]    = useState(null)

  useEffect(() => {
    if (!documentId) return

    setMessages([])
    setError(null)

    getChatHistory(documentId)
      .then((res) => {
        const history = res.data.data.map((m) => ({
          role:    m.role,
          content: m.content,
        }))
        setMessages(history)
      })
      .catch(() => {
        setMessages([])
      })
  }, [documentId])

  const sendMessage = useCallback(async (question) => {
    if (!question.trim() || loading) return

    setMessages((prev) => [...prev, { role: 'user', content: question.trim() }])
    setLoading(true)
    setError(null)

    try {
      const res                 = await askQuestion(documentId, question.trim())
      const { answer, sources } = res.data.data

      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: answer, sources: sources || [] },
      ])
    } catch (err) {
      const errMsg = err.response?.data?.message || 'Failed to get an answer. Please try again.'
      setError(errMsg)
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: `⚠️ ${errMsg}`, sources: [], isError: true },
      ])
    } finally {
      setLoading(false)
    }
  }, [documentId, loading])

  const clearChat = useCallback(async () => {
    setMessages([])
    setError(null)
    try {
      await clearChatHistory(documentId)
    } catch {
      // UI is already cleared; ignore background failure
    }
  }, [documentId])

  return { messages, loading, error, sendMessage, clearChat }
}
