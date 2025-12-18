import { useEffect, useState, useCallback } from 'react'
import {
  Box,
  Typography,
  Grid,
  Paper,
  Card,
  CardContent,
  CircularProgress,
  Alert,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  IconButton,
} from '@mui/material'
import { ArrowBack } from '@mui/icons-material'
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  AreaChart,
  Area,
} from 'recharts'
import { getMyCourses, getCourseEnrollments, getAllStudents } from '../../services/api'
import type { CourseResponse, EnrollmentResponse, Student } from '../../services/api'
import { getUserSessions, getConversationHistory } from '../../services/api'
import type { SessionResponse, MessageResponse } from '../../types'
import { format } from 'date-fns'
import { useTheme } from '../../contexts/ThemeContext'
import { useNavigate } from 'react-router-dom'

const COLORS = [
  'rgba(99, 102, 241, 0.8)',
  'rgba(168, 85, 247, 0.8)',
  'rgba(59, 130, 246, 0.8)',
  'rgba(236, 72, 153, 0.8)',
  'rgba(34, 197, 94, 0.8)',
  'rgba(251, 146, 60, 0.8)',
  'rgba(139, 92, 246, 0.8)',
  'rgba(14, 165, 233, 0.8)',
]

const Analytics = () => {
  const { mode } = useTheme()
  const navigate = useNavigate()
  const [courses, setCourses] = useState<CourseResponse[]>([])
  const [selectedCourseId, setSelectedCourseId] = useState<string>('all')
  const [enrollments, setEnrollments] = useState<EnrollmentResponse[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [commonQueries, setCommonQueries] = useState<Array<{ query: string; count: number; courseCode?: string }>>([])
  const [loadingQueries, setLoadingQueries] = useState(false)

  // Theme-aware colors
  const textColor = mode === 'dark' ? '#ffffff' : '#1e293b'
  const textColorSecondary = mode === 'dark' ? 'rgba(255, 255, 255, 0.6)' : 'rgba(30, 41, 59, 0.7)'
  const textColorTertiary = mode === 'dark' ? 'rgba(255, 255, 255, 0.4)' : 'rgba(30, 41, 59, 0.5)'
  const chartTextColor = mode === 'dark' ? 'rgba(255, 255, 255, 0.7)' : 'rgba(30, 41, 59, 0.7)'
  const gridColor = mode === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)'
  const tooltipBg = mode === 'dark' ? 'rgba(0, 0, 0, 0.9)' : 'rgba(255, 255, 255, 0.95)'
  const tooltipBorder = mode === 'dark' ? 'rgba(255, 255, 255, 0.2)' : 'rgba(0, 0, 0, 0.2)'

  useEffect(() => {
    loadAnalyticsData()
  }, [])

  useEffect(() => {
    if (courses.length === 0) return
    
    if (selectedCourseId !== 'all' && selectedCourseId) {
      loadCourseEnrollments(selectedCourseId)
    } else {
      loadAllEnrollments()
    }
  }, [selectedCourseId, courses])

  const loadAnalyticsData = async () => {
    try {
      setLoading(true)
      setError(null)
      const coursesData = await getMyCourses()
      setCourses(coursesData)
    } catch (err: any) {
      console.error('Analytics load error:', err)
      setError(err.response?.data?.message || err.message || 'Failed to load analytics data')
    } finally {
      setLoading(false)
    }
  }

  const loadAllEnrollments = async () => {
    try {
      const allEnrollments: EnrollmentResponse[] = []
      for (const course of courses) {
        try {
          const courseEnrollments = await getCourseEnrollments(course.id)
          allEnrollments.push(...courseEnrollments)
        } catch (err) {
          console.error(`Failed to load enrollments for course ${course.id}:`, err)
        }
      }
      setEnrollments(allEnrollments)
    } catch (err: any) {
      console.error('Failed to load enrollments:', err)
    }
  }

  const loadCourseEnrollments = async (courseId: string) => {
    try {
      const courseEnrollments = await getCourseEnrollments(courseId)
      setEnrollments(courseEnrollments)
    } catch (err: any) {
      console.error('Failed to load course enrollments:', err)
      setEnrollments([])
    }
  }

  // Normalize queries to group similar ones
  const normalizeQuery = useCallback((query: string): string => {
    // Convert to lowercase and remove extra whitespace
    let normalized = query.toLowerCase().trim().replace(/\s+/g, ' ')
    
    // Remove common question words for better grouping
    normalized = normalized.replace(/^(what|how|why|when|where|can|could|would|is|are|do|does|did|explain|tell me about|i want to know about)\s+/i, '')
    
    // Remove trailing question marks
    normalized = normalized.replace(/\?+$/, '')
    
    return normalized
  }, [])

  // Load and analyze common queries from students
  const loadCommonQueries = useCallback(async () => {
    if (loadingQueries) return
    
    try {
      setLoadingQueries(true)
      const queryMap = new Map<string, { count: number; courseCodes: Set<string> }>()
      
      // Get all enrolled students
      const enrolledStudentIds = new Set(enrollments.map(e => e.studentId))
      if (enrolledStudentIds.size === 0) {
        setCommonQueries([])
        return
      }

      // Get all students to filter
      const allStudents = await getAllStudents()
      const enrolledStudents = allStudents.filter(s => enrolledStudentIds.has(s.id))

      // For each enrolled student, get their sessions and messages
      for (const student of enrolledStudents) {
        try {
          const sessions = await getUserSessions(student.id)
          
          for (const session of sessions) {
            try {
              const history = await getConversationHistory(session.sessionId)
              
              // Filter for USER messages (queries)
              const userMessages = history.messages.filter(m => m.senderType === 'USER')
              
              // Find which course this student is enrolled in
              const studentEnrollments = enrollments.filter(e => e.studentId === student.id)
              
              for (const message of userMessages) {
                const query = message.content.trim()
                if (query.length > 0) {
                  const normalizedQuery = normalizeQuery(query)
                  
                  if (!queryMap.has(normalizedQuery)) {
                    queryMap.set(normalizedQuery, { count: 0, courseCodes: new Set() })
                  }
                  
                  const entry = queryMap.get(normalizedQuery)!
                  entry.count++
                  
                  // Add course codes for this query
                  studentEnrollments.forEach(e => {
                    const course = courses.find(c => c.id === e.courseId)
                    if (course) {
                      entry.courseCodes.add(course.courseCode)
                    }
                  })
                }
              }
            } catch (err) {
              console.error(`Failed to load history for session ${session.sessionId}:`, err)
            }
          }
        } catch (err) {
          console.error(`Failed to load sessions for student ${student.id}:`, err)
        }
      }

      // Convert to array and sort by count
      const queriesArray = Array.from(queryMap.entries())
        .map(([query, data]) => ({
          query: query.length > 60 ? query.substring(0, 60) + '...' : query,
          count: data.count,
          courseCode: Array.from(data.courseCodes).join(', '),
        }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 10) // Top 10 queries

      setCommonQueries(queriesArray)
    } catch (err: any) {
      console.error('Failed to load common queries:', err)
      setCommonQueries([])
    } finally {
      setLoadingQueries(false)
    }
  }, [enrollments, courses, loadingQueries, normalizeQuery])

  // Load queries when enrollments change
  useEffect(() => {
    if (enrollments.length > 0 && courses.length > 0) {
      loadCommonQueries()
    }
  }, [enrollments.length, courses.length, loadCommonQueries])

  // Prepare data for enrollment trends (grouped by month)
  const enrollmentTrendData = () => {
    const enrollmentMap = new Map<string, number>()
    
    enrollments.forEach((enrollment) => {
      const month = format(new Date(enrollment.enrollmentDate), 'MMM yyyy')
      enrollmentMap.set(month, (enrollmentMap.get(month) || 0) + 1)
    })

    return Array.from(enrollmentMap.entries())
      .map(([month, count]) => ({ month, enrollments: count }))
      .sort((a, b) => new Date(a.month).getTime() - new Date(b.month).getTime())
  }

  // Prepare data for course enrollment distribution
  const courseEnrollmentData = () => {
    if (selectedCourseId !== 'all') {
      return courses
        .filter((c) => c.id === selectedCourseId)
        .map((course) => ({
          name: course.courseCode,
          value: course.currentEnrollment,
        }))
    }

    return courses.map((course) => ({
      name: course.courseCode,
      value: course.currentEnrollment,
    }))
  }

  // Prepare data for enrollment by course (bar chart)
  const enrollmentByCourseData = () => {
    return courses.map((course) => ({
      name: course.courseCode,
      enrollments: course.currentEnrollment,
      capacity: course.maxStudents,
      utilization: ((course.currentEnrollment / course.maxStudents) * 100).toFixed(1),
    }))
  }

  // Prepare data for capacity utilization
  const capacityUtilizationData = () => {
    return courses.map((course) => ({
      name: course.courseCode,
      used: course.currentEnrollment,
      available: course.maxStudents - course.currentEnrollment,
      utilization: ((course.currentEnrollment / course.maxStudents) * 100).toFixed(1),
    }))
  }

  // Active vs Inactive courses
  const activeInactiveData = () => {
    const active = courses.filter((c) => c.isActive).length
    const inactive = courses.filter((c) => !c.isActive).length
    return [
      { name: 'Active', value: active, color: 'rgba(34, 197, 94, 0.8)' },
      { name: 'Inactive', value: inactive, color: 'rgba(158, 158, 158, 0.8)' },
    ]
  }

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <Paper
          elevation={3}
          sx={{
            p: 1.5,
            bgcolor: tooltipBg,
            border: `1px solid ${tooltipBorder}`,
            borderRadius: 2,
          }}
        >
          <Typography variant="body2" sx={{ color: textColor, fontWeight: 600, mb: 0.5 }}>
            {label}
          </Typography>
          {payload.map((entry: any, index: number) => (
            <Typography
              key={index}
              variant="body2"
              sx={{ color: entry.color || textColor }}
            >
              {entry.name}: {entry.value}
            </Typography>
          ))}
        </Paper>
      )
    }
    return null
  }

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress sx={{ color: textColor }} />
      </Box>
    )
  }

  if (error) {
    return (
      <Box sx={{ p: 4 }}>
        <Alert
          severity="error"
          sx={{
            mb: 3,
            bgcolor: 'rgba(244, 67, 54, 0.1)',
            border: '1px solid rgba(244, 67, 54, 0.3)',
            color: '#ff5252',
          }}
        >
          {error}
        </Alert>
      </Box>
    )
  }

  return (
    <Box sx={{ p: 4 }}>
      <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <IconButton
            onClick={() => navigate('/faculty')}
            sx={{ 
              color: textColor,
              '&:hover': {
                bgcolor: mode === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.05)',
              },
            }}
          >
            <ArrowBack />
          </IconButton>
          <Box>
            <Typography
              variant="h4"
              sx={{
                fontWeight: 600,
                color: textColor,
                mb: 1,
                letterSpacing: '-0.02em',
              }}
            >
              Analytics Dashboard
            </Typography>
            <Typography variant="body1" sx={{ color: textColorSecondary }}>
              Visual insights into your courses and student enrollments
            </Typography>
          </Box>
        </Box>
        <FormControl
          sx={{
            minWidth: 200,
            '& .MuiOutlinedInput-root': {
              color: textColor,
              '& fieldset': {
                borderColor: mode === 'dark' ? 'rgba(255, 255, 255, 0.2)' : 'rgba(0, 0, 0, 0.2)',
              },
              '&:hover fieldset': {
                borderColor: mode === 'dark' ? 'rgba(255, 255, 255, 0.3)' : 'rgba(0, 0, 0, 0.3)',
              },
              '&.Mui-focused fieldset': {
                borderColor: 'rgba(99, 102, 241, 0.5)',
              },
            },
            '& .MuiInputLabel-root': {
              color: chartTextColor,
            },
          }}
        >
          <InputLabel>Filter by Course</InputLabel>
          <Select
            value={selectedCourseId}
            onChange={(e) => setSelectedCourseId(e.target.value)}
            label="Filter by Course"
          >
            <MenuItem value="all">All Courses</MenuItem>
            {courses.map((course) => (
              <MenuItem key={course.id} value={course.id}>
                {course.courseCode} - {course.courseName}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      </Box>

      {/* Summary Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card
            sx={{
              background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.1) 0%, rgba(168, 85, 247, 0.08) 100%)',
              backdropFilter: 'blur(20px)',
              border: '1px solid rgba(99, 102, 241, 0.2)',
              borderRadius: 3,
              transition: 'all 0.3s ease',
              animation: 'fadeInUp 0.6s ease',
              '@keyframes fadeInUp': {
                from: {
                  opacity: 0,
                  transform: 'translateY(20px)',
                },
                to: {
                  opacity: 1,
                  transform: 'translateY(0)',
                },
              },
            }}
          >
            <CardContent>
              <Typography variant="h4" sx={{ color: textColor, fontWeight: 700, mb: 1 }}>
                {courses.length}
              </Typography>
              <Typography variant="body2" sx={{ color: textColorSecondary }}>
                Total Courses
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card
            sx={{
              background: 'linear-gradient(135deg, rgba(59, 130, 246, 0.1) 0%, rgba(99, 102, 241, 0.08) 100%)',
              backdropFilter: 'blur(20px)',
              border: '1px solid rgba(59, 130, 246, 0.2)',
              borderRadius: 3,
              transition: 'all 0.3s ease',
              animation: 'fadeInUp 0.7s ease',
            }}
          >
            <CardContent>
              <Typography variant="h4" sx={{ color: textColor, fontWeight: 700, mb: 1 }}>
                {enrollments.length}
              </Typography>
              <Typography variant="body2" sx={{ color: textColorSecondary }}>
                Total Enrollments
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card
            sx={{
              background: 'linear-gradient(135deg, rgba(168, 85, 247, 0.1) 0%, rgba(139, 92, 246, 0.08) 100%)',
              backdropFilter: 'blur(20px)',
              border: '1px solid rgba(168, 85, 247, 0.2)',
              borderRadius: 3,
              transition: 'all 0.3s ease',
              animation: 'fadeInUp 0.8s ease',
            }}
          >
            <CardContent>
              <Typography variant="h4" sx={{ color: textColor, fontWeight: 700, mb: 1 }}>
                {courses.filter((c) => c.isActive).length}
              </Typography>
              <Typography variant="body2" sx={{ color: textColorSecondary }}>
                Active Courses
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card
            sx={{
              background: 'linear-gradient(135deg, rgba(236, 72, 153, 0.1) 0%, rgba(168, 85, 247, 0.08) 100%)',
              backdropFilter: 'blur(20px)',
              border: '1px solid rgba(236, 72, 153, 0.2)',
              borderRadius: 3,
              transition: 'all 0.3s ease',
              animation: 'fadeInUp 0.9s ease',
            }}
          >
            <CardContent>
              <Typography variant="h4" sx={{ color: textColor, fontWeight: 700, mb: 1 }}>
                {courses.length > 0
                  ? Math.round(
                      (courses.reduce((sum, c) => sum + c.currentEnrollment, 0) /
                        courses.reduce((sum, c) => sum + c.maxStudents, 0)) *
                        100
                    )
                  : 0}
                %
              </Typography>
              <Typography variant="body2" sx={{ color: textColorSecondary }}>
                Avg. Capacity
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Charts */}
      <Grid container spacing={3}>
        {/* Enrollment Trends Line Chart */}
        <Grid item xs={12} md={6}>
          <Paper
            elevation={0}
            sx={{
              p: 3,
              borderRadius: 3,
              bgcolor: mode === 'dark' ? 'rgba(255, 255, 255, 0.05)' : 'rgba(255, 255, 255, 0.8)',
              backdropFilter: 'blur(20px)',
              border: mode === 'dark' ? '1px solid rgba(255, 255, 255, 0.1)' : '1px solid rgba(0, 0, 0, 0.1)',
              height: 400,
              animation: 'fadeIn 0.5s ease',
            }}
          >
            <Typography variant="h6" sx={{ color: textColor, mb: 3, fontWeight: 600 }}>
              Enrollment Trends Over Time
            </Typography>
            <ResponsiveContainer width="100%" height="85%">
              <AreaChart
                data={enrollmentTrendData()}
                margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="colorEnrollments" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="rgba(99, 102, 241, 0.8)" stopOpacity={0.8} />
                    <stop offset="95%" stopColor="rgba(99, 102, 241, 0.8)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                <XAxis
                  dataKey="month"
                  stroke={chartTextColor}
                  style={{ fontSize: '12px' }}
                />
                <YAxis stroke={chartTextColor} style={{ fontSize: '12px' }} />
                <Tooltip content={<CustomTooltip />} />
                <Area
                  type="monotone"
                  dataKey="enrollments"
                  stroke="rgba(99, 102, 241, 1)"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#colorEnrollments)"
                  animationDuration={1500}
                />
              </AreaChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>

        {/* Course Enrollment Distribution Pie Chart */}
        <Grid item xs={12} md={6}>
          <Paper
            elevation={0}
            sx={{
              p: 3,
              borderRadius: 3,
              bgcolor: mode === 'dark' ? 'rgba(255, 255, 255, 0.05)' : 'rgba(255, 255, 255, 0.8)',
              backdropFilter: 'blur(20px)',
              border: mode === 'dark' ? '1px solid rgba(255, 255, 255, 0.1)' : '1px solid rgba(0, 0, 0, 0.1)',
              height: 400,
              animation: 'fadeIn 0.6s ease',
            }}
          >
            <Typography variant="h6" sx={{ color: textColor, mb: 3, fontWeight: 600 }}>
              Enrollment Distribution
            </Typography>
            <ResponsiveContainer width="100%" height="85%">
              <PieChart>
                <Pie
                  data={courseEnrollmentData()}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                  animationBegin={0}
                  animationDuration={1000}
                >
                  {courseEnrollmentData().map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
              </PieChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>

        {/* Enrollment by Course Bar Chart */}
        <Grid item xs={12} md={8}>
          <Paper
            elevation={0}
            sx={{
              p: 3,
              borderRadius: 3,
              bgcolor: mode === 'dark' ? 'rgba(255, 255, 255, 0.05)' : 'rgba(255, 255, 255, 0.8)',
              backdropFilter: 'blur(20px)',
              border: mode === 'dark' ? '1px solid rgba(255, 255, 255, 0.1)' : '1px solid rgba(0, 0, 0, 0.1)',
              height: 400,
              animation: 'fadeIn 0.7s ease',
            }}
          >
            <Typography variant="h6" sx={{ color: textColor, mb: 3, fontWeight: 600 }}>
              Enrollment by Course
            </Typography>
            <ResponsiveContainer width="100%" height="85%">
              <BarChart
                data={enrollmentByCourseData()}
                margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                <XAxis
                  dataKey="name"
                  stroke={chartTextColor}
                  style={{ fontSize: '12px' }}
                />
                <YAxis stroke={chartTextColor} style={{ fontSize: '12px' }} />
                <Tooltip content={<CustomTooltip />} />
                <Legend
                  wrapperStyle={{ color: chartTextColor, fontSize: '12px' }}
                />
                <Bar
                  dataKey="enrollments"
                  fill="rgba(99, 102, 241, 0.8)"
                  name="Current Enrollments"
                  radius={[8, 8, 0, 0]}
                  animationDuration={1500}
                />
                <Bar
                  dataKey="capacity"
                  fill="rgba(168, 85, 247, 0.4)"
                  name="Max Capacity"
                  radius={[8, 8, 0, 0]}
                  animationDuration={1500}
                />
              </BarChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>

        {/* Active vs Inactive Courses */}
        <Grid item xs={12} md={4}>
          <Paper
            elevation={0}
            sx={{
              p: 3,
              borderRadius: 3,
              bgcolor: mode === 'dark' ? 'rgba(255, 255, 255, 0.05)' : 'rgba(255, 255, 255, 0.8)',
              backdropFilter: 'blur(20px)',
              border: mode === 'dark' ? '1px solid rgba(255, 255, 255, 0.1)' : '1px solid rgba(0, 0, 0, 0.1)',
              height: 400,
              animation: 'fadeIn 0.8s ease',
            }}
          >
            <Typography variant="h6" sx={{ color: textColor, mb: 3, fontWeight: 600 }}>
              Course Status
            </Typography>
            <ResponsiveContainer width="100%" height="85%">
              <PieChart>
                <Pie
                  data={activeInactiveData()}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, value, percent }) =>
                    `${name}: ${value} (${(percent * 100).toFixed(0)}%)`
                  }
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                  animationBegin={0}
                  animationDuration={1000}
                >
                  {activeInactiveData().map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
              </PieChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>

        {/* Capacity Utilization Stacked Bar Chart */}
        <Grid item xs={12}>
          <Paper
            elevation={0}
            sx={{
              p: 3,
              borderRadius: 3,
              bgcolor: mode === 'dark' ? 'rgba(255, 255, 255, 0.05)' : 'rgba(255, 255, 255, 0.8)',
              backdropFilter: 'blur(20px)',
              border: mode === 'dark' ? '1px solid rgba(255, 255, 255, 0.1)' : '1px solid rgba(0, 0, 0, 0.1)',
              height: 400,
              animation: 'fadeIn 0.9s ease',
            }}
          >
            <Typography variant="h6" sx={{ color: textColor, mb: 3, fontWeight: 600 }}>
              Course Capacity Utilization
            </Typography>
            <ResponsiveContainer width="100%" height="85%">
              <BarChart
                data={capacityUtilizationData()}
                margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                <XAxis
                  dataKey="name"
                  stroke={chartTextColor}
                  style={{ fontSize: '12px' }}
                />
                <YAxis stroke={chartTextColor} style={{ fontSize: '12px' }} />
                <Tooltip content={<CustomTooltip />} />
                <Legend
                  wrapperStyle={{ color: chartTextColor, fontSize: '12px' }}
                />
                <Bar
                  dataKey="used"
                  stackId="a"
                  fill="rgba(34, 197, 94, 0.8)"
                  name="Used Capacity"
                  radius={[0, 0, 0, 0]}
                  animationDuration={1500}
                />
                <Bar
                  dataKey="available"
                  stackId="a"
                  fill="rgba(158, 158, 158, 0.4)"
                  name="Available Capacity"
                  radius={[8, 8, 0, 0]}
                  animationDuration={1500}
                />
              </BarChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>

        {/* Most Common Student Queries */}
        <Grid item xs={12}>
          <Paper
            elevation={0}
            sx={{
              p: 3,
              borderRadius: 3,
              bgcolor: mode === 'dark' ? 'rgba(255, 255, 255, 0.05)' : 'rgba(255, 255, 255, 0.8)',
              backdropFilter: 'blur(20px)',
              border: mode === 'dark' ? '1px solid rgba(255, 255, 255, 0.1)' : '1px solid rgba(0, 0, 0, 0.1)',
              minHeight: 500,
              animation: 'fadeIn 1s ease',
            }}
          >
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
              <Typography variant="h6" sx={{ color: textColor, fontWeight: 600 }}>
                Most Common Student Queries
              </Typography>
              {loadingQueries && (
                <CircularProgress size={24} sx={{ color: textColor }} />
              )}
            </Box>
            {commonQueries.length === 0 && !loadingQueries ? (
              <Box
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  py: 8,
                  color: textColorSecondary,
                }}
              >
                <Typography variant="body1" sx={{ mb: 1 }}>
                  No queries found
                </Typography>
                <Typography variant="body2">
                  Student queries will appear here once students start asking questions
                </Typography>
              </Box>
            ) : (
              <ResponsiveContainer width="100%" height={400}>
                <BarChart
                  data={commonQueries}
                  layout="vertical"
                  margin={{ top: 20, right: 30, left: 200, bottom: 20 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                  <XAxis
                    type="number"
                    stroke={chartTextColor}
                    style={{ fontSize: '12px' }}
                  />
                  <YAxis
                    type="category"
                    dataKey="query"
                    stroke={chartTextColor}
                    style={{ fontSize: '12px' }}
                    width={180}
                    tick={{ fill: chartTextColor }}
                  />
                  <Tooltip
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        const data = payload[0].payload as any
                        return (
                          <Paper
                            elevation={3}
                            sx={{
                              p: 1.5,
                              bgcolor: tooltipBg,
                              border: `1px solid ${tooltipBorder}`,
                              borderRadius: 2,
                            }}
                          >
                            <Typography variant="body2" sx={{ color: textColor, fontWeight: 600, mb: 0.5 }}>
                              {data.query}
                            </Typography>
                            <Typography variant="body2" sx={{ color: payload[0].color || textColor }}>
                              Count: {data.count}
                            </Typography>
                            {data.courseCode && (
                              <Typography variant="body2" sx={{ color: textColorSecondary, mt: 0.5 }}>
                                Courses: {data.courseCode}
                              </Typography>
                            )}
                          </Paper>
                        )
                      }
                      return null
                    }}
                  />
                  <Bar
                    dataKey="count"
                    fill="rgba(251, 146, 60, 0.8)"
                    radius={[0, 8, 8, 0]}
                    animationDuration={1500}
                  >
                    {commonQueries.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </Paper>
        </Grid>
      </Grid>
    </Box>
  )
}

export default Analytics

