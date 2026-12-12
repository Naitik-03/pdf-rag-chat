import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { DocumentProvider } from './context/DocumentContext'
import HomePage from './pages/HomePage'
import ChatPage from './pages/ChatPage'

export default function App() {
  return (
    <DocumentProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/"                 element={<HomePage />} />
          <Route path="/chat/:documentId" element={<ChatPage />} />
          <Route path="*"                 element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </DocumentProvider>
  )
}
