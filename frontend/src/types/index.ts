// Message Types
export interface Message {
  messageId: string
  content: string
  senderType: 'USER' | 'BOT' | 'SYSTEM'
  timestamp: string
  responseSource?: string
  confidenceScore?: number
}

// Session Types
export interface Session {
  sessionId: string
  userId: string
  startTime: string
  endTime?: string
  isActive: boolean
  messageCount: number
}

// Request/Response Types
export interface MessageRequest {
  sessionId: string
  content: string
}

export interface MessageResponse {
  messageId: string
  content: string
  senderType: string
  timestamp: string
  responseSource?: string
  confidenceScore?: number
}

export interface SessionRequest {
  userId: string
}

export interface SessionResponse {
  sessionId: string
  userId: string
  startTime: string
  endTime?: string
  isActive: boolean
  messageCount: number
}

export interface ConversationHistoryResponse {
  sessionId: string
  messages: MessageResponse[]
  totalMessages: number
}

// User Types
export interface User {
  userId: string
  username: string
  email: string
  role?: string // FACULTY or STUDENT
}

// Chat State
export interface ChatState {
  currentSession: Session | null
  messages: Message[]
  isLoading: boolean
  error: string | null
}

