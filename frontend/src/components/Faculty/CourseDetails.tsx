import { useEffect, useState } from 'react'
import {
  Box,
  Typography,
  Paper,
  Button,
  Chip,
  CircularProgress,
  Alert,
  IconButton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  Grid,
} from '@mui/material'
import { ArrowBack, Edit, Delete, PersonAdd, PersonRemove, Upload, Description, DeleteOutline } from '@mui/icons-material'
import { useNavigate, useParams } from 'react-router-dom'
import { getCourseById, getCourseEnrollments, enrollStudent, removeStudent, getAllStudents, uploadCourseDocument, getCourseDocuments, deleteCourseDocument } from '../../services/api'
import type { CourseResponse, EnrollmentResponse, Student, CourseDocumentResponse } from '../../services/api'
import { useTheme } from '../../contexts/ThemeContext'

const CourseDetails = () => {
  const navigate = useNavigate()
  const { mode } = useTheme()
  const { courseId } = useParams<{ courseId: string }>()

  // Theme-aware colors
  const textColor = mode === 'dark' ? '#ffffff' : '#1e293b'
  const textColorSecondary = mode === 'dark' ? 'rgba(255, 255, 255, 0.7)' : 'rgba(30, 41, 59, 0.7)'
  const textColorTertiary = mode === 'dark' ? 'rgba(255, 255, 255, 0.6)' : 'rgba(30, 41, 59, 0.6)'
  const textColorQuaternary = mode === 'dark' ? 'rgba(255, 255, 255, 0.5)' : 'rgba(30, 41, 59, 0.5)'
  const cardBg = mode === 'dark' ? 'rgba(255, 255, 255, 0.05)' : 'rgba(255, 255, 255, 0.8)'
  const cardBorder = mode === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)'
  const buttonBg = mode === 'dark' ? '#ffffff' : '#6366f1'
  const buttonColor = mode === 'dark' ? '#000000' : '#ffffff'
  const buttonHover = mode === 'dark' ? '#f5f5f5' : '#4f46e5'
  const [course, setCourse] = useState<CourseResponse | null>(null)
  const [enrollments, setEnrollments] = useState<EnrollmentResponse[]>([])
  const [students, setStudents] = useState<Student[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [enrollDialogOpen, setEnrollDialogOpen] = useState(false)
  const [selectedStudentId, setSelectedStudentId] = useState('')
  const [removeDialogOpen, setRemoveDialogOpen] = useState(false)
  const [studentToRemove, setStudentToRemove] = useState<string | null>(null)
  const [documents, setDocuments] = useState<CourseDocumentResponse[]>([])
  const [uploadDialogOpen, setUploadDialogOpen] = useState(false)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [documentDescription, setDocumentDescription] = useState('')
  const [uploading, setUploading] = useState(false)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [documentToDelete, setDocumentToDelete] = useState<string | null>(null)

  useEffect(() => {
    if (courseId) {
      loadCourseData()
    }
  }, [courseId])

  const loadCourseData = async () => {
    if (!courseId) return
    try {
      setLoading(true)
      const [courseData, enrollmentsData, studentsData, documentsData] = await Promise.all([
        getCourseById(courseId),
        getCourseEnrollments(courseId),
        getAllStudents(),
        getCourseDocuments(courseId).catch(() => []), // Don't fail if documents fail
      ])
      setCourse(courseData)
      setEnrollments(enrollmentsData)
      setStudents(studentsData)
      setDocuments(documentsData)
    } catch (err: any) {
      setError(err.message || 'Failed to load course data')
    } finally {
      setLoading(false)
    }
  }

  const handleEnroll = async () => {
    if (!selectedStudentId || !courseId) return

    try {
      await enrollStudent({ courseId: courseId, studentId: selectedStudentId })
      await loadCourseData()
      setEnrollDialogOpen(false)
      setSelectedStudentId('')
    } catch (err: any) {
      setError(err.message || 'Failed to enroll student')
    }
  }

  const handleRemove = async () => {
    if (!studentToRemove || !courseId) return

    try {
      await removeStudent(courseId, studentToRemove)
      await loadCourseData()
      setRemoveDialogOpen(false)
      setStudentToRemove(null)
    } catch (err: any) {
      setError(err.message || 'Failed to remove student')
    }
  }

  const openRemoveDialog = (studentId: string) => {
    setStudentToRemove(studentId)
    setRemoveDialogOpen(true)
  }

  const availableStudents = students.filter(
    student => !enrollments.some(enrollment => enrollment.studentId === student.id)
  )

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      setSelectedFile(file)
    }
  }

  const handleUpload = async () => {
    if (!selectedFile || !courseId) return

    try {
      setUploading(true)
      setError(null)
      await uploadCourseDocument(courseId, selectedFile, documentDescription)
      await loadCourseData()
      setUploadDialogOpen(false)
      setSelectedFile(null)
      setDocumentDescription('')
    } catch (err: any) {
      setError(err.message || 'Failed to upload document')
    } finally {
      setUploading(false)
    }
  }

  const handleDeleteDocument = async () => {
    if (!documentToDelete || !courseId) return

    try {
      await deleteCourseDocument(courseId, documentToDelete)
      await loadCourseData()
      setDeleteDialogOpen(false)
      setDocumentToDelete(null)
    } catch (err: any) {
      setError(err.message || 'Failed to delete document')
    }
  }

  const openDeleteDocumentDialog = (documentId: string) => {
    setDocumentToDelete(documentId)
    setDeleteDialogOpen(true)
  }

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i]
  }

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress sx={{ color: textColor }} />
      </Box>
    )
  }

  if (!course) {
    return (
      <Alert severity="error" sx={{ m: 2, bgcolor: 'rgba(244, 67, 54, 0.1)', color: '#ff5252' }}>
        Course not found
      </Alert>
    )
  }

  return (
    <Box sx={{ p: 4 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 4 }}>
        <IconButton
          onClick={() => navigate('/faculty/courses')}
          sx={{ color: textColor }}
        >
          <ArrowBack />
        </IconButton>
        <Typography variant="h4" sx={{ fontWeight: 600, color: textColor, letterSpacing: '-0.02em' }}>
          {course.courseCode} - {course.courseName}
        </Typography>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3, bgcolor: 'rgba(244, 67, 54, 0.1)', color: '#ff5252' }}>
          {error}
        </Alert>
      )}

      <Grid container spacing={3}>
        <Grid item xs={12} md={8}>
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
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', mb: 3 }}>
              <Box>
                <Typography variant="h6" sx={{ color: textColor, mb: 1 }}>
                  Course Information
                </Typography>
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
              </Box>
              <Button
                variant="outlined"
                startIcon={<Edit />}
                onClick={() => navigate(`/faculty/courses/${courseId}/edit`)}
                sx={{
                  borderColor: cardBorder,
                  color: textColor,
                  textTransform: 'none',
                }}
              >
                Edit
              </Button>
            </Box>

            <Typography variant="body2" sx={{ color: textColorTertiary, mb: 2 }}>
              <strong>Description:</strong> {course.description || 'No description provided'}
            </Typography>
            <Typography variant="body2" sx={{ color: textColorTertiary, mb: 1 }}>
              <strong>Semester:</strong> {course.semester || 'N/A'}
            </Typography>
            <Typography variant="body2" sx={{ color: textColorTertiary, mb: 1 }}>
              <strong>Academic Year:</strong> {course.academicYear || 'N/A'}
            </Typography>
            <Typography variant="body2" sx={{ color: textColorTertiary }}>
              <strong>Enrollment:</strong> {course.currentEnrollment} / {course.maxStudents} students
            </Typography>
          </Paper>

          <Paper
            elevation={0}
            sx={{
              p: 3,
              background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.1) 0%, rgba(168, 85, 247, 0.08) 100%)',
              backdropFilter: 'blur(20px)',
              border: '1px solid rgba(99, 102, 241, 0.2)',
              borderRadius: 3,
            }}
          >
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <Typography variant="h6" sx={{ color: textColor }}>
                Enrolled Students ({enrollments.length})
              </Typography>
              <Button
                variant="contained"
                startIcon={<PersonAdd />}
                onClick={() => setEnrollDialogOpen(true)}
                disabled={availableStudents.length === 0}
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
                Add Student
              </Button>
            </Box>

            {enrollments.length === 0 ? (
              <Typography variant="body2" sx={{ color: textColorQuaternary, textAlign: 'center', py: 3 }}>
                No students enrolled yet
              </Typography>
            ) : (
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell sx={{ color: textColorSecondary, fontWeight: 600 }}>Username</TableCell>
                      <TableCell sx={{ color: textColorSecondary, fontWeight: 600 }}>Email</TableCell>
                      <TableCell sx={{ color: textColorSecondary, fontWeight: 600 }}>Enrolled Date</TableCell>
                      <TableCell sx={{ color: textColorSecondary, fontWeight: 600 }}>Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {enrollments.map((enrollment) => (
                      <TableRow key={enrollment.id}>
                        <TableCell sx={{ color: textColor }}>{enrollment.studentUsername}</TableCell>
                        <TableCell sx={{ color: textColor }}>{enrollment.studentEmail}</TableCell>
                        <TableCell sx={{ color: textColor }}>
                          {new Date(enrollment.enrollmentDate).toLocaleDateString()}
                        </TableCell>
                        <TableCell>
                          <IconButton
                            size="small"
                            onClick={() => openRemoveDialog(enrollment.studentId)}
                            sx={{ color: 'rgba(255, 82, 82, 0.7)' }}
                          >
                            <PersonRemove fontSize="small" />
                          </IconButton>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
          </Paper>

          {/* RAG Documents Section */}
          <Paper
            elevation={0}
            sx={{
              p: 3,
              mt: 3,
              background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.1) 0%, rgba(168, 85, 247, 0.08) 100%)',
              backdropFilter: 'blur(20px)',
              border: '1px solid rgba(99, 102, 241, 0.2)',
              borderRadius: 3,
            }}
          >
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Description sx={{ color: textColor, fontSize: 28 }} />
                <Typography variant="h6" sx={{ color: textColor }}>
                  RAG Context Documents ({documents.length})
                </Typography>
              </Box>
              <Button
                variant="contained"
                startIcon={<Upload />}
                onClick={() => setUploadDialogOpen(true)}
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
                Upload Document
              </Button>
            </Box>

            <Typography variant="body2" sx={{ color: textColorTertiary, mb: 2 }}>
              Upload course documents (syllabus, project timelines, submission dates, etc.) to provide context for student questions.
            </Typography>

            {documents.length === 0 ? (
              <Typography variant="body2" sx={{ color: textColorQuaternary, textAlign: 'center', py: 3 }}>
                No documents uploaded yet. Upload documents to enhance chatbot responses with course-specific context.
              </Typography>
            ) : (
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell sx={{ color: textColorSecondary, fontWeight: 600 }}>Document Name</TableCell>
                      <TableCell sx={{ color: textColorSecondary, fontWeight: 600 }}>Type</TableCell>
                      <TableCell sx={{ color: textColorSecondary, fontWeight: 600 }}>Size</TableCell>
                      <TableCell sx={{ color: textColorSecondary, fontWeight: 600 }}>Uploaded</TableCell>
                      <TableCell sx={{ color: textColorSecondary, fontWeight: 600 }}>Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {documents.map((document) => (
                      <TableRow key={document.id}>
                        <TableCell sx={{ color: textColor }}>
                          <Box>
                            <Typography variant="body2" sx={{ fontWeight: 500 }}>
                              {document.originalFileName}
                            </Typography>
                            {document.description && (
                              <Typography variant="caption" sx={{ color: textColorQuaternary }}>
                                {document.description}
                              </Typography>
                            )}
                          </Box>
                        </TableCell>
                        <TableCell sx={{ color: textColor }}>
                          {document.fileType?.split('/')[1]?.toUpperCase() || 'N/A'}
                        </TableCell>
                        <TableCell sx={{ color: textColor }}>
                          {formatFileSize(document.fileSize)}
                        </TableCell>
                        <TableCell sx={{ color: textColor }}>
                          {new Date(document.createdAt).toLocaleDateString()}
                        </TableCell>
                        <TableCell>
                          <IconButton
                            size="small"
                            onClick={() => openDeleteDocumentDialog(document.id)}
                            sx={{ color: 'rgba(255, 82, 82, 0.7)' }}
                          >
                            <DeleteOutline fontSize="small" />
                          </IconButton>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
          </Paper>
        </Grid>
      </Grid>

      {/* Upload Document Dialog */}
      <Dialog
        open={uploadDialogOpen}
        onClose={() => {
          if (!uploading) {
            setUploadDialogOpen(false)
            setSelectedFile(null)
            setDocumentDescription('')
          }
        }}
        PaperProps={{
          sx: {
            bgcolor: cardBg,
            backdropFilter: 'blur(20px)',
            border: `1px solid ${cardBorder}`,
          },
        }}
      >
        <DialogTitle sx={{ color: textColor }}>Upload RAG Context Document</DialogTitle>
        <DialogContent>
          <Box sx={{ mt: 2, minWidth: 400 }}>
            <input
              accept=".pdf,.txt,.doc,.docx,.md"
              style={{ display: 'none' }}
              id="file-upload"
              type="file"
              onChange={handleFileSelect}
            />
            <label htmlFor="file-upload">
              <Button
                variant="outlined"
                component="span"
                fullWidth
                startIcon={<Upload />}
                sx={{
                  mb: 2,
                  borderColor: cardBorder,
                  color: textColor,
                  textTransform: 'none',
                  '&:hover': {
                    borderColor: mode === 'dark' ? 'rgba(255, 255, 255, 0.4)' : 'rgba(0, 0, 0, 0.2)',
                  },
                }}
              >
                {selectedFile ? selectedFile.name : 'Select File (PDF, TXT, DOC, DOCX, MD)'}
              </Button>
            </label>
            {selectedFile && (
              <Typography variant="caption" sx={{ color: textColorTertiary, display: 'block', mb: 2 }}>
                Size: {formatFileSize(selectedFile.size)}
              </Typography>
            )}
            <TextField
              fullWidth
              label="Description (Optional)"
              value={documentDescription}
              onChange={(e) => setDocumentDescription(e.target.value)}
              placeholder="e.g., Project Timeline, Course Syllabus"
              multiline
              rows={3}
              InputLabelProps={{ sx: { color: textColorSecondary } }}
              InputProps={{ sx: { color: textColor } }}
              sx={{
                '& .MuiOutlinedInput-root': {
                  '& fieldset': {
                    borderColor: 'rgba(255, 255, 255, 0.2)',
                  },
                  '&:hover fieldset': {
                    borderColor: 'rgba(255, 255, 255, 0.3)',
                  },
                  '&.Mui-focused fieldset': {
                    borderColor: 'rgba(99, 102, 241, 0.5)',
                  },
                },
              }}
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button
            onClick={() => {
              setUploadDialogOpen(false)
              setSelectedFile(null)
              setDocumentDescription('')
            }}
            disabled={uploading}
            sx={{ color: textColorSecondary }}
          >
            Cancel
          </Button>
          <Button
            onClick={handleUpload}
            variant="contained"
            disabled={!selectedFile || uploading}
            sx={{
              bgcolor: buttonBg,
              color: buttonColor,
              '&:hover': {
                bgcolor: buttonHover,
              },
            }}
          >
            {uploading ? <CircularProgress size={20} sx={{ color: buttonColor }} /> : 'Upload'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Document Dialog */}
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
        <DialogTitle sx={{ color: textColor }}>Delete Document</DialogTitle>
        <DialogContent>
          <Typography sx={{ color: textColorSecondary }}>
            Are you sure you want to delete this document? This action cannot be undone.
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
            onClick={handleDeleteDocument}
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

      {/* Enroll Student Dialog */}
      <Dialog
        open={enrollDialogOpen}
        onClose={() => setEnrollDialogOpen(false)}
        PaperProps={{
          sx: {
            bgcolor: cardBg,
            backdropFilter: 'blur(20px)',
            border: `1px solid ${cardBorder}`,
          },
        }}
      >
        <DialogTitle sx={{ color: textColor }}>Enroll Student</DialogTitle>
        <DialogContent>
          <TextField
            fullWidth
            select
            label="Select Student"
            value={selectedStudentId}
            onChange={(e) => setSelectedStudentId(e.target.value)}
            sx={{ mt: 2, minWidth: 300 }}
            InputLabelProps={{ sx: { color: textColorSecondary } }}
            InputProps={{ sx: { color: textColor } }}
          >
            {availableStudents.map((student) => (
              <MenuItem key={student.id} value={student.id}>
                {student.username} ({student.email})
              </MenuItem>
            ))}
          </TextField>
        </DialogContent>
        <DialogActions>
          <Button
            onClick={() => setEnrollDialogOpen(false)}
            sx={{ color: textColorSecondary }}
          >
            Cancel
          </Button>
          <Button
            onClick={handleEnroll}
            variant="contained"
            disabled={!selectedStudentId}
            sx={{
              bgcolor: buttonBg,
              color: buttonColor,
              '&:hover': {
                bgcolor: buttonHover,
              },
            }}
          >
            Enroll
          </Button>
        </DialogActions>
      </Dialog>

      {/* Remove Student Dialog */}
      <Dialog
        open={removeDialogOpen}
        onClose={() => setRemoveDialogOpen(false)}
        PaperProps={{
          sx: {
            bgcolor: cardBg,
            backdropFilter: 'blur(20px)',
            border: `1px solid ${cardBorder}`,
          },
        }}
      >
        <DialogTitle sx={{ color: textColor }}>Remove Student</DialogTitle>
        <DialogContent>
          <Typography sx={{ color: textColorSecondary }}>
            Are you sure you want to remove this student from the course?
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button
            onClick={() => setRemoveDialogOpen(false)}
            sx={{ color: textColorSecondary }}
          >
            Cancel
          </Button>
          <Button
            onClick={handleRemove}
            variant="contained"
            sx={{
              bgcolor: '#ff5252',
              color: '#ffffff',
              '&:hover': {
                bgcolor: '#ff1744',
              },
            }}
          >
            Remove
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}

export default CourseDetails

