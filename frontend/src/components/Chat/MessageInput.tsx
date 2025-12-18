import { useState } from 'react'
import { TextField, IconButton, Paper } from '@mui/material'
import SendIcon from '@mui/icons-material/Send'
import { useTheme } from '../../contexts/ThemeContext'

interface MessageInputProps {
  onSend: (message: string) => void
  disabled?: boolean
}

const MessageInput = ({ onSend, disabled = false }: MessageInputProps) => {
  const [message, setMessage] = useState('')
  const { mode } = useTheme()

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (message.trim() && !disabled) {
      onSend(message)
      setMessage('')
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSubmit(e)
    }
  }

  return (
    <Paper 
      component="form" 
      onSubmit={handleSubmit} 
      elevation={0}
      sx={{ 
        display: 'flex', 
        gap: 1,
        p: 1.25,
        border: '1px solid',
        borderColor: disabled 
          ? mode === 'dark' ? 'rgba(255, 255, 255, 0.06)' : 'rgba(0, 0, 0, 0.06)'
          : mode === 'dark' ? 'rgba(99, 102, 241, 0.3)' : 'rgba(99, 102, 241, 0.25)',
        borderRadius: 2,
        background: mode === 'dark'
          ? 'linear-gradient(135deg, rgba(99, 102, 241, 0.08) 0%, rgba(168, 85, 247, 0.05) 100%)'
          : 'linear-gradient(135deg, rgba(99, 102, 241, 0.05) 0%, rgba(168, 85, 247, 0.03) 100%)',
        backdropFilter: 'blur(20px)',
        transition: 'all 0.2s ease',
        '&:focus-within': {
          borderColor: mode === 'dark' ? 'rgba(99, 102, 241, 0.5)' : 'rgba(99, 102, 241, 0.4)',
          background: mode === 'dark'
            ? 'linear-gradient(135deg, rgba(99, 102, 241, 0.12) 0%, rgba(168, 85, 247, 0.08) 100%)'
            : 'linear-gradient(135deg, rgba(99, 102, 241, 0.08) 0%, rgba(168, 85, 247, 0.05) 100%)',
          boxShadow: mode === 'dark' ? '0 0 0 3px rgba(99, 102, 241, 0.2)' : '0 0 0 3px rgba(99, 102, 241, 0.15)',
        },
      }}
    >
      <TextField
        fullWidth
        multiline
        maxRows={4}
        placeholder="Ask about design patterns, SOLID principles, or any OOD concept..."
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        onKeyDown={handleKeyDown}
        disabled={disabled}
        variant="standard"
        InputProps={{
          disableUnderline: true,
          sx: {
            fontSize: '1rem',
            color: mode === 'dark' ? '#ffffff' : '#1e293b',
          },
        }}
        InputLabelProps={{
          sx: { color: mode === 'dark' ? 'rgba(255, 255, 255, 0.7)' : 'rgba(30, 41, 59, 0.7)' },
        }}
        sx={{
          '& .MuiInputBase-root': {
            padding: 0,
          },
          '& .MuiInputBase-input::placeholder': {
            color: mode === 'dark' ? 'rgba(255, 255, 255, 0.4)' : 'rgba(30, 41, 59, 0.4)',
            opacity: 1,
          },
        }}
      />
      <IconButton
        type="submit"
        disabled={disabled || !message.trim()}
        sx={{ 
          alignSelf: 'flex-end',
          bgcolor: disabled || !message.trim() 
            ? mode === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(99, 102, 241, 0.1)'
            : mode === 'dark' ? '#ffffff' : '#6366f1',
          color: disabled || !message.trim() 
            ? mode === 'dark' ? 'rgba(255, 255, 255, 0.3)' : 'rgba(99, 102, 241, 0.3)'
            : mode === 'dark' ? '#000000' : '#ffffff',
          boxShadow: disabled || !message.trim()
            ? 'none'
            : mode === 'dark' 
              ? '0 4px 16px rgba(255, 255, 255, 0.2), inset 0 1px 0 rgba(255, 255, 255, 0.3)'
              : '0 4px 16px rgba(99, 102, 241, 0.3), inset 0 1px 0 rgba(168, 85, 247, 0.2)',
          '&:hover': {
            bgcolor: disabled || !message.trim() 
              ? mode === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(99, 102, 241, 0.1)'
              : mode === 'dark' ? '#f5f5f5' : '#5855eb',
            boxShadow: disabled || !message.trim()
              ? 'none'
              : mode === 'dark'
                ? '0 6px 24px rgba(255, 255, 255, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.4)'
                : '0 6px 24px rgba(99, 102, 241, 0.4), inset 0 1px 0 rgba(168, 85, 247, 0.3)',
            transform: disabled || !message.trim() ? 'none' : 'scale(1.05)',
          },
          transition: 'all 0.2s ease',
        }}
      >
        <SendIcon />
      </IconButton>
    </Paper>
  )
}

export default MessageInput

