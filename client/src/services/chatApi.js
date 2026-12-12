import axios from 'axios'

const BASE = import.meta.env.VITE_API_URL || '/api'

export const askQuestion = (documentId, question) =>
  axios.post(`${BASE}/chat/${documentId}/ask`, { question })

export const getChatHistory = (documentId) =>
  axios.get(`${BASE}/chat/${documentId}/history`)

export const clearChatHistory = (documentId) =>
  axios.delete(`${BASE}/chat/${documentId}/history`)
