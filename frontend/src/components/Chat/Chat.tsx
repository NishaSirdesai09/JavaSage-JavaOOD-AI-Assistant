import { useEffect, useRef, useState } from 'react'
import { Box, Paper, Typography, CircularProgress, Alert } from '@mui/material'
import { useDispatch, useSelector } from 'react-redux'
import { RootState } from '../../store/store'
import { setSession, setMessages, setError, setLoading, addMessage, updateSession, addSession } from '../../store/slices/chatSlice'
import MessageList from './MessageList'
import MessageInput from './MessageInput'
import { createSession, getConversationHistory, sendMessage, getSession } from '../../services/api'
import type { MessageRequest } from '../../types'
import { useTheme } from '../../contexts/ThemeContext'

const Chat = () => {
  const dispatch = useDispatch()
  const { currentSession, messages, isLoading, error, sessions, isLoadingSessions } = useSelector(
    (state: RootState) => state.chat
  )
  const { user } = useSelector((state: RootState) => state.auth)
  const { mode } = useTheme()
  const [isSending, setIsSending] = useState(false)
  const messagesRef = useRef(messages)

  // Keep messagesRef in sync with messages
  useEffect(() => {
    messagesRef.current = messages
  }, [messages])

  // Ref to the bottom of the message list for auto-scroll
  const messagesEndRef = useRef<HTMLDivElement | null>(null)
  const hasInitialized = useRef(false)

  // Load existing session only once on first mount, never auto-create new sessions
  useEffect(() => {
    const loadExistingSession = async () => {
      if (!user) {
        dispatch(setError('Please login to start chatting'))
        return
      }

      // Only initialize once on mount, never re-initialize when session is cleared
      if (hasInitialized.current) {
        return
      }

      // Wait for ChatSidebar to finish loading sessions first
      if (isLoadingSessions) {
        return
      }

      // Check if there's already a current session
      if (currentSession) {
        hasInitialized.current = true
        return
      }

      // Only load existing sessions if they exist - don't create new ones automatically
      if (sessions.length > 0) {
        const mostRecentSession = sessions[0]
        dispatch(setSession(mostRecentSession))
        hasInitialized.current = true
        
        // Load conversation history if exists
        if (mostRecentSession.messageCount > 0) {
          try {
            const history = await getConversationHistory(mostRecentSession.sessionId)
            const formattedMessages = history.messages.map(msg => ({
              ...msg,
              senderType: msg.senderType as 'USER' | 'BOT' | 'SYSTEM',
            }))
            dispatch(setMessages(formattedMessages))
          } catch (err) {
            console.error('Failed to load history:', err)
          }
        }
        return
      }

      // No sessions exist - don't create one automatically
      // User must click "New Chat" button to create a session
      hasInitialized.current = true
      dispatch(setLoading(false))
    }

    // Initialize when user exists and sessions are loaded
    if (user && !hasInitialized.current) {
      loadExistingSession()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, sessions.length, isLoadingSessions]) // React when sessions are loaded

  const handleSendMessage = async (content: string) => {
    if (!content.trim() || isSending) return

    // Create session on-demand if it doesn't exist
    let session = currentSession
    if (!session && user) {
      try {
        dispatch(setLoading(true))
        session = await createSession({ userId: user.userId })
        dispatch(setSession(session))
        // Add session to sidebar list
        dispatch(addSession(session))
      } catch (err: any) {
        dispatch(setError(err.message || 'Failed to create session'))
        return
      } finally {
        dispatch(setLoading(false))
      }
    }

    if (!session) {
      dispatch(setError('Please login to start chatting'))
      return
    }

    try {
      setIsSending(true)

      // 1) Optimistically add the user's message immediately so it shows while waiting
      const userMessage = {
        messageId: `temp-${Date.now()}`, // Temporary ID
        content: content,
        senderType: 'USER' as const,
        timestamp: new Date().toISOString(),
      }
      dispatch(addMessage(userMessage))

      // 2) Send request to backend
      const request: MessageRequest = {
        sessionId: session.sessionId,
        content: content.trim(),
      }
      const response = await sendMessage(request)

      // 3) Append bot's response when it arrives
      const botMessage = {
        messageId: response.messageId,
        content: response.content,
        senderType: 'BOT' as const,
        timestamp: response.timestamp,
        responseSource: response.responseSource,
        confidenceScore: response.confidenceScore,
      }
      dispatch(addMessage(botMessage))

      // 4) Refresh session to update message count
      try {
        const updatedSession = await getSession(session.sessionId)
        dispatch(updateSession(updatedSession))
        if (session.sessionId === updatedSession.sessionId) {
          dispatch(setSession(updatedSession))
        }
      } catch (err) {
        // Silently fail - session update is not critical
        console.error('Failed to refresh session:', err)
      }
    } catch (err: any) {
      dispatch(setError(err.message || 'Failed to send message'))
    } finally {
      setIsSending(false)
    }
  }

  // Auto-scroll to bottom whenever messages update or typing state changes
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth', block: 'end' })
    }
  }, [messages, isSending])

  if (isLoading && !currentSession) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress sx={{ color: mode === 'dark' ? '#ffffff' : '#6366f1' }} />
      </Box>
    )
  }

  if (error && !currentSession) {
    return (
      <Alert 
        severity="error" 
        sx={{ 
          mt: 2,
          bgcolor: mode === 'dark' ? 'rgba(244, 67, 54, 0.1)' : 'rgba(244, 67, 54, 0.08)',
          border: mode === 'dark' ? '1px solid rgba(244, 67, 54, 0.3)' : '1px solid rgba(244, 67, 54, 0.2)',
          color: mode === 'dark' ? '#ff5252' : '#dc2626',
          '& .MuiAlert-icon': {
            color: mode === 'dark' ? '#ff5252' : '#dc2626',
          },
        }}
      >
        {error}
      </Alert>
    )
  }

  return (
    <Paper
      elevation={0}
      sx={{
        height: 'calc(100vh - 80px)',
        display: 'flex',
        flexDirection: 'column',
        borderRadius: 0,
        overflow: 'hidden',
        background: 'transparent',
        border: 'none',
        boxShadow: 'none',
      }}
    >
      <Box
        sx={{
          px: 3,
          py: 1.5,
          background: mode === 'dark'
            ? 'linear-gradient(135deg, rgba(99, 102, 241, 0.08) 0%, rgba(168, 85, 247, 0.05) 100%)'
            : 'linear-gradient(135deg, rgba(99, 102, 241, 0.05) 0%, rgba(168, 85, 247, 0.03) 100%)',
          borderBottom: mode === 'dark' ? '1px solid rgba(99, 102, 241, 0.2)' : '1px solid rgba(99, 102, 241, 0.15)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          backdropFilter: 'blur(10px)',
        }}
      >
        <Typography 
          variant="h6" 
          sx={{ 
            fontWeight: 600, 
            color: mode === 'dark' ? 'rgba(255, 255, 255, 0.9)' : 'rgba(30, 41, 59, 0.9)', 
            letterSpacing: '-0.01em',
            fontSize: '1rem',
          }}
        >
          Java OOD AI Assistant
        </Typography>
      </Box>

      <Box
        sx={{
          flexGrow: 1,
          overflow: 'auto',
          px: 4,
          py: 3,
          bgcolor: 'transparent',
          '&::-webkit-scrollbar': {
            width: '6px',
          },
          '&::-webkit-scrollbar-track': {
            background: 'transparent',
          },
          '&::-webkit-scrollbar-thumb': {
            background: mode === 'dark' ? 'rgba(255, 255, 255, 0.15)' : 'rgba(0, 0, 0, 0.15)',
            borderRadius: '3px',
            '&:hover': {
              background: mode === 'dark' ? 'rgba(255, 255, 255, 0.25)' : 'rgba(0, 0, 0, 0.25)',
            },
          },
        }}
      >
        <MessageList messages={messages} isTyping={isSending} />
        <div ref={messagesEndRef} />
        {messages.length === 0 && !isLoading && (
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              height: '100%',
              color: mode === 'dark' ? 'rgba(255, 255, 255, 0.4)' : 'rgba(0, 0, 0, 0.4)',
            }}
          >
            <Typography variant="body1" sx={{ mb: 1, fontWeight: 500, color: mode === 'dark' ? 'rgba(255, 255, 255, 0.6)' : 'rgba(0, 0, 0, 0.6)' }}>
              Start a conversation
            </Typography>
            <Typography variant="body2" sx={{ color: mode === 'dark' ? 'rgba(255, 255, 255, 0.4)' : 'rgba(0, 0, 0, 0.4)', fontSize: '0.875rem' }}>
              Ask about design patterns, SOLID principles, or any OOD concept
            </Typography>
          </Box>
        )}
      </Box>

      <Box
        sx={{
          borderTop: mode === 'dark' ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid rgba(0, 0, 0, 0.08)',
          px: 4,
          py: 2.5,
          bgcolor: 'transparent',
        }}
      >
        <MessageInput onSend={handleSendMessage} disabled={isSending} />
      </Box>
    </Paper>
  )
}

export default Chat

