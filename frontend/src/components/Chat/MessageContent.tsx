import { Box, Typography } from '@mui/material'
import CodeBlock from './CodeBlock'
import { useTheme } from '../../contexts/ThemeContext'

interface MessageContentProps {
  content: string
}

interface ParsedContent {
  type: 'text' | 'code'
  content: string
  language?: string
}

// Parse markdown-style code blocks from message content
const parseMessageContent = (content: string): ParsedContent[] => {
  const parts: ParsedContent[] = []
  const codeBlockRegex = /```(\w+)?\n([\s\S]*?)```/g
  
  let lastIndex = 0
  let match
  
  while ((match = codeBlockRegex.exec(content)) !== null) {
    // Add text before code block
    if (match.index > lastIndex) {
      const textContent = content.substring(lastIndex, match.index).trim()
      if (textContent) {
        parts.push({ type: 'text', content: textContent })
      }
    }
    
    // Add code block
    const language = match[1] || 'java'
    const code = match[2].trim()
    parts.push({ type: 'code', content: code, language })
    
    lastIndex = match.index + match[0].length
  }
  
  // Add remaining text after last code block
  if (lastIndex < content.length) {
    const textContent = content.substring(lastIndex).trim()
    if (textContent) {
      parts.push({ type: 'text', content: textContent })
    }
  }
  
  // If no code blocks found, return entire content as text
  if (parts.length === 0) {
    parts.push({ type: 'text', content })
  }
  
  return parts
}

// Render markdown-style formatting (bold, italic, etc.)
const renderText = (text: string, mode: 'light' | 'dark') => {
  // Split by markdown patterns and render accordingly
  const parts: (string | JSX.Element)[] = []
  let currentIndex = 0
  
  // Handle bold text **text**
  const boldRegex = /\*\*(.*?)\*\*/g
  let boldMatch
  const boldMatches: Array<{ start: number; end: number; text: string }> = []
  
  while ((boldMatch = boldRegex.exec(text)) !== null) {
    boldMatches.push({
      start: boldMatch.index,
      end: boldMatch.index + boldMatch[0].length,
      text: boldMatch[1],
    })
  }
  
  // Handle italic text *text*
  const italicRegex = /(?<!\*)\*(?!\*)(.*?)(?<!\*)\*(?!\*)/g
  let italicMatch
  const italicMatches: Array<{ start: number; end: number; text: string }> = []
  
  while ((italicMatch = italicRegex.exec(text)) !== null) {
    italicMatches.push({
      start: italicMatch.index,
      end: italicMatch.index + italicMatch[0].length,
      text: italicMatch[1],
    })
  }
  
  // Handle code inline `code`
  const inlineCodeRegex = /`([^`]+)`/g
  let codeMatch
  const codeMatches: Array<{ start: number; end: number; text: string }> = []
  
  while ((codeMatch = inlineCodeRegex.exec(text)) !== null) {
    codeMatches.push({
      start: codeMatch.index,
      end: codeMatch.index + codeMatch[0].length,
      text: codeMatch[1],
    })
  }
  
  // Combine all matches and sort by position
  const allMatches = [
    ...boldMatches.map(m => ({ ...m, type: 'bold' as const })),
    ...italicMatches.map(m => ({ ...m, type: 'italic' as const })),
    ...codeMatches.map(m => ({ ...m, type: 'code' as const })),
  ].sort((a, b) => a.start - b.start)
  
  // Build parts array
  let lastPos = 0
  allMatches.forEach((match) => {
    // Add text before match
    if (match.start > lastPos) {
      parts.push(text.substring(lastPos, match.start))
    }
    
    // Add formatted content
    if (match.type === 'bold') {
      parts.push(
        <Typography
          key={`bold-${match.start}`}
          component="span"
          sx={{ fontWeight: 700, color: mode === 'dark' ? '#ffffff' : '#1e293b' }}
        >
          {match.text}
        </Typography>
      )
    } else if (match.type === 'italic') {
      parts.push(
        <Typography
          key={`italic-${match.start}`}
          component="span"
          sx={{ fontStyle: 'italic', color: mode === 'dark' ? 'rgba(255, 255, 255, 0.9)' : 'rgba(30, 41, 59, 0.9)' }}
        >
          {match.text}
        </Typography>
      )
    } else if (match.type === 'code') {
      parts.push(
        <Typography
          key={`code-${match.start}`}
          component="span"
          sx={{
            fontFamily: 'Monaco, Menlo, "Ubuntu Mono", Consolas, monospace',
            bgcolor: mode === 'dark' ? 'rgba(0, 0, 0, 0.3)' : 'rgba(226, 232, 240, 0.8)',
            color: mode === 'dark' ? '#fbbf24' : '#dc2626',
            px: 0.5,
            py: 0.25,
            borderRadius: '3px',
            fontSize: '0.9em',
          }}
        >
          {match.text}
        </Typography>
      )
    }
    
    lastPos = match.end
  })
  
  // Add remaining text
  if (lastPos < text.length) {
    parts.push(text.substring(lastPos))
  }
  
  return parts.length > 0 ? parts : [text]
}

const MessageContent = ({ content }: MessageContentProps) => {
  const parsed = parseMessageContent(content)
  const { mode } = useTheme()

  return (
    <Box>
      {parsed.map((part, index) => {
        if (part.type === 'code') {
          return <CodeBlock key={index} code={part.content} language={part.language} />
        } else {
          return (
            <Typography
              key={index}
              variant="body1"
              sx={{
                lineHeight: 1.7,
                color: mode === 'dark' ? '#ffffff' : '#1e293b',
                whiteSpace: 'pre-wrap',
                wordBreak: 'break-word',
                mb: part.type === 'text' && index < parsed.length - 1 ? 1 : 0,
                '& p': {
                  margin: 0,
                  marginBottom: '0.5em',
                  '&:last-child': {
                    marginBottom: 0,
                  },
                },
              }}
              component="div"
            >
              {renderText(part.content, mode)}
            </Typography>
          )
        }
      })}
    </Box>
  )
}

export default MessageContent

