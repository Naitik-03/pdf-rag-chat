import axios from 'axios'

const BASE = import.meta.env.VITE_API_URL || '/api'

export const uploadDocument = (formData, onProgress) =>
  axios.post(`${BASE}/pdf/upload`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    onUploadProgress: (e) =>
      onProgress?.(Math.round((e.loaded * 100) / e.total)),
  })

export const listDocuments = () =>
  axios.get(`${BASE}/pdf/list`)

export const getDocument = (id) =>
  axios.get(`${BASE}/pdf/${id}`)

export const getDocumentStatus = (id) =>
  axios.get(`${BASE}/pdf/${id}/status`)

export const deleteDocument = (id) =>
  axios.delete(`${BASE}/pdf/${id}`)
