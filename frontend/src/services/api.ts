import axios from 'axios'
import { API_BASE_URL, API_ENDPOINTS } from '../utils/constants'
import type {
  MessageRequest,
  MessageResponse,
  SessionRequest,
  SessionResponse,
  ConversationHistoryResponse,
} from '../types'

// Create axios instance with default timeout
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000, // 10 seconds default timeout
})

// Add token to requests
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Authentication APIs
export interface RegisterRequest {
  username: string
  email: string
  password: string
  role: string // FACULTY or STUDENT
}

export interface AuthRequest {
  username: string
  password: string
}

export interface AuthResponse {
  token: string
  userId: string
  username: string
  email: string
  role: string
  message: string
}

export const register = async (request: RegisterRequest): Promise<AuthResponse> => {
  const response = await apiClient.post<AuthResponse>('/auth/register', request)
  return response.data
}

export const login = async (request: AuthRequest): Promise<AuthResponse> => {
  const response = await apiClient.post<AuthResponse>('/auth/login', request)
  return response.data
}

// Health Check
export const healthCheck = async (): Promise<string> => {
  const response = await apiClient.get<string>(API_ENDPOINTS.HEALTH)
  return response.data
}

// Session APIs
export const createSession = async (request: SessionRequest): Promise<SessionResponse> => {
  const response = await apiClient.post<SessionResponse>(API_ENDPOINTS.SESSION, request)
  return response.data
}

export const getSession = async (sessionId: string): Promise<SessionResponse> => {
  const response = await apiClient.get<SessionResponse>(`${API_ENDPOINTS.SESSION}/${sessionId}`)
  return response.data
}

export const endSession = async (sessionId: string): Promise<void> => {
  await apiClient.put(`${API_ENDPOINTS.END_SESSION}/${sessionId}/end`)
}

// Message APIs
export const sendMessage = async (request: MessageRequest): Promise<MessageResponse> => {
  // Use longer timeout for AI responses (up to 60 seconds)
  const response = await apiClient.post<MessageResponse>(API_ENDPOINTS.MESSAGE, request, {
    timeout: 60000, // 60 seconds for AI responses
  })
  return response.data
}

export const getConversationHistory = async (
  sessionId: string
): Promise<ConversationHistoryResponse> => {
  const response = await apiClient.get<ConversationHistoryResponse>(
    `${API_ENDPOINTS.HISTORY}/${sessionId}`
  )
  return response.data
}

export const getUserSessions = async (userId: string): Promise<SessionResponse[]> => {
  const response = await apiClient.get<SessionResponse[]>(
    `/chat/sessions/user/${userId}`
  )
  return response.data
}

// Course APIs
export interface CourseRequest {
  courseName: string
  courseCode: string
  description?: string
  semester?: string
  academicYear?: string
  maxStudents: number
}

export interface CourseResponse {
  id: string
  courseName: string
  courseCode: string
  description?: string
  facultyId: string
  semester?: string
  academicYear?: string
  maxStudents: number
  currentEnrollment: number
  isActive: boolean
  createdAt: string
  updatedAt: string
}

export interface EnrollmentRequest {
  courseId: string
  studentId: string
}

export interface EnrollmentResponse {
  id: string
  courseId: string
  studentId: string
  studentUsername: string
  studentEmail: string
  courseName: string
  courseCode: string
  enrollmentDate: string
  status: string
}

export interface Student {
  id: string
  username: string
  email: string
  role: string
}

export const createCourse = async (request: CourseRequest): Promise<CourseResponse> => {
  const response = await apiClient.post<CourseResponse>('/courses', request)
  return response.data
}

export const getMyCourses = async (): Promise<CourseResponse[]> => {
  const response = await apiClient.get<CourseResponse[]>('/courses')
  return response.data
}

export const getActiveCourses = async (): Promise<CourseResponse[]> => {
  const response = await apiClient.get<CourseResponse[]>('/courses/active')
  return response.data
}

export const getCourseById = async (courseId: string): Promise<CourseResponse> => {
  const response = await apiClient.get<CourseResponse>(`/courses/${courseId}`)
  return response.data
}

export const updateCourse = async (courseId: string, request: CourseRequest): Promise<CourseResponse> => {
  const response = await apiClient.put<CourseResponse>(`/courses/${courseId}`, request)
  return response.data
}

export const deleteCourse = async (courseId: string): Promise<void> => {
  await apiClient.delete(`/courses/${courseId}`)
}

export const enrollStudent = async (request: EnrollmentRequest): Promise<EnrollmentResponse> => {
  const response = await apiClient.post<EnrollmentResponse>('/courses/enroll', request)
  return response.data
}

export const getCourseEnrollments = async (courseId: string): Promise<EnrollmentResponse[]> => {
  const response = await apiClient.get<EnrollmentResponse[]>(`/courses/${courseId}/enrollments`)
  return response.data
}

export const removeStudent = async (courseId: string, studentId: string): Promise<void> => {
  await apiClient.delete(`/courses/${courseId}/enrollments/${studentId}`)
}

export const getAllStudents = async (): Promise<Student[]> => {
  const response = await apiClient.get<Student[]>('/courses/students')
  return response.data
}

// Course Document APIs
export interface CourseDocumentResponse {
  id: string
  courseId: string
  fileName: string
  originalFileName: string
  fileType: string
  fileSize: number
  description?: string
  uploadedBy: string
  createdAt: string
  updatedAt: string
}

export const uploadCourseDocument = async (
  courseId: string,
  file: File,
  description?: string
): Promise<CourseDocumentResponse> => {
  const formData = new FormData()
  formData.append('file', file)
  if (description) {
    formData.append('description', description)
  }
  const response = await apiClient.post<CourseDocumentResponse>(
    `/courses/${courseId}/documents`,
    formData,
    {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    }
  )
  return response.data
}

export const getCourseDocuments = async (courseId: string): Promise<CourseDocumentResponse[]> => {
  const response = await apiClient.get<CourseDocumentResponse[]>(`/courses/${courseId}/documents`)
  return response.data
}

export const deleteCourseDocument = async (courseId: string, documentId: string): Promise<void> => {
  await apiClient.delete(`/courses/${courseId}/documents/${documentId}`)
}

// Error handler
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      // Server responded with error
      throw new Error(error.response.data.message || 'An error occurred')
    } else if (error.request) {
      // Request made but no response (timeout or network error)
      if (error.code === 'ECONNABORTED' || error.message.includes('timeout')) {
        throw new Error('Request timed out. The AI service may be slow or unavailable. Please try again.')
      }
      throw new Error('Network error. Please check your connection and ensure the backend server is running.')
    } else {
      // Something else happened
      throw new Error(error.message || 'An unexpected error occurred')
    }
  }
)

export default apiClient

