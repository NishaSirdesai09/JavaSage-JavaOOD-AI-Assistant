import { useEffect, useState } from 'react'
import {
  Box,
  Typography,
  Paper,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  Chip,
  CircularProgress,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material'
import { Add, Edit, Delete, Visibility, ArrowBack } from '@mui/icons-material'
import { useNavigate } from 'react-router-dom'
import { getMyCourses, deleteCourse } from '../../services/api'
import type { CourseResponse } from '../../services/api'
import { useTheme } from '../../contexts/ThemeContext'

const CourseList = () => {
  const navigate = useNavigate()
  const { mode } = useTheme()
  const [courses, setCourses] = useState<CourseResponse[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [courseToDelete, setCourseToDelete] = useState<string | null>(null)

  // Theme-aware colors
  const textColor = mode === 'dark' ? '#ffffff' : '#1e293b'
  const textColorSecondary = mode === 'dark' ? 'rgba(255, 255, 255, 0.7)' : 'rgba(30, 41, 59, 0.7)'
  const textColorTertiary = mode === 'dark' ? 'rgba(255, 255, 255, 0.6)' : 'rgba(30, 41, 59, 0.6)'
  const cardBg = mode === 'dark' ? 'rgba(255, 255, 255, 0.05)' : 'rgba(255, 255, 255, 0.8)'
  const cardBorder = mode === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)'
  const hoverBg = mode === 'dark' ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.05)'
  const buttonBg = mode === 'dark' ? '#ffffff' : '#6366f1'
  const buttonColor = mode === 'dark' ? '#000000' : '#ffffff'
  const buttonHover = mode === 'dark' ? '#f5f5f5' : '#4f46e5'

  useEffect(() => {
    loadCourses()
  }, [])

  const loadCourses = async () => {
    try {
      setLoading(true)
      const data = await getMyCourses()
      setCourses(data)
    } catch (err: any) {
      setError(err.message || 'Failed to load courses')
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async () => {
    if (!courseToDelete) return

    try {
      await deleteCourse(courseToDelete)
      setCourses(courses.filter(c => c.id !== courseToDelete))
      setDeleteDialogOpen(false)
      setCourseToDelete(null)
    } catch (err: any) {
      setError(err.message || 'Failed to delete course')
    }
  }

  const openDeleteDialog = (courseId: string) => {
    setCourseToDelete(courseId)
    setDeleteDialogOpen(true)
  }

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress sx={{ color: textColor }} />
      </Box>
    )
  }

  return (
    <Box sx={{ p: 4 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 4 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <IconButton
            onClick={() => navigate('/faculty')}
            sx={{ color: textColor }}
          >
            <ArrowBack />
          </IconButton>
          <Typography variant="h4" sx={{ fontWeight: 600, color: textColor, letterSpacing: '-0.02em' }}>
            My Courses
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={() => navigate('/faculty/courses/create')}
          sx={{
            bgcolor: buttonBg,
            color: buttonColor,
            textTransform: 'none',
            fontWeight: 600,
            '&:hover': {
              bgcolor: buttonHover,
            },
          }}
        >
          Create Course
        </Button>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3, bgcolor: 'rgba(244, 67, 54, 0.1)', color: '#ff5252' }}>
          {error}
        </Alert>
      )}

      {courses.length === 0 ? (
        <Paper
          elevation={0}
          sx={{
            p: 4,
            textAlign: 'center',
            bgcolor: cardBg,
            backdropFilter: 'blur(20px)',
            border: `1px solid ${cardBorder}`,
            borderRadius: 3,
          }}
        >
          <Typography variant="h6" sx={{ color: textColor, mb: 2 }}>
            No courses yet
          </Typography>
          <Typography variant="body2" sx={{ color: textColorTertiary, mb: 3 }}>
            Create your first course to get started
          </Typography>
          <Button
            variant="contained"
            startIcon={<Add />}
            onClick={() => navigate('/faculty/courses/create')}
            sx={{
              bgcolor: buttonBg,
              color: buttonColor,
              textTransform: 'none',
              fontWeight: 600,
              '&:hover': {
                bgcolor: buttonHover,
              },
            }}
          >
            Create Course
          </Button>
        </Paper>
      ) : (
        <TableContainer
          component={Paper}
          elevation={0}
          sx={{
            bgcolor: cardBg,
            backdropFilter: 'blur(20px)',
            border: `1px solid ${cardBorder}`,
            borderRadius: 3,
          }}
        >
          <Table>
            <TableHead>
              <TableRow>
                <TableCell sx={{ color: textColorSecondary, fontWeight: 600 }}>Course Code</TableCell>
                <TableCell sx={{ color: textColorSecondary, fontWeight: 600 }}>Course Name</TableCell>
                <TableCell sx={{ color: textColorSecondary, fontWeight: 600 }}>Semester</TableCell>
                <TableCell sx={{ color: textColorSecondary, fontWeight: 600 }}>Enrollment</TableCell>
                <TableCell sx={{ color: textColorSecondary, fontWeight: 600 }}>Status</TableCell>
                <TableCell sx={{ color: textColorSecondary, fontWeight: 600 }}>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {courses.map((course) => (
                <TableRow
                  key={course.id}
                  sx={{
                    '&:hover': {
                      bgcolor: hoverBg,
                    },
                  }}
                >
                  <TableCell sx={{ color: textColor }}>{course.courseCode}</TableCell>
                  <TableCell sx={{ color: textColor }}>{course.courseName}</TableCell>
                  <TableCell sx={{ color: textColor }}>{course.semester || 'N/A'}</TableCell>
                  <TableCell sx={{ color: textColor }}>
                    {course.currentEnrollment} / {course.maxStudents}
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={course.isActive ? 'Active' : 'Inactive'}
                      size="small"
                      sx={{
                        bgcolor: course.isActive
                          ? 'rgba(76, 175, 80, 0.2)'
                          : 'rgba(158, 158, 158, 0.2)',
                        color: course.isActive ? '#81c784' : '#9e9e9e',
                        border: `1px solid ${course.isActive ? 'rgba(76, 175, 80, 0.3)' : 'rgba(158, 158, 158, 0.3)'}`,
                      }}
                    />
                  </TableCell>
                  <TableCell>
                    <Box sx={{ display: 'flex', gap: 1 }}>
                      <IconButton
                        size="small"
                        onClick={() => navigate(`/faculty/courses/${course.id}`)}
                        sx={{ color: textColorSecondary }}
                      >
                        <Visibility fontSize="small" />
                      </IconButton>
                      <IconButton
                        size="small"
                        onClick={() => navigate(`/faculty/courses/${course.id}/edit`)}
                        sx={{ color: textColorSecondary }}
                      >
                        <Edit fontSize="small" />
                      </IconButton>
                      <IconButton
                        size="small"
                        onClick={() => openDeleteDialog(course.id)}
                        sx={{ color: 'rgba(255, 82, 82, 0.7)' }}
                      >
                        <Delete fontSize="small" />
                      </IconButton>
                    </Box>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      <Dialog
        open={deleteDialogOpen}
        onClose={() => setDeleteDialogOpen(false)}
        PaperProps={{
          sx: {
            bgcolor: cardBg,
            backdropFilter: 'blur(20px)',
            border: `1px solid ${cardBorder}`,
          },
        }}
      >
        <DialogTitle sx={{ color: textColor }}>Delete Course</DialogTitle>
        <DialogContent>
          <Typography sx={{ color: textColorSecondary }}>
            Are you sure you want to delete this course? This action cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button
            onClick={() => setDeleteDialogOpen(false)}
            sx={{ color: textColorSecondary }}
          >
            Cancel
          </Button>
          <Button
            onClick={handleDelete}
            variant="contained"
            sx={{
              bgcolor: '#ff5252',
              color: '#ffffff',
              '&:hover': {
                bgcolor: '#ff1744',
              },
            }}
          >
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}

export default CourseList

