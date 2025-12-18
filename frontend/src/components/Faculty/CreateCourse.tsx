import { useState, useEffect } from 'react'
import {
  Box,
  Typography,
  Paper,
  TextField,
  Button,
  Alert,
  CircularProgress,
  IconButton,
} from '@mui/material'
import { ArrowBack } from '@mui/icons-material'
import { useNavigate } from 'react-router-dom'
import { createCourse, updateCourse, getCourseById } from '../../services/api'
import type { CourseRequest } from '../../services/api'
import { useTheme } from '../../contexts/ThemeContext'

interface CreateCourseProps {
  courseId?: string
}

const CreateCourse = ({ courseId }: CreateCourseProps) => {
  const navigate = useNavigate()
  const { mode } = useTheme()

  // Theme-aware colors
  const textColor = mode === 'dark' ? '#ffffff' : '#1e293b'
  const textColorSecondary = mode === 'dark' ? 'rgba(255, 255, 255, 0.7)' : 'rgba(30, 41, 59, 0.7)'
  const cardBg = mode === 'dark' ? 'rgba(255, 255, 255, 0.05)' : 'rgba(255, 255, 255, 0.8)'
  const cardBorder = mode === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)'
  const buttonBg = mode === 'dark' ? '#ffffff' : '#6366f1'
  const buttonColor = mode === 'dark' ? '#000000' : '#ffffff'
  const buttonHover = mode === 'dark' ? '#f5f5f5' : '#4f46e5'
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [formData, setFormData] = useState<CourseRequest>({
    courseName: '',
    courseCode: '',
    description: '',
    semester: '',
    academicYear: '',
    maxStudents: 30,
  })

  useEffect(() => {
    if (courseId) {
      loadCourse()
    }
  }, [courseId])

  const loadCourse = async () => {
    try {
      setLoading(true)
      const course = await getCourseById(courseId!)
      setFormData({
        courseName: course.courseName,
        courseCode: course.courseCode,
        description: course.description || '',
        semester: course.semester || '',
        academicYear: course.academicYear || '',
        maxStudents: course.maxStudents,
      })
    } catch (err: any) {
      setError(err.message || 'Failed to load course')
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (field: keyof CourseRequest) => (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const value = field === 'maxStudents' ? parseInt(e.target.value) || 0 : e.target.value
    setFormData({ ...formData, [field]: value })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    if (!formData.courseName || !formData.courseCode || !formData.maxStudents) {
      setError('Please fill in all required fields')
      return
    }

    try {
      setLoading(true)
      if (courseId) {
        await updateCourse(courseId, formData)
      } else {
        await createCourse(formData)
      }
      navigate('/faculty/courses')
    } catch (err: any) {
      setError(err.message || 'Failed to save course')
    } finally {
      setLoading(false)
    }
  }

  if (loading && courseId) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress sx={{ color: textColor }} />
      </Box>
    )
  }

  return (
    <Box sx={{ p: 4, maxWidth: 800, mx: 'auto' }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 4 }}>
        <IconButton
          onClick={() => navigate('/faculty/courses')}
          sx={{ color: textColor }}
        >
          <ArrowBack />
        </IconButton>
        <Typography variant="h4" sx={{ fontWeight: 600, color: textColor, letterSpacing: '-0.02em' }}>
          {courseId ? 'Edit Course' : 'Create Course'}
        </Typography>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3, bgcolor: 'rgba(244, 67, 54, 0.1)', color: '#ff5252' }}>
          {error}
        </Alert>
      )}

      <Paper
        elevation={0}
        component="form"
        onSubmit={handleSubmit}
        sx={{
          p: 4,
          background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.1) 0%, rgba(168, 85, 247, 0.08) 100%)',
          backdropFilter: 'blur(20px)',
          border: '1px solid rgba(99, 102, 241, 0.2)',
          borderRadius: 3,
        }}
      >
        <TextField
          fullWidth
          label="Course Name"
          value={formData.courseName}
          onChange={handleChange('courseName')}
          required
          disabled={loading}
          margin="normal"
          InputLabelProps={{ sx: { color: textColorSecondary } }}
          InputProps={{ sx: { color: textColor } }}
        />

        <TextField
          fullWidth
          label="Course Code"
          value={formData.courseCode}
          onChange={handleChange('courseCode')}
          required
          disabled={loading}
          margin="normal"
          InputLabelProps={{ sx: { color: textColorSecondary } }}
          InputProps={{ sx: { color: textColor } }}
        />

        <TextField
          fullWidth
          label="Description"
          value={formData.description}
          onChange={handleChange('description')}
          multiline
          rows={4}
          disabled={loading}
          margin="normal"
          InputLabelProps={{ sx: { color: textColorSecondary } }}
          InputProps={{ sx: { color: textColor } }}
        />

        <TextField
          fullWidth
          label="Semester"
          value={formData.semester}
          onChange={handleChange('semester')}
          placeholder="e.g., Fall 2024"
          disabled={loading}
          margin="normal"
          InputLabelProps={{ sx: { color: textColorSecondary } }}
          InputProps={{ sx: { color: textColor } }}
        />

        <TextField
          fullWidth
          label="Academic Year"
          value={formData.academicYear}
          onChange={handleChange('academicYear')}
          placeholder="e.g., 2024-2025"
          disabled={loading}
          margin="normal"
          InputLabelProps={{ sx: { color: textColorSecondary } }}
          InputProps={{ sx: { color: textColor } }}
        />

        <TextField
          fullWidth
          label="Max Students"
          type="number"
          value={formData.maxStudents}
          onChange={handleChange('maxStudents')}
          required
          disabled={loading}
          margin="normal"
          InputLabelProps={{ sx: { color: textColorSecondary } }}
          InputProps={{ sx: { color: textColor } }}
        />

        <Box sx={{ display: 'flex', gap: 2, mt: 4 }}>
          <Button
            type="button"
            variant="outlined"
            onClick={() => navigate('/faculty/courses')}
            disabled={loading}
            sx={{
              borderColor: cardBorder,
              color: textColor,
              textTransform: 'none',
              fontWeight: 600,
            }}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            variant="contained"
            disabled={loading}
            sx={{
              bgcolor: buttonBg,
              color: buttonColor,
              textTransform: 'none',
              fontWeight: 600,
              flex: 1,
              '&:hover': {
                bgcolor: buttonHover,
              },
            }}
          >
            {loading ? <CircularProgress size={24} sx={{ color: buttonColor }} /> : (courseId ? 'Update' : 'Create')}
          </Button>
        </Box>
      </Paper>
    </Box>
  )
}

export default CreateCourse

