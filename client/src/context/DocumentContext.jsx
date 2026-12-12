import { createContext, useContext, useState } from 'react'

const DocumentContext = createContext(null)

export function DocumentProvider({ children }) {
  const [selectedDocument, setSelectedDocument] = useState(null)

  return (
    <DocumentContext.Provider value={{ selectedDocument, setSelectedDocument }}>
      {children}
    </DocumentContext.Provider>
  )
}

export function useDocumentContext() {
  const ctx = useContext(DocumentContext)
  if (!ctx) throw new Error('useDocumentContext must be used inside <DocumentProvider>')
  return ctx
}
