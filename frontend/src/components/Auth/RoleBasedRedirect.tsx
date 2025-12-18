import { Navigate } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { RootState } from '../../store/store'
import { Box, CircularProgress } from '@mui/material'
import { useTheme } from '../../contexts/ThemeContext'

const RoleBasedRedirect = () => {
  const { isAuthenticated, user } = useSelector((state: RootState) => state.auth)
  const { mode } = useTheme()

  // Theme-aware colors
  const bgColor = mode === 'dark' ? '#000000' : '#f5f5f5'
  const textColor = mode === 'dark' ? '#ffffff' : '#1e293b'

  // Show loading while checking auth state
  if (isAuthenticated === undefined) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="100vh" bgcolor={bgColor}>
        <CircularProgress sx={{ color: textColor }} />
      </Box>
    )
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  // Redirect based on user role
  if (user?.role === 'FACULTY') {
    return <Navigate to="/faculty" replace />
  }

  // Default to chat for students
  return <Navigate to="/chat" replace />
}

export default RoleBasedRedirect

