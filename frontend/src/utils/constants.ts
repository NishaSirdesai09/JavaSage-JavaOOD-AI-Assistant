// API Configuration
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api'

// API Endpoints
export const API_ENDPOINTS = {
  HEALTH: '/chat/health',
  SESSION: '/chat/session',
  MESSAGE: '/chat/message',
  HISTORY: '/chat/history',
  END_SESSION: '/chat/session',
} as const

// Message Types
export const MESSAGE_TYPES = {
  USER: 'USER',
  BOT: 'BOT',
  SYSTEM: 'SYSTEM',
} as const

// Session Status
export const SESSION_STATUS = {
  ACTIVE: true,
  ENDED: false,
} as const

