import { Routes, Route, Navigate } from 'react-router-dom'
import { Container, Box } from '@mui/material'
import Header from './components/Layout/Header'
import Chat from './components/Chat/Chat'
import ChatSidebar from './components/Chat/ChatSidebar'
import Login from './components/Auth/Login'
import Register from './components/Auth/Register'
import ProtectedRoute from './components/Auth/ProtectedRoute'
import RoleBasedRedirect from './components/Auth/RoleBasedRedirect'
import FacultyPortal from './components/Faculty/FacultyPortal'
import ErrorBoundary from './components/ErrorBoundary'
import { useTheme } from './contexts/ThemeContext'

function App() {
  const { mode } = useTheme()
  
  return (
    <Box 
      className="App" 
      sx={{ 
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        bgcolor: mode === 'dark' ? '#000000' : '#f0f2f5',
        backgroundImage: mode === 'dark' 
          ? `
            radial-gradient(circle at 20% 20%, rgba(99, 102, 241, 0.08) 0%, transparent 50%),
            radial-gradient(circle at 80% 80%, rgba(168, 85, 247, 0.06) 0%, transparent 50%),
            radial-gradient(circle at 50% 50%, rgba(59, 130, 246, 0.04) 0%, transparent 50%),
            linear-gradient(180deg, #000000 0%, #0a0a0a 100%)
          `
          : `
            radial-gradient(circle at 20% 20%, rgba(99, 102, 241, 0.03) 0%, transparent 50%),
            radial-gradient(circle at 80% 80%, rgba(168, 85, 247, 0.02) 0%, transparent 50%),
            radial-gradient(circle at 50% 50%, rgba(59, 130, 246, 0.02) 0%, transparent 50%),
            linear-gradient(180deg, #f0f2f5 0%, #e5e7eb 100%)
          `,
        transition: 'background-color 0.3s ease, background-image 0.3s ease',
      }}
    >
      <ErrorBoundary>
        <Header />
        <Routes>
          <Route path="/" element={<RoleBasedRedirect />} />
          <Route 
            path="/chat" 
            element={
              <ProtectedRoute>
                <Box sx={{ display: 'flex', flex: 1, overflow: 'hidden', gap: 0 }}>
                  <ChatSidebar />
                  <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                    <Chat />
                  </Box>
                </Box>
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/faculty/*" 
            element={
              <ProtectedRoute>
                <FacultyPortal />
              </ProtectedRoute>
            } 
          />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
        </Routes>
      </ErrorBoundary>
    </Box>
  )
}

export default App

