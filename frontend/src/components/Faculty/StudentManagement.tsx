import { useEffect, useState } from 'react'
import {
  Box,
  Typography,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  CircularProgress,
  Alert,
  IconButton,
  TextField,
  InputAdornment,
  Chip,
} from '@mui/material'
import { ArrowBack, Search } from '@mui/icons-material'
import { useNavigate } from 'react-router-dom'
import { getAllStudents } from '../../services/api'
import type { Student } from '../../services/api'
import { useTheme } from '../../contexts/ThemeContext'

const StudentManagement = () => {
  const navigate = useNavigate()
  const { mode } = useTheme()
  const [students, setStudents] = useState<Student[]>([])
  const [filteredStudents, setFilteredStudents] = useState<Student[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [searchTerm, setSearchTerm] = useState('')

  // Theme-aware colors
  const textColor = mode === 'dark' ? '#ffffff' : '#1e293b'
  const textColorSecondary = mode === 'dark' ? 'rgba(255, 255, 255, 0.7)' : 'rgba(30, 41, 59, 0.7)'
  const textColorTertiary = mode === 'dark' ? 'rgba(255, 255, 255, 0.5)' : 'rgba(30, 41, 59, 0.5)'
  const textColorQuaternary = mode === 'dark' ? 'rgba(255, 255, 255, 0.4)' : 'rgba(30, 41, 59, 0.4)'
  const borderColor = mode === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)'
  const hoverBg = mode === 'dark' ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.05)'

  useEffect(() => {
    loadStudents()
  }, [])

  useEffect(() => {
    if (searchTerm) {
      const filtered = students.filter(
        student =>
          student.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
          student.email.toLowerCase().includes(searchTerm.toLowerCase())
      )
      setFilteredStudents(filtered)
    } else {
      setFilteredStudents(students)
    }
  }, [searchTerm, students])

  const loadStudents = async () => {
    try {
      setLoading(true)
      const data = await getAllStudents()
      setStudents(data)
      setFilteredStudents(data)
    } catch (err: any) {
      setError(err.message || 'Failed to load students')
    } finally {
      setLoading(false)
    }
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
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 4 }}>
        <IconButton
          onClick={() => navigate('/faculty')}
          sx={{ color: textColor }}
        >
          <ArrowBack />
        </IconButton>
        <Typography variant="h4" sx={{ fontWeight: 600, color: textColor, letterSpacing: '-0.02em' }}>
          Student Management
        </Typography>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3, bgcolor: 'rgba(244, 67, 54, 0.1)', color: '#ff5252' }}>
          {error}
        </Alert>
      )}

      <Paper
        elevation={0}
        sx={{
          p: 3,
          mb: 3,
          background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.1) 0%, rgba(168, 85, 247, 0.08) 100%)',
          backdropFilter: 'blur(20px)',
          border: '1px solid rgba(99, 102, 241, 0.2)',
          borderRadius: 3,
        }}
      >
        <TextField
          fullWidth
          placeholder="Search students by username or email..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <Search sx={{ color: textColorTertiary }} />
              </InputAdornment>
            ),
            sx: { color: textColor },
          }}
          sx={{
            '& .MuiInputBase-input::placeholder': {
              color: textColorQuaternary,
              opacity: 1,
            },
          }}
        />
      </Paper>

      <Paper
        elevation={0}
        sx={{
          background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.1) 0%, rgba(168, 85, 247, 0.08) 100%)',
          backdropFilter: 'blur(20px)',
          border: '1px solid rgba(99, 102, 241, 0.2)',
          borderRadius: 3,
        }}
      >
        <Box sx={{ p: 3, borderBottom: `1px solid ${borderColor}` }}>
          <Typography variant="h6" sx={{ color: textColor }}>
            All Students ({filteredStudents.length})
          </Typography>
        </Box>

        {filteredStudents.length === 0 ? (
          <Box sx={{ p: 4, textAlign: 'center' }}>
            <Typography variant="body2" sx={{ color: textColorTertiary }}>
              {searchTerm ? 'No students found matching your search' : 'No students available'}
            </Typography>
          </Box>
        ) : (
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell sx={{ color: textColorSecondary, fontWeight: 600 }}>Username</TableCell>
                  <TableCell sx={{ color: textColorSecondary, fontWeight: 600 }}>Email</TableCell>
                  <TableCell sx={{ color: textColorSecondary, fontWeight: 600 }}>Role</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredStudents.map((student) => (
                  <TableRow
                    key={student.id}
                    sx={{
                      '&:hover': {
                        bgcolor: hoverBg,
                      },
                    }}
                  >
                    <TableCell sx={{ color: textColor }}>{student.username}</TableCell>
                    <TableCell sx={{ color: textColor }}>{student.email}</TableCell>
                    <TableCell>
                      <Chip
                        label={student.role}
                        size="small"
                        sx={{
                          bgcolor: 'rgba(76, 175, 80, 0.2)',
                          color: '#81c784',
                          border: '1px solid rgba(76, 175, 80, 0.3)',
                        }}
                      />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Paper>
    </Box>
  )
}

export default StudentManagement

