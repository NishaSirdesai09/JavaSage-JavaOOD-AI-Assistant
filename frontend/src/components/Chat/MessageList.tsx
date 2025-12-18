import { Box, Paper, Typography, Avatar, Chip, Fade, IconButton } from '@mui/material'
import { PersonOutline, SmartToy, Code, ContentCopy, DoneAll } from '@mui/icons-material'
import { format } from 'date-fns'
import { useState } from 'react'
import type { Message } from '../../types'
import MessageContent from './MessageContent'
import { useTheme } from '../../contexts/ThemeContext'

interface MessageListProps {
  messages: Message[]
  isTyping?: boolean
}

const MessageList = ({ messages, isTyping = false }: MessageListProps) => {
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const { mode } = useTheme()

  const handleCopy = (text: string, messageId: string) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopiedId(messageId)
      setTimeout(() => setCopiedId(null), 2000)
    })
  }

  return (
    <Box sx={{ minHeight: '300px' }}>
      {messages.map((message) => (
        <Fade in timeout={300} key={message.messageId}>
          <Box
            sx={{
              display: 'flex',
              justifyContent: message.senderType === 'USER' ? 'flex-end' : 'flex-start',
              mb: 3,
              animation: 'slideIn 0.3s ease-out',
              '@keyframes slideIn': {
                from: {
                  opacity: 0,
                  transform: message.senderType === 'USER' ? 'translateX(20px)' : 'translateX(-20px)',
                },
                to: {
                  opacity: 1,
                  transform: 'translateX(0)',
                },
              },
            }}
          >
            <Box
              sx={{
                display: 'flex',
                flexDirection: message.senderType === 'USER' ? 'row-reverse' : 'row',
                gap: 2,
                maxWidth: '75%',
                alignItems: 'flex-start',
              }}
            >
              <Avatar
                sx={{
                  width: 40,
                  height: 40,
                  background: message.senderType === 'USER'
                    ? mode === 'dark' ? 'rgba(255, 255, 255, 0.15)' : 'rgba(99, 102, 241, 0.15)'
                    : mode === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(59, 130, 246, 0.15)',
                  border: mode === 'dark' ? '1px solid rgba(255, 255, 255, 0.2)' : '1px solid rgba(99, 102, 241, 0.3)',
                  color: mode === 'dark' ? '#ffffff' : '#1e293b',
                  boxShadow: mode === 'dark'
                    ? '0 4px 16px rgba(0, 0, 0, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.1)'
                    : '0 4px 16px rgba(0, 0, 0, 0.1), inset 0 1px 0 rgba(255, 255, 255, 0.5)',
                }}
              >
                {message.senderType === 'USER' ? <PersonOutline /> : <SmartToy />}
              </Avatar>
              <Box sx={{ flex: 1 }}>
                <Paper
                  elevation={0}
                  sx={{
                    p: 2.5,
                    background: message.senderType === 'USER'
                      ? mode === 'dark'
                        ? 'linear-gradient(135deg, rgba(99, 102, 241, 0.12) 0%, rgba(168, 85, 247, 0.08) 100%)'
                        : 'linear-gradient(135deg, rgba(99, 102, 241, 0.08) 0%, rgba(168, 85, 247, 0.05) 100%)'
                      : mode === 'dark'
                        ? 'linear-gradient(135deg, rgba(59, 130, 246, 0.08) 0%, rgba(99, 102, 241, 0.05) 100%)'
                        : 'linear-gradient(135deg, rgba(59, 130, 246, 0.05) 0%, rgba(99, 102, 241, 0.03) 100%)',
                    border: '1px solid',
                    borderColor: message.senderType === 'USER'
                      ? mode === 'dark' ? 'rgba(99, 102, 241, 0.3)' : 'rgba(99, 102, 241, 0.25)'
                      : mode === 'dark' ? 'rgba(59, 130, 246, 0.2)' : 'rgba(59, 130, 246, 0.15)',
                    borderRadius: 3,
                    backdropFilter: 'blur(20px)',
                    boxShadow: mode === 'dark'
                      ? '0 4px 16px rgba(0, 0, 0, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.1)'
                      : '0 4px 16px rgba(0, 0, 0, 0.1), inset 0 1px 0 rgba(255, 255, 255, 0.5)',
                  }}
                >
                  <MessageContent content={message.content} />
                  <Box sx={{ mt: 1.5, display: 'flex', gap: 1, alignItems: 'center', flexWrap: 'wrap' }}>
                    <Typography variant="caption" sx={{ fontSize: '0.75rem', color: mode === 'dark' ? 'rgba(255, 255, 255, 0.5)' : 'rgba(30, 41, 59, 0.5)' }}>
                      {format(new Date(message.timestamp), 'h:mm a')}
                    </Typography>
                    {message.responseSource && (
                      <Chip
                        icon={<Code sx={{ fontSize: 14 }} />}
                        label={message.responseSource}
                        size="small"
                        sx={{
                          height: 20,
                          fontSize: '0.7rem',
                          bgcolor: mode === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(99, 102, 241, 0.1)',
                          color: mode === 'dark' ? '#ffffff' : '#6366f1',
                          border: mode === 'dark' ? '1px solid rgba(255, 255, 255, 0.15)' : '1px solid rgba(99, 102, 241, 0.2)',
                          '& .MuiChip-icon': {
                            color: mode === 'dark' ? '#ffffff' : '#6366f1',
                          },
                        }}
                      />
                    )}
                    {message.confidenceScore && message.confidenceScore > 0.8 && (
                      <Chip
                        label={`${(message.confidenceScore * 100).toFixed(0)}%`}
                        size="small"
                        sx={{
                          height: 20,
                          fontSize: '0.7rem',
                          bgcolor: mode === 'dark' ? 'rgba(76, 175, 80, 0.2)' : 'rgba(76, 175, 80, 0.15)',
                          color: mode === 'dark' ? '#81c784' : '#4caf50',
                          border: mode === 'dark' ? '1px solid rgba(76, 175, 80, 0.3)' : '1px solid rgba(76, 175, 80, 0.25)',
                        }}
                      />
                    )}

                    {message.senderType === 'BOT' && (
                      <IconButton
                        size="small"
                        onClick={() => handleCopy(message.content, message.messageId)}
                        sx={{
                          width: 24,
                          height: 24,
                          p: 0,
                          color: mode === 'dark' ? 'rgba(255,255,255,0.5)' : 'rgba(30,41,59,0.5)',
                          '&:hover': {
                            color: mode === 'dark' ? 'rgba(255,255,255,0.9)' : 'rgba(30,41,59,0.9)',
                            bgcolor: mode === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(99,102,241,0.1)',
                          },
                          transition: 'all 0.2s ease',
                        }}
                      >
                        {copiedId === message.messageId ?
                          <DoneAll sx={{ fontSize: 16 }} /> :
                          <ContentCopy sx={{ fontSize: 16 }} />
                        }
                      </IconButton>
                    )}
                  </Box>
                </Paper>
              </Box>
            </Box>
          </Box>
        </Fade>
      ))}

      {isTyping && (
        <Fade in timeout={300}>
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'flex-start',
              mb: 3,
            }}
          >
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'row',
                gap: 2,
                maxWidth: '75%',
                alignItems: 'flex-start',
              }}
            >
              <Avatar
                sx={{
                  width: 40,
                  height: 40,
                  background: mode === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(59, 130, 246, 0.15)',
                  border: mode === 'dark' ? '1px solid rgba(255, 255, 255, 0.2)' : '1px solid rgba(59, 130, 246, 0.3)',
                  color: mode === 'dark' ? '#ffffff' : '#1e293b',
                  boxShadow: mode === 'dark'
                    ? '0 4px 16px rgba(0, 0, 0, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.1)'
                    : '0 4px 16px rgba(0, 0, 0, 0.1), inset 0 1px 0 rgba(255, 255, 255, 0.5)',
                }}
              >
                <SmartToy />
              </Avatar>
              <Box sx={{ flex: 1 }}>
                <Paper
                  elevation={0}
                  sx={{
                    p: 2,
                    background: mode === 'dark'
                      ? 'linear-gradient(135deg, rgba(59, 130, 246, 0.08) 0%, rgba(99, 102, 241, 0.05) 100%)'
                      : 'linear-gradient(135deg, rgba(59, 130, 246, 0.05) 0%, rgba(99, 102, 241, 0.03) 100%)',
                    border: mode === 'dark' ? '1px solid rgba(59, 130, 246, 0.2)' : '1px solid rgba(59, 130, 246, 0.15)',
                    borderRadius: 3,
                    backdropFilter: 'blur(20px)',
                    boxShadow: mode === 'dark'
                      ? '0 4px 16px rgba(0, 0, 0, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.1)'
                      : '0 4px 16px rgba(0, 0, 0, 0.1), inset 0 1px 0 rgba(255, 255, 255, 0.5)',
                  }}
                >
                  <Box sx={{ display: 'flex', gap: 0.8, alignItems: 'center' }}>
                    {[0, 1, 2].map((i) => (
                      <Box
                        key={i}
                        sx={{
                          width: 8,
                          height: 8,
                          borderRadius: '50%',
                          bgcolor: mode === 'dark' ? 'rgba(255,255,255,0.6)' : 'rgba(99,102,241,0.6)',
                          animation: 'typingBounce 1.4s infinite ease-in-out',
                          animationDelay: `${i * 0.2}s`,
                          '@keyframes typingBounce': {
                            '0%, 80%, 100%': { transform: 'scale(0.6)', opacity: 0.5 },
                            '40%': { transform: 'scale(1)', opacity: 1 },
                          },
                        }}
                      />
                    ))}
                  </Box>
                </Paper>
              </Box>
            </Box>
          </Box>
        </Fade>
      )}
    </Box>
  )
}

export default MessageList

