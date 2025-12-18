import { useEffect, useState } from 'react'
import {
  Box,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  Typography,
  IconButton,
  Divider,
  Paper,
  CircularProgress,
  Tooltip,
} from '@mui/material'
import { Add, Chat, Delete } from '@mui/icons-material'
import { useDispatch, useSelector } from 'react-redux'
import { format } from 'date-fns'
import { RootState } from '../../store/store'
import { setSessions, setLoadingSessions, setSession, setMessages, clearSession, addSession, setLoading, removeSession } from '../../store/slices/chatSlice'
import { getUserSessions, createSession, getConversationHistory, endSession } from '../../services/api'
import { useTheme } from '../../contexts/ThemeContext'

const ChatSidebar = () => {
  const dispatch = useDispatch()
  const { sessions, currentSession, isLoadingSessions } = useSelector((state: RootState) => state.chat)
  const { user } = useSelector((state: RootState) => state.auth)
  const { mode } = useTheme()
  const [isCreatingSession, setIsCreatingSession] = useState(false)

  // Load sessions on mount and when user changes
  useEffect(() => {
    if (user) {
      loadSessions()
    }
  }, [user])

  const loadSessions = async () => {
    if (!user) return

    try {
      dispatch(setLoadingSessions(true))
      const userSessions = await getUserSessions(user.userId)
      // Filter out inactive (deleted) sessions - only show active sessions
      const activeSessions = userSessions.filter(session => session.isActive === true)
      dispatch(setSessions(activeSessions))
    } catch (err: any) {
      console.error('Failed to load sessions:', err)
    } finally {
      dispatch(setLoadingSessions(false))
    }
  }

  const handleCreateNewChat = async () => {
    if (!user || isCreatingSession) return

    try {
      setIsCreatingSession(true)
      const newSession = await createSession({ userId: user.userId })
      dispatch(addSession(newSession))
      dispatch(setSession(newSession))
      dispatch(setMessages([]))
    } catch (err: any) {
      console.error('Failed to create session:', err)
    } finally {
      setIsCreatingSession(false)
    }
  }

  const handleSelectSession = async (sessionId: string) => {
    if (currentSession?.sessionId === sessionId) return

    try {
      dispatch(setLoading(true))
      const history = await getConversationHistory(sessionId)
      const formattedMessages = history.messages.map(msg => ({
        ...msg,
        senderType: msg.senderType as 'USER' | 'BOT' | 'SYSTEM',
      }))
      const session = sessions.find(s => s.sessionId === sessionId)
      if (session) {
        dispatch(setSession(session))
        dispatch(setMessages(formattedMessages))
      }
    } catch (err: any) {
      console.error('Failed to load session:', err)
    } finally {
      dispatch(setLoading(false))
    }
  }

  const handleDeleteSession = async (e: React.MouseEvent, sessionId: string) => {
    e.stopPropagation()
    if (!confirm('Are you sure you want to delete this conversation?')) return

    try {
      // Optimistically remove from UI immediately
      dispatch(removeSession(sessionId))
      
      // If this was the current session, clear it (don't auto-create new one)
      if (currentSession?.sessionId === sessionId) {
        dispatch(clearSession())
      }
      
      // Call backend to end the session (marks as inactive)
      await endSession(sessionId)
      // No need to reload - we already optimistically removed it from UI
      // The filter in loadSessions will prevent inactive sessions from appearing
    } catch (err: any) {
      console.error('Failed to delete session:', err)
      // On error, reload sessions to restore state
      await loadSessions()
      // Show error to user
      alert('Failed to delete conversation. Please try again.')
    }
  }

  const formatSessionTitle = (session: any) => {
    if (session.messageCount > 0) {
      return `Chat ${format(new Date(session.startTime), 'MMM d, h:mm a')}`
    }
    return 'New Chat'
  }

  return (
    <Paper
      elevation={0}
      sx={{
        width: 280,
        height: '100vh',
        display: 'flex',
        flexDirection: 'column',
        borderRight: mode === 'dark' ? '1px solid rgba(99, 102, 241, 0.15)' : '1px solid rgba(99, 102, 241, 0.12)',
        background: mode === 'dark'
          ? 'linear-gradient(180deg, rgba(99, 102, 241, 0.05) 0%, rgba(168, 85, 247, 0.03) 100%)'
          : 'linear-gradient(180deg, rgba(99, 102, 241, 0.03) 0%, rgba(168, 85, 247, 0.02) 100%)',
        backdropFilter: 'blur(30px)',
        borderRadius: 0,
      }}
    >
      {/* Header */}
      <Box
        sx={{
          p: 2,
          borderBottom: mode === 'dark' ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid rgba(0, 0, 0, 0.08)',
          bgcolor: 'transparent',
        }}
      >
        <Tooltip title="Start a new conversation">
          <IconButton
            onClick={handleCreateNewChat}
            disabled={isCreatingSession}
            sx={{
              width: '100%',
              justifyContent: 'flex-start',
              gap: 1,
              p: 1.5,
              borderRadius: 3,
              background: mode === 'dark'
                ? 'linear-gradient(135deg, rgba(99, 102, 241, 0.15) 0%, rgba(168, 85, 247, 0.1) 100%)'
                : 'linear-gradient(135deg, rgba(99, 102, 241, 0.1) 0%, rgba(168, 85, 247, 0.08) 100%)',
              color: mode === 'dark' ? '#ffffff' : '#1e293b',
              border: mode === 'dark' ? '1px solid rgba(99, 102, 241, 0.3)' : '1px solid rgba(99, 102, 241, 0.2)',
              '&:hover': {
                bgcolor: mode === 'dark' ? 'rgba(255, 255, 255, 0.15)' : 'rgba(99, 102, 241, 0.15)',
                borderColor: mode === 'dark' ? 'rgba(255, 255, 255, 0.25)' : 'rgba(99, 102, 241, 0.3)',
              },
              '&:disabled': {
                bgcolor: mode === 'dark' ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.05)',
                borderColor: mode === 'dark' ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.05)',
              },
              transition: 'all 0.2s ease',
            }}
          >
            {isCreatingSession ? (
              <CircularProgress size={20} sx={{ color: mode === 'dark' ? '#ffffff' : '#6366f1' }} />
            ) : (
              <Add />
            )}
            <Typography variant="body2" sx={{ fontWeight: 600, color: mode === 'dark' ? '#ffffff' : '#1e293b' }}>
              New Chat
            </Typography>
          </IconButton>
        </Tooltip>
      </Box>

      {/* Sessions List */}
      <Box sx={{ 
        flexGrow: 1, 
        overflow: 'auto',
        '&::-webkit-scrollbar': {
          width: '6px',
        },
        '&::-webkit-scrollbar-track': {
          background: mode === 'dark' ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.05)',
        },
        '&::-webkit-scrollbar-thumb': {
          background: mode === 'dark' ? 'rgba(255, 255, 255, 0.2)' : 'rgba(0, 0, 0, 0.2)',
          borderRadius: '3px',
          '&:hover': {
            background: mode === 'dark' ? 'rgba(255, 255, 255, 0.3)' : 'rgba(0, 0, 0, 0.3)',
          },
        },
      }}>
        {isLoadingSessions ? (
          <Box display="flex" justifyContent="center" alignItems="center" minHeight="200px">
            <CircularProgress sx={{ color: mode === 'dark' ? '#ffffff' : '#6366f1' }} />
          </Box>
        ) : sessions.length === 0 ? (
          <Box sx={{ p: 3, textAlign: 'center' }}>
            <Typography variant="body2" sx={{ color: mode === 'dark' ? 'rgba(255, 255, 255, 0.5)' : 'rgba(0, 0, 0, 0.5)' }}>
              No conversations yet. Start a new chat!
            </Typography>
          </Box>
        ) : (
          <List sx={{ p: 0 }}>
            {sessions.map((session, index) => (
              <Box key={session.sessionId}>
                <ListItem disablePadding>
                  <ListItemButton
                    onClick={() => handleSelectSession(session.sessionId)}
                    selected={currentSession?.sessionId === session.sessionId}
                    sx={{
                      py: 1.5,
                      px: 2,
                      '&.Mui-selected': {
                        background: mode === 'dark'
                          ? 'linear-gradient(90deg, rgba(99, 102, 241, 0.15) 0%, rgba(168, 85, 247, 0.1) 100%)'
                          : 'linear-gradient(90deg, rgba(99, 102, 241, 0.1) 0%, rgba(168, 85, 247, 0.08) 100%)',
                        borderLeft: mode === 'dark' ? '2px solid rgba(99, 102, 241, 0.6)' : '2px solid rgba(99, 102, 241, 0.8)',
                        '&:hover': {
                          bgcolor: mode === 'dark' ? 'rgba(255, 255, 255, 0.15)' : 'rgba(99, 102, 241, 0.15)',
                        },
                      },
                      '&:hover': {
                        bgcolor: mode === 'dark' ? 'rgba(255, 255, 255, 0.05)' : 'rgba(99, 102, 241, 0.08)',
                      },
                      transition: 'all 0.2s ease',
                    }}
                  >
                    <Chat sx={{ mr: 1.5, fontSize: 20, color: mode === 'dark' ? 'rgba(255, 255, 255, 0.6)' : 'rgba(30, 41, 59, 0.6)' }} />
                    <ListItemText
                      primary={
                        <Typography
                          variant="body2"
                          sx={{
                            fontWeight: currentSession?.sessionId === session.sessionId ? 600 : 400,
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                            color: mode === 'dark' ? '#ffffff' : '#1e293b',
                          }}
                        >
                          {formatSessionTitle(session)}
                        </Typography>
                      }
                      secondary={
                        <Typography variant="caption" sx={{ color: mode === 'dark' ? 'rgba(255, 255, 255, 0.5)' : 'rgba(30, 41, 59, 0.5)' }}>
                          {session.messageCount} {session.messageCount === 1 ? 'message' : 'messages'}
                        </Typography>
                      }
                    />
                    <IconButton
                      size="small"
                      onClick={(e) => handleDeleteSession(e, session.sessionId)}
                      sx={{
                        color: mode === 'dark' ? 'rgba(255, 255, 255, 0.4)' : 'rgba(30, 41, 59, 0.4)',
                        '&:hover': {
                          color: mode === 'dark' ? '#ff5252' : '#dc2626',
                          bgcolor: mode === 'dark' ? 'rgba(255, 82, 82, 0.1)' : 'rgba(220, 38, 38, 0.1)',
                        },
                        transition: 'all 0.2s ease',
                      }}
                    >
                      <Delete fontSize="small" />
                    </IconButton>
                  </ListItemButton>
                </ListItem>
                {index < sessions.length - 1 && <Divider sx={{ borderColor: mode === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)' }} />}
              </Box>
            ))}
          </List>
        )}
      </Box>
    </Paper>
  )
}

export default ChatSidebar

