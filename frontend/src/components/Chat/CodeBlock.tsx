import { Box, Typography, Tooltip, Paper, IconButton, Button, CircularProgress, Alert } from '@mui/material'
import { ContentCopy, DoneAll, PlayArrow, CheckCircle, Error as ErrorIcon } from '@mui/icons-material'
import { useState } from 'react'
import { useTheme } from '../../contexts/ThemeContext'

interface CodeBlockProps {
  code: string
  language?: string
}

// Simple explanations for common Java patterns
const getLineExplanation = (line: string, lineNumber: number, allLines: string[]): string => {
  const trimmed = line.trim()
  
  // Empty line
  if (!trimmed) return 'Empty line'
  
  // Comments
  if (trimmed.startsWith('//')) {
    return trimmed.substring(2).trim() || 'Comment'
  }
  if (trimmed.startsWith('/*') || trimmed.startsWith('*')) {
    return 'Multi-line comment'
  }
  
  // Class declaration
  if (trimmed.match(/^(public\s+)?(abstract\s+)?(final\s+)?class\s+\w+/)) {
    return 'Class declaration - defines a new class'
  }
  
  // Extends keyword
  if (trimmed.includes('extends')) {
    return 'Inheritance - this class inherits from another class'
  }
  
  // Field declaration
  if (trimmed.match(/^\w+\s+\w+\s*[;=]/)) {
    const parts = trimmed.split(/\s+/)
    if (parts.length >= 2) {
      return `Field declaration - ${parts[0]} type variable named ${parts[1]}`
    }
  }
  
  // Constructor
  if (trimmed.match(/public\s+\w+\s*\(/)) {
    return 'Constructor - initializes a new instance of the class'
  }
  
  // super() call
  if (trimmed.includes('super(')) {
    return 'Calls the parent class constructor'
  }
  
  // this. assignment
  if (trimmed.match(/this\.\w+\s*=/)) {
    return 'Assigns value to instance variable'
  }
  
  // @Override annotation
  if (trimmed.includes('@Override')) {
    return 'Annotation indicating this method overrides a parent class method'
  }
  
  // Method declaration
  if (trimmed.match(/public\s+\w+\s+\w+\s*\(/)) {
    return 'Method declaration - defines a function'
  }
  
  // System.out.println
  if (trimmed.includes('System.out.println')) {
    return 'Prints text to the console'
  }
  
  // new keyword
  if (trimmed.includes('new ')) {
    return 'Creates a new instance of a class'
  }
  
  // return statement
  if (trimmed.startsWith('return')) {
    return 'Returns a value from the method'
  }
  
  // Closing braces
  if (trimmed === '}' || trimmed === '};') {
    return 'Closes a code block'
  }
  
  // Opening braces
  if (trimmed === '{') {
    return 'Opens a code block'
  }
  
  // Method call
  if (trimmed.match(/\w+\.\w+\s*\(/)) {
    return 'Method call - invokes a function'
  }
  
  // Default explanation
  return 'Code statement'
}

const CodeBlock = ({ code, language = 'java' }: CodeBlockProps) => {
  const [copied, setCopied] = useState(false)
  const [running, setRunning] = useState(false)
  const [output, setOutput] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const { mode } = useTheme()
  const lines = code.split('\n')
  const lineCount = lines.length
  const isLongCode = lineCount > 40

  const handleCopy = () => {
    navigator.clipboard.writeText(code).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    })
  }

  const handleRunCode = async () => {
    setRunning(true)
    setOutput(null)
    setError(null)

    try {
      // Get the JWT token from localStorage
      const token = localStorage.getItem('token')
      
      // Call our backend proxy instead of JDoodle directly
      const response = await fetch('http://localhost:8080/api/execute/java', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          code: code,
        }),
      })

      if (!response.ok) {
        setError(`Server error: ${response.status} ${response.statusText}`)
        return
      }

      const result = await response.json()

      // Check for errors first
      if (result.error) {
        setError(result.error)
        return
      }

      // Check status code
      if (result.statusCode && result.statusCode !== 200) {
        setError(result.error || `Execution failed with status: ${result.statusCode}`)
        return
      }

      // Set output (can be empty for successful compilation with no output)
      if (result.output !== undefined) {
        setOutput(result.output || '(No output)')
      } else {
        setOutput('Code executed successfully')
      }

    } catch (err: any) {
      setError(`Failed to execute code: ${err.message}`)
    } finally {
      setRunning(false)
    }
  }

  return (
    <Paper
      elevation={0}
      sx={{
        position: 'relative',
        mt: 2,
        mb: 2,
        background: mode === 'dark' ? 'rgba(0, 0, 0, 0.4)' : 'rgba(241, 245, 249, 0.8)',
        border: mode === 'dark' ? '1px solid rgba(255, 255, 255, 0.1)' : '1px solid rgba(0, 0, 0, 0.1)',
        borderRadius: 2,
        overflow: 'hidden',
        backdropFilter: 'blur(10px)',
      }}
    >
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          px: 2,
          py: 1,
          background: mode === 'dark' ? 'rgba(0, 0, 0, 0.3)' : 'rgba(226, 232, 240, 0.8)',
          borderBottom: mode === 'dark' ? '1px solid rgba(255, 255, 255, 0.1)' : '1px solid rgba(0, 0, 0, 0.1)',
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Typography
            variant="caption"
            sx={{
              color: mode === 'dark' ? 'rgba(255, 255, 255, 0.7)' : 'rgba(30, 41, 59, 0.7)',
              fontSize: '0.75rem',
              textTransform: 'uppercase',
              letterSpacing: '0.5px',
            }}
          >
            {language}
          </Typography>
          <Typography
            variant="caption"
            sx={{
              color: isLongCode 
                ? '#fbbf24' 
                : mode === 'dark' ? 'rgba(255, 255, 255, 0.5)' : 'rgba(30, 41, 59, 0.5)',
              fontSize: '0.7rem',
            }}
          >
            {lineCount} lines {isLongCode && '⚠️ Long example'}
          </Typography>
        </Box>
        <IconButton
          size="small"
          onClick={handleCopy}
          sx={{
            color: mode === 'dark' ? 'rgba(255, 255, 255, 0.7)' : 'rgba(30, 41, 59, 0.7)',
            '&:hover': {
              color: mode === 'dark' ? '#ffffff' : '#1e293b',
              bgcolor: mode === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(99, 102, 241, 0.1)',
            },
            transition: 'all 0.2s ease',
          }}
        >
          {copied ? <DoneAll sx={{ fontSize: 16 }} /> : <ContentCopy sx={{ fontSize: 16 }} />}
        </IconButton>
      </Box>
      <Box
        sx={{
          position: 'relative',
          overflow: 'auto',
          maxHeight: '500px',
          '&::-webkit-scrollbar': {
            width: '8px',
            height: '8px',
          },
          '&::-webkit-scrollbar-track': {
            background: mode === 'dark' ? 'rgba(0, 0, 0, 0.2)' : 'rgba(0, 0, 0, 0.05)',
          },
          '&::-webkit-scrollbar-thumb': {
            background: mode === 'dark' ? 'rgba(255, 255, 255, 0.2)' : 'rgba(0, 0, 0, 0.2)',
            borderRadius: '4px',
            '&:hover': {
              background: mode === 'dark' ? 'rgba(255, 255, 255, 0.3)' : 'rgba(0, 0, 0, 0.3)',
            },
          },
        }}
      >
        <Box
          component="pre"
          sx={{
            margin: 0,
            padding: 2,
            fontSize: '0.875rem',
            lineHeight: 1.6,
            fontFamily: 'Monaco, Menlo, "Ubuntu Mono", Consolas, "source-code-pro", monospace',
            background: 'transparent',
            color: mode === 'dark' ? '#ffffff' : '#1e293b',
          }}
        >
          {lines.map((line, index) => {
            const explanation = getLineExplanation(line, index + 1, lines)
            return (
              <Tooltip
                key={index}
                title={explanation}
                arrow
                placement="right"
                enterDelay={200}
                enterNextDelay={100}
                slotProps={{
                  popper: {
                    modifiers: [
                      {
                        name: 'offset',
                        options: {
                          offset: [0, -8], // Bring tooltip closer: [vertical, horizontal]
                        },
                      },
                    ],
                  },
                }}
                componentsProps={{
                  tooltip: {
                    sx: {
                      bgcolor: mode === 'dark' ? 'rgba(0, 0, 0, 0.95)' : 'rgba(30, 41, 59, 0.95)',
                      color: mode === 'dark' ? '#ffffff' : '#1e293b',
                      border: mode === 'dark' ? '1px solid rgba(255, 255, 255, 0.2)' : '1px solid rgba(99, 102, 241, 0.3)',
                      fontSize: '0.75rem',
                      maxWidth: '300px',
                      backdropFilter: 'blur(10px)',
                      boxShadow: mode === 'dark' 
                        ? '0 4px 20px rgba(0, 0, 0, 0.5)'
                        : '0 4px 20px rgba(0, 0, 0, 0.15)',
                      py: 1,
                      px: 1.5,
                    },
                  },
                  arrow: {
                    sx: {
                      color: mode === 'dark' ? 'rgba(0, 0, 0, 0.95)' : 'rgba(30, 41, 59, 0.95)',
                    },
                  },
                }}
              >
                <Box
                  component="span"
                  sx={{
                    display: 'block',
                    cursor: 'help',
                    '&:hover': {
                      bgcolor: mode === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(99, 102, 241, 0.1)',
                    },
                    transition: 'background-color 0.2s ease',
                    px: 1,
                    mx: -1,
                    borderRadius: '2px',
                  }}
                >
                  <Box
                    component="span"
                    sx={{
                      display: 'inline-block',
                      width: '40px',
                      color: mode === 'dark' ? 'rgba(255, 255, 255, 0.4)' : 'rgba(30, 41, 59, 0.4)',
                      textAlign: 'right',
                      mr: 2,
                      userSelect: 'none',
                      fontSize: '0.8rem',
                    }}
                  >
                    {index + 1}
                  </Box>
                  <Box
                    component="span"
                    sx={{
                      color: line.trim().startsWith('//') 
                        ? mode === 'dark' ? 'rgba(107, 114, 128, 0.8)' : 'rgba(148, 163, 184, 0.8)'
                        : line.trim().startsWith('/*') || line.trim().startsWith('*')
                        ? mode === 'dark' ? 'rgba(107, 114, 128, 0.8)' : 'rgba(148, 163, 184, 0.8)'
                        : mode === 'dark' ? '#ffffff' : '#1e293b',
                    }}
                  >
                    {line || ' '}
                  </Box>
                </Box>
              </Tooltip>
            )
          })}
        </Box>
      </Box>

      {/* Run Code Section */}
      <Box
        sx={{
          p: 2,
          borderTop: mode === 'dark' ? '1px solid rgba(255, 255, 255, 0.1)' : '1px solid rgba(0, 0, 0, 0.1)',
          background: mode === 'dark' ? 'rgba(0, 0, 0, 0.2)' : 'rgba(226, 232, 240, 0.5)',
        }}
      >
        {isLongCode && (
          <Alert
            severity="info"
            sx={{
              mb: 2,
              bgcolor: 'rgba(255, 193, 7, 0.1)',
              border: '1px solid rgba(255, 193, 7, 0.3)',
              color: '#fbbf24',
              fontSize: '0.75rem',
              '& .MuiAlert-icon': {
                color: '#fbbf24',
              },
            }}
          >
            This is a longer example. Consider asking for a more concise version to save API credits.
          </Alert>
        )}
        <Button
          variant="contained"
          startIcon={running ? <CircularProgress size={16} sx={{ color: '#fff' }} /> : <PlayArrow />}
          onClick={handleRunCode}
          disabled={running}
          sx={{
            bgcolor: mode === 'dark' ? 'rgba(76, 175, 80, 0.3)' : 'rgba(76, 175, 80, 0.8)',
            color: '#fff',
            border: mode === 'dark' ? '1px solid rgba(76, 175, 80, 0.5)' : '1px solid rgba(76, 175, 80, 0.9)',
            '&:hover': {
              bgcolor: mode === 'dark' ? 'rgba(76, 175, 80, 0.4)' : 'rgba(76, 175, 80, 0.9)',
              border: mode === 'dark' ? '1px solid rgba(76, 175, 80, 0.7)' : '1px solid #4caf50',
            },
            '&:disabled': {
              bgcolor: mode === 'dark' ? 'rgba(76, 175, 80, 0.1)' : 'rgba(76, 175, 80, 0.3)',
              color: mode === 'dark' ? 'rgba(255, 255, 255, 0.5)' : 'rgba(255, 255, 255, 0.7)',
            },
            textTransform: 'none',
            fontWeight: 600,
          }}
        >
          {running ? 'Running...' : 'Run Code'}
        </Button>

        {/* Output Display */}
        {output && (
          <Box
            sx={{
              mt: 2,
              p: 2,
              bgcolor: mode === 'dark' ? 'rgba(0, 0, 0, 0.4)' : 'rgba(220, 252, 231, 0.8)',
              borderRadius: 1,
              border: mode === 'dark' ? '1px solid rgba(76, 175, 80, 0.3)' : '1px solid rgba(76, 175, 80, 0.5)',
            }}
          >
            <Typography
              variant="caption"
              sx={{
                color: '#4caf50',
                display: 'flex',
                alignItems: 'center',
                gap: 1,
                mb: 1,
                fontWeight: 600,
              }}
            >
              <CheckCircle sx={{ fontSize: 16 }} /> Output:
            </Typography>
            <Box
              component="pre"
              sx={{
                color: mode === 'dark' ? '#fff' : '#1e293b',
                fontFamily: 'Monaco, Menlo, "Ubuntu Mono", Consolas, monospace',
                fontSize: '0.875rem',
                lineHeight: 1.6,
                margin: 0,
                whiteSpace: 'pre-wrap',
                wordBreak: 'break-word',
              }}
            >
              {output}
            </Box>
          </Box>
        )}

        {/* Error Display */}
        {error && (
          <Alert
            severity="error"
            icon={<ErrorIcon />}
            sx={{
              mt: 2,
              bgcolor: mode === 'dark' ? 'rgba(244, 67, 54, 0.1)' : 'rgba(254, 226, 226, 0.8)',
              border: mode === 'dark' ? '1px solid rgba(244, 67, 54, 0.3)' : '1px solid rgba(244, 67, 54, 0.5)',
              color: mode === 'dark' ? '#f44336' : '#dc2626',
              '& .MuiAlert-icon': {
                color: mode === 'dark' ? '#f44336' : '#dc2626',
              },
            }}
          >
            <Typography
              variant="caption"
              sx={{
                fontWeight: 600,
                display: 'block',
                mb: 0.5,
              }}
            >
              Error:
            </Typography>
            <Box
              component="pre"
              sx={{
                fontFamily: 'Monaco, Menlo, "Ubuntu Mono", Consolas, monospace',
                fontSize: '0.75rem',
                lineHeight: 1.4,
                margin: 0,
                whiteSpace: 'pre-wrap',
                wordBreak: 'break-word',
                color: mode === 'dark' ? '#f44336' : '#dc2626',
              }}
            >
              {error}
            </Box>
          </Alert>
        )}
      </Box>
    </Paper>
  )
}

export default CodeBlock

