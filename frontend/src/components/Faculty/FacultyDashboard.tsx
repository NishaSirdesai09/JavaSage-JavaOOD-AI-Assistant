import { useEffect, useState } from 'react'
import { Box, Typography, Grid, Paper, Card, CardContent, CircularProgress, Alert, Button } from '@mui/material'
import { School, People, Book, TrendingUp, Analytics as AnalyticsIcon } from '@mui/icons-material'
import { useSelector } from 'react-redux'
import { RootState } from '../../store/store'
import { getMyCourses, getActiveCourses, getAllStudents } from '../../services/api'
import type { CourseResponse, Student } from '../../services/api'
import { useNavigate } from 'react-router-dom'
import { useTheme } from '../../contexts/ThemeContext'

const FacultyDashboard = () => {
  const { user } = useSelector((state: RootState) => state.auth)
  const navigate = useNavigate()
  const { mode } = useTheme()
  const [courses, setCourses] = useState<CourseResponse[]>([])
  const [activeCourses, setActiveCourses] = useState<CourseResponse[]>([])
  const [students, setStudents] = useState<Student[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Theme-aware colors
  const textColor = mode === 'dark' ? '#ffffff' : '#1e293b'
  const textColorSecondary = mode === 'dark' ? 'rgba(255, 255, 255, 0.6)' : 'rgba(30, 41, 59, 0.7)'
  const textColorTertiary = mode === 'dark' ? 'rgba(255, 255, 255, 0.4)' : 'rgba(30, 41, 59, 0.5)'
  const cardBg = mode === 'dark' ? 'rgba(255, 255, 255, 0.05)' : 'rgba(255, 255, 255, 0.8)'
  const cardBorder = mode === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)'

  useEffect(() => {
    loadDashboardData()
  }, [])

  const loadDashboardData = async () => {
    try {
      setLoading(true)
      setError(null)
      const [coursesData, activeCoursesData, studentsData] = await Promise.all([
        getMyCourses(),
        getActiveCourses(),
        getAllStudents(),
      ])
      setCourses(coursesData)
      setActiveCourses(activeCoursesData)
      setStudents(studentsData)
    } catch (err: any) {
      console.error('Dashboard load error:', err)
      const errorMessage = err.response?.data?.message || err.message || 'Failed to load dashboard data. Please ensure the backend server is running.'
      setError(errorMessage)
    } finally {
      setLoading(false)
    }
  }

  const totalEnrollments = courses.reduce((sum, course) => sum + course.currentEnrollment, 0)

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
            '& .MuiAlert-icon': {
              color: '#ff5252',
            },
          }}
        >
          {error}
        </Alert>
        <Button
          variant="contained"
          onClick={loadDashboardData}
          sx={{
            bgcolor: mode === 'dark' ? '#ffffff' : '#6366f1',
            color: mode === 'dark' ? '#000000' : '#ffffff',
            textTransform: 'none',
            fontWeight: 600,
            '&:hover': {
              bgcolor: mode === 'dark' ? '#f5f5f5' : '#4f46e5',
            },
          }}
        >
          Retry
        </Button>
      </Box>
    )
  }

  return (
    <Box sx={{ p: 4 }}>
      <Box sx={{ mb: 4 }}>
        <Typography 
          variant="h4" 
          sx={{ 
            fontWeight: 600, 
            color: textColor, 
            mb: 1,
            letterSpacing: '-0.02em',
          }}
        >
          Dashboard
        </Typography>
        <Typography variant="body1" sx={{ color: textColorSecondary }}>
          Welcome back, {user?.username}. Here's an overview of your courses and students.
        </Typography>
      </Box>

      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card
            sx={{
              background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.1) 0%, rgba(168, 85, 247, 0.08) 100%)',
              backdropFilter: 'blur(20px)',
              border: '1px solid rgba(99, 102, 241, 0.2)',
              borderRadius: 3,
              transition: 'all 0.2s ease',
              '&:hover': {
                borderColor: 'rgba(99, 102, 241, 0.4)',
                transform: 'translateY(-2px)',
                boxShadow: '0 8px 24px rgba(99, 102, 241, 0.3)',
              },
            }}
          >
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <Book sx={{ color: textColor, mr: 1.5, fontSize: 32 }} />
                <Typography variant="h4" sx={{ color: textColor, fontWeight: 700 }}>
                  {courses.length}
                </Typography>
              </Box>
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
              transition: 'all 0.2s ease',
              '&:hover': {
                borderColor: 'rgba(59, 130, 246, 0.4)',
                transform: 'translateY(-2px)',
                boxShadow: '0 8px 24px rgba(59, 130, 246, 0.3)',
              },
            }}
          >
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <School sx={{ color: textColor, mr: 1.5, fontSize: 32 }} />
                <Typography variant="h4" sx={{ color: textColor, fontWeight: 700 }}>
                  {activeCourses.length}
                </Typography>
              </Box>
              <Typography variant="body2" sx={{ color: textColorSecondary }}>
                Active Courses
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
              transition: 'all 0.2s ease',
              '&:hover': {
                borderColor: 'rgba(168, 85, 247, 0.4)',
                transform: 'translateY(-2px)',
                boxShadow: '0 8px 24px rgba(168, 85, 247, 0.3)',
              },
            }}
          >
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <People sx={{ color: textColor, mr: 1.5, fontSize: 32 }} />
                <Typography variant="h4" sx={{ color: textColor, fontWeight: 700 }}>
                  {totalEnrollments}
                </Typography>
              </Box>
              <Typography variant="body2" sx={{ color: textColorSecondary }}>
                Total Enrollments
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
              transition: 'all 0.2s ease',
              '&:hover': {
                borderColor: 'rgba(236, 72, 153, 0.4)',
                transform: 'translateY(-2px)',
                boxShadow: '0 8px 24px rgba(236, 72, 153, 0.3)',
              },
            }}
          >
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <TrendingUp sx={{ color: textColor, mr: 1.5, fontSize: 32 }} />
                <Typography variant="h4" sx={{ color: textColor, fontWeight: 700 }}>
                  {students.length}
                </Typography>
              </Box>
              <Typography variant="body2" sx={{ color: textColorSecondary }}>
                Available Students
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Grid container spacing={3}>
        <Grid item xs={12} md={4}>
          <Paper
            elevation={0}
            sx={{
              p: 3,
              borderRadius: 3,
              bgcolor: cardBg,
              backdropFilter: 'blur(20px)',
              border: `1px solid ${cardBorder}`,
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              '&:hover': {
                borderColor: mode === 'dark' ? 'rgba(255, 255, 255, 0.2)' : 'rgba(0, 0, 0, 0.2)',
                transform: 'translateY(-2px)',
              },
            }}
            onClick={() => navigate('/faculty/courses')}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
              <Book sx={{ color: textColor, mr: 1.5, fontSize: 28 }} />
              <Typography variant="h6" sx={{ color: textColor, fontWeight: 600 }}>
                Manage Courses
              </Typography>
            </Box>
            <Typography variant="body2" sx={{ color: textColorSecondary, mb: 2, flexGrow: 1 }}>
              Create, edit, and manage your courses. View course details and student enrollments.
            </Typography>
            <Typography variant="body2" sx={{ color: textColorTertiary }}>
              Click to view all courses →
            </Typography>
          </Paper>
        </Grid>

        <Grid item xs={12} md={4}>
          <Paper
            elevation={0}
            sx={{
              p: 3,
              borderRadius: 3,
              bgcolor: cardBg,
              backdropFilter: 'blur(20px)',
              border: `1px solid ${cardBorder}`,
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              '&:hover': {
                borderColor: mode === 'dark' ? 'rgba(255, 255, 255, 0.2)' : 'rgba(0, 0, 0, 0.2)',
                transform: 'translateY(-2px)',
              },
            }}
            onClick={() => navigate('/faculty/students')}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
              <People sx={{ color: textColor, mr: 1.5, fontSize: 28 }} />
              <Typography variant="h6" sx={{ color: textColor, fontWeight: 600 }}>
                Manage Students
              </Typography>
            </Box>
            <Typography variant="body2" sx={{ color: textColorSecondary, mb: 2, flexGrow: 1 }}>
              View all students and enroll them in your courses.
            </Typography>
            <Typography variant="body2" sx={{ color: textColorTertiary }}>
              Click to view all students →
            </Typography>
          </Paper>
        </Grid>

        <Grid item xs={12} md={4}>
          <Paper
            elevation={0}
            sx={{
              p: 3,
              borderRadius: 3,
              bgcolor: cardBg,
              backdropFilter: 'blur(20px)',
              border: `1px solid ${cardBorder}`,
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              '&:hover': {
                borderColor: mode === 'dark' ? 'rgba(255, 255, 255, 0.2)' : 'rgba(0, 0, 0, 0.2)',
                transform: 'translateY(-2px)',
              },
            }}
            onClick={() => navigate('/faculty/analytics')}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
              <AnalyticsIcon sx={{ color: textColor, mr: 1.5, fontSize: 28 }} />
              <Typography variant="h6" sx={{ color: textColor, fontWeight: 600 }}>
                View Analytics
              </Typography>
            </Box>
            <Typography variant="body2" sx={{ color: textColorSecondary, mb: 2, flexGrow: 1 }}>
              Analyze course performance with interactive charts and visual insights into enrollments and trends.
            </Typography>
            <Typography variant="body2" sx={{ color: textColorTertiary }}>
              Click to view analytics →
            </Typography>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  )
}

export default FacultyDashboard

