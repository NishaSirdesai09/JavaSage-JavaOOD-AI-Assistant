import { createSlice, PayloadAction } from '@reduxjs/toolkit'
import type { Message, Session } from '../../types'

interface ChatState {
  currentSession: Session | null
  sessions: Session[]
  messages: Message[]
  isLoading: boolean
  isLoadingSessions: boolean
  error: string | null
}

const initialState: ChatState = {
  currentSession: null,
  sessions: [],
  messages: [],
  isLoading: false,
  isLoadingSessions: false,
  error: null,
}

const chatSlice = createSlice({
  name: 'chat',
  initialState,
  reducers: {
    setSession: (state, action: PayloadAction<Session>) => {
      state.currentSession = action.payload
    },
    clearSession: (state) => {
      state.currentSession = null
      state.messages = []
    },
    addMessage: (state, action: PayloadAction<Message>) => {
      state.messages.push(action.payload)
    },
    setMessages: (state, action: PayloadAction<Message[]>) => {
      state.messages = action.payload
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload
    },
    setSessions: (state, action: PayloadAction<Session[]>) => {
      state.sessions = action.payload
    },
    addSession: (state, action: PayloadAction<Session>) => {
      // Check if session already exists to prevent duplicates
      const existingIndex = state.sessions.findIndex(s => s.sessionId === action.payload.sessionId)
      if (existingIndex === -1) {
        // Add new session at the beginning (most recent first)
        state.sessions = [action.payload, ...state.sessions]
      }
    },
    updateSession: (state, action: PayloadAction<Session>) => {
      const index = state.sessions.findIndex(s => s.sessionId === action.payload.sessionId)
      if (index !== -1) {
        state.sessions[index] = action.payload
      }
    },
    removeSession: (state, action: PayloadAction<string>) => {
      state.sessions = state.sessions.filter(s => s.sessionId !== action.payload)
      // If the removed session was the current session, clear it
      if (state.currentSession?.sessionId === action.payload) {
        state.currentSession = null
        state.messages = []
      }
    },
    setLoadingSessions: (state, action: PayloadAction<boolean>) => {
      state.isLoadingSessions = action.payload
    },
  },
})

export const {
  setSession,
  clearSession,
  addMessage,
  setMessages,
  setLoading,
  setError,
  setSessions,
  addSession,
  updateSession,
  removeSession,
  setLoadingSessions,
} = chatSlice.actions

export default chatSlice.reducer

