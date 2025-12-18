import React, { Component, ErrorInfo, ReactNode } from 'react'
import { Box, Typography, Button, Paper } from '@mui/material'
import { useTheme } from '../contexts/ThemeContext'

interface Props {
  children: ReactNode
}

interface State {
  hasError: boolean
  error: Error | null
}

class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
  }

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error }
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error:', error, errorInfo)
  }

  public render() {
    if (this.state.hasError) {
      return <ErrorBoundaryContent error={this.state.error} />
    }

    return this.props.children
  }
}

// Separate functional component to use hooks
const ErrorBoundaryContent = ({ error }: { error: Error | null }) => {
  const { mode } = useTheme()
  const isDark = mode === 'dark'
  const textColor = isDark ? '#ffffff' : '#1e293b'
  const textColorSecondary = isDark ? 'rgba(255, 255, 255, 0.7)' : 'rgba(30, 41, 59, 0.7)'
  const cardBg = isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(255, 255, 255, 0.8)'
  const cardBorder = isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)'
  const buttonBg = isDark ? '#ffffff' : '#6366f1'
  const buttonColor = isDark ? '#000000' : '#ffffff'
  const bgColor = isDark ? '#000000' : '#f5f5f5'

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        bgcolor: bgColor,
        p: 4,
      }}
    >
      <Paper
        sx={{
          p: 4,
          maxWidth: 600,
          bgcolor: cardBg,
          backdropFilter: 'blur(20px)',
          border: `1px solid ${cardBorder}`,
          borderRadius: 3,
        }}
      >
        <Typography variant="h5" sx={{ color: textColor, mb: 2 }}>
          Something went wrong
        </Typography>
        <Typography variant="body1" sx={{ color: textColorSecondary, mb: 3 }}>
          {error?.message || 'An unexpected error occurred'}
        </Typography>
        <Button
          variant="contained"
          onClick={() => window.location.reload()}
          sx={{
            bgcolor: buttonBg,
            color: buttonColor,
            textTransform: 'none',
            fontWeight: 600,
            '&:hover': {
              bgcolor: isDark ? '#f5f5f5' : '#4f46e5',
            },
          }}
        >
          Reload Page
        </Button>
      </Paper>
    </Box>
  )
}

export default ErrorBoundary

