import { useState } from 'react'
import {
  Paper,
  TextField,
  Button,
  Typography,
  Box,
  Alert,
  Link,
  InputAdornment,
  IconButton,
  CircularProgress,
  Fade,
  Chip,
} from '@mui/material'
import {
  Visibility,
  VisibilityOff,
  Person,
  Email,
  Lock,
  CheckCircle,
  School,
  PersonOutline,
} from '@mui/icons-material'
import { RadioGroup, FormControlLabel, Radio, FormControl, FormLabel } from '@mui/material'
import { useNavigate } from 'react-router-dom'
import { useDispatch } from 'react-redux'
import { setAuth } from '../../store/slices/authSlice'
import { register } from '../../services/api'
import { useTheme } from '../../contexts/ThemeContext'

const Register = () => {
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const { mode } = useTheme()

  // Theme-aware colors
  const textColor = mode === 'dark' ? '#ffffff' : '#1e293b'
  const textColorSecondary = mode === 'dark' ? 'rgba(255, 255, 255, 0.7)' : 'rgba(30, 41, 59, 0.7)'
  const textColorTertiary = mode === 'dark' ? 'rgba(255, 255, 255, 0.5)' : 'rgba(30, 41, 59, 0.5)'
  const cardBg = mode === 'dark' ? 'rgba(255, 255, 255, 0.05)' : 'rgba(255, 255, 255, 0.8)'
  const cardBorder = mode === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)'
  const inputBg = mode === 'dark' ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.02)'
  const inputBgHover = mode === 'dark' ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.05)'
  const inputBgFocus = mode === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.08)'
  const buttonBg = mode === 'dark' ? '#ffffff' : '#6366f1'
  const buttonColor = mode === 'dark' ? '#000000' : '#ffffff'
  const buttonHover = mode === 'dark' ? '#f5f5f5' : '#4f46e5'
  const chipBg = mode === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(99, 102, 241, 0.1)'
  const chipBorder = mode === 'dark' ? 'rgba(255, 255, 255, 0.2)' : 'rgba(99, 102, 241, 0.2)'
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'STUDENT', // Default to STUDENT
  })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  const handleChange = (field: string) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [field]: e.target.value })
  }

  const isEmailValid = formData.email.toLowerCase().endsWith('@northeastern.edu')
  const isPasswordMatch = formData.password === formData.confirmPassword && formData.password !== ''
  const isPasswordStrong = formData.password.length >= 6

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    // Validation
    if (!isEmailValid) {
      setError('Only Northeastern University email addresses (@northeastern.edu) are allowed')
      return
    }

    if (!isPasswordMatch) {
      setError('Passwords do not match')
      return
    }

    if (!isPasswordStrong) {
      setError('Password must be at least 6 characters')
      return
    }

    if (!formData.role) {
      setError('Please select a role')
      return
    }

    setLoading(true)

    try {
      const response = await register({
        username: formData.username,
        email: formData.email,
        password: formData.password,
        role: formData.role,
      })

      dispatch(
        setAuth({
          user: {
            userId: response.userId,
            username: response.username,
            email: response.email,
            role: response.role,
          },
          token: response.token,
        })
      )

      // Navigate based on role
      if (response.role === 'FACULTY') {
        navigate('/faculty')
      } else {
        navigate('/chat')
      }
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || 'Registration failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Box
      sx={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '100vh',
        background: mode === 'dark' ? '#000000' : '#f8fafc',
        backgroundImage: mode === 'dark' ? `
          radial-gradient(circle at 20% 50%, rgba(99, 102, 241, 0.1) 0%, transparent 50%),
          radial-gradient(circle at 80% 80%, rgba(168, 85, 247, 0.08) 0%, transparent 50%),
          radial-gradient(circle at 50% 20%, rgba(59, 130, 246, 0.06) 0%, transparent 50%),
          linear-gradient(180deg, #000000 0%, #0a0a0a 100%)
        ` : `
          radial-gradient(circle at 20% 50%, rgba(99, 102, 241, 0.03) 0%, transparent 50%),
          radial-gradient(circle at 80% 80%, rgba(168, 85, 247, 0.02) 0%, transparent 50%),
          radial-gradient(circle at 50% 20%, rgba(59, 130, 246, 0.02) 0%, transparent 50%),
          linear-gradient(180deg, #f8fafc 0%, #f1f5f9 100%)
        `,
        px: 2,
        py: 4,
        position: 'relative',
        '&::before': {
          content: '""',
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: mode === 'dark'
            ? 'linear-gradient(180deg, rgba(255, 255, 255, 0.02) 0%, transparent 100%)'
            : 'linear-gradient(180deg, rgba(255, 255, 255, 0.5) 0%, transparent 100%)',
          pointerEvents: 'none',
        },
      }}
    >
      <Fade in timeout={600}>
        <Paper
          elevation={0}
          sx={{
            p: 5,
            maxWidth: 500,
            width: '100%',
            borderRadius: 4,
            background: mode === 'dark'
              ? 'linear-gradient(135deg, rgba(99, 102, 241, 0.1) 0%, rgba(168, 85, 247, 0.08) 100%)'
              : 'linear-gradient(135deg, rgba(255, 255, 255, 0.95) 0%, rgba(255, 255, 255, 0.8) 100%)',
            backdropFilter: 'blur(30px)',
            border: mode === 'dark'
              ? '1px solid rgba(255, 255, 255, 0.15)'
              : '1px solid rgba(0, 0, 0, 0.08)',
            boxShadow: mode === 'dark'
              ? '0 20px 60px rgba(0, 0, 0, 0.5), inset 0 1px 0 rgba(255, 255, 255, 0.1)'
              : '0 20px 60px rgba(0, 0, 0, 0.1), inset 0 1px 0 rgba(255, 255, 255, 0.8)',
            position: 'relative',
            '&::before': {
              content: '""',
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              height: '1px',
              background: mode === 'dark'
                ? 'linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.2), transparent)'
                : 'linear-gradient(90deg, transparent, rgba(99, 102, 241, 0.3), transparent)',
            },
          }}
        >
          <Box sx={{ textAlign: 'center', mb: 4 }}>
            <Typography
              variant="h3"
              gutterBottom
              sx={{
                fontWeight: 700,
                color: textColor,
                letterSpacing: '-0.03em',
                mb: 2,
              }}
            >
              Java OOD AI Assistant
            </Typography>
            <Typography variant="h5" sx={{ fontWeight: 600, color: textColor, mb: 1, letterSpacing: '-0.01em' }}>
              Create Your Account
            </Typography>
            <Chip
              label="Northeastern Students Only"
              size="small"
              sx={{
                mt: 1,
                bgcolor: chipBg,
                color: textColor,
                border: `1px solid ${chipBorder}`,
                fontWeight: 500,
              }}
            />
          </Box>

          {error && (
            <Fade in>
              <Alert
                severity="error"
                sx={{
                  mb: 3,
                  borderRadius: 2,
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
            </Fade>
          )}

          <Box component="form" onSubmit={handleSubmit}>
            <TextField
              fullWidth
              label="Username"
              value={formData.username}
              onChange={handleChange('username')}
              margin="normal"
              required
              disabled={loading}
              InputLabelProps={{
                sx: {
                  color: textColorSecondary,
                  '&.Mui-focused': {
                    color: textColor,
                  },
                },
              }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Person sx={{ color: textColorTertiary }} />
                  </InputAdornment>
                ),
                sx: {
                  color: textColor,
                  bgcolor: inputBg,
                  borderRadius: 2,
                  '&:hover': {
                    bgcolor: inputBgHover,
                  },
                  '&.Mui-focused': {
                    bgcolor: `${inputBgFocus} !important`,
                  },
                  '&::before': {
                    display: 'none',
                  },
                  '&::after': {
                    display: 'none',
                  },
                },
              }}
              sx={{
                mb: 2,
                '& .MuiOutlinedInput-root': {
                  '& fieldset': {
                    borderColor: cardBorder,
                    borderWidth: '1px',
                  },
                  '&:hover fieldset': {
                    borderColor: mode === 'dark' ? 'rgba(255, 255, 255, 0.2)' : 'rgba(0, 0, 0, 0.2)',
                  },
                  '&.Mui-focused': {
                    '& fieldset': {
                      borderColor: mode === 'dark' ? 'rgba(255, 255, 255, 0.4)' : 'rgba(99, 102, 241, 0.5) !important',
                      borderWidth: '2px',
                    },
                  },
                  '& .MuiOutlinedInput-notchedOutline': {
                    borderColor: cardBorder,
                  },
                },
                '& .MuiInputBase-root': {
                  '&.Mui-focused': {
                    '& .MuiOutlinedInput-notchedOutline': {
                      borderColor: mode === 'dark' ? 'rgba(255, 255, 255, 0.4)' : 'rgba(99, 102, 241, 0.5) !important',
                    },
                  },
                },
              }}
            />
            <TextField
              fullWidth
              label="Email"
              type="email"
              value={formData.email}
              onChange={handleChange('email')}
              margin="normal"
              required
              disabled={loading}
              error={formData.email !== '' && !isEmailValid}
              helperText="Must be @northeastern.edu email"
              InputLabelProps={{
                sx: {
                  color: textColorSecondary,
                  '&.Mui-focused': {
                    color: textColor,
                  },
                },
              }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Email sx={{ color: textColorTertiary }} />
                  </InputAdornment>
                ),
                endAdornment: formData.email !== '' && isEmailValid && (
                  <InputAdornment position="end">
                    <CheckCircle sx={{ color: '#4caf50' }} />
                  </InputAdornment>
                ),
                sx: {
                  color: textColor,
                  bgcolor: inputBg,
                  borderRadius: 2,
                  '&:hover': {
                    bgcolor: inputBgHover,
                  },
                  '&.Mui-focused': {
                    bgcolor: `${inputBgFocus} !important`,
                  },
                  '&::before': {
                    display: 'none',
                  },
                  '&::after': {
                    display: 'none',
                  },
                },
              }}
              FormHelperTextProps={{
                sx: { color: textColorTertiary },
              }}
              sx={{
                mb: 2,
                '& .MuiOutlinedInput-root': {
                  '& fieldset': {
                    borderColor: cardBorder,
                    borderWidth: '1px',
                  },
                  '&:hover fieldset': {
                    borderColor: mode === 'dark' ? 'rgba(255, 255, 255, 0.2)' : 'rgba(0, 0, 0, 0.2)',
                  },
                  '&.Mui-focused': {
                    '& fieldset': {
                      borderColor: formData.email !== '' && !isEmailValid
                        ? 'rgba(244, 67, 54, 0.6) !important'
                        : (mode === 'dark' ? 'rgba(255, 255, 255, 0.4)' : 'rgba(99, 102, 241, 0.5)') + ' !important',
                      borderWidth: '2px',
                    },
                  },
                  '&.Mui-error fieldset': {
                    borderColor: 'rgba(244, 67, 54, 0.4)',
                  },
                  '& .MuiOutlinedInput-notchedOutline': {
                    borderColor: cardBorder,
                  },
                },
                '& .MuiInputBase-root': {
                  '&.Mui-focused': {
                    '& .MuiOutlinedInput-notchedOutline': {
                      borderColor: formData.email !== '' && !isEmailValid
                        ? 'rgba(244, 67, 54, 0.6) !important'
                        : (mode === 'dark' ? 'rgba(255, 255, 255, 0.4)' : 'rgba(99, 102, 241, 0.5)') + ' !important',
                    },
                  },
                },
              }}
            />
            <FormControl component="fieldset" sx={{ mb: 2, width: '100%' }}>
              <FormLabel
                component="legend"
                sx={{
                  color: textColorSecondary,
                  mb: 1,
                  fontSize: '0.875rem',
                }}
              >
                Select Your Role
              </FormLabel>
              <RadioGroup
                row
                value={formData.role}
                onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                sx={{
                  '& .MuiFormControlLabel-root': {
                    flex: 1,
                    margin: 0,
                    border: `1px solid ${cardBorder}`,
                    borderRadius: 2,
                    px: 2,
                    py: 1,
                    mr: 1,
                    '&:last-child': {
                      mr: 0,
                    },
                    '&:hover': {
                      borderColor: mode === 'dark' ? 'rgba(255, 255, 255, 0.2)' : 'rgba(0, 0, 0, 0.2)',
                      bgcolor: mode === 'dark' ? 'rgba(255, 255, 255, 0.02)' : 'rgba(0, 0, 0, 0.02)',
                    },
                  },
                  '& .MuiRadio-root': {
                    color: textColorTertiary,
                    '&.Mui-checked': {
                      color: textColor,
                    },
                  },
                  '& .MuiFormControlLabel-label': {
                    color: mode === 'dark' ? 'rgba(255, 255, 255, 0.8)' : 'rgba(30, 41, 59, 0.8)',
                    fontSize: '0.875rem',
                    fontWeight: 500,
                  },
                }}
              >
                <FormControlLabel
                  value="STUDENT"
                  control={<Radio />}
                  label={
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <PersonOutline sx={{ fontSize: 18 }} />
                      Student
                    </Box>
                  }
                />
                <FormControlLabel
                  value="FACULTY"
                  control={<Radio />}
                  label={
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <School sx={{ fontSize: 18 }} />
                      Faculty
                    </Box>
                  }
                />
              </RadioGroup>
            </FormControl>
            <TextField
              fullWidth
              label="Password"
              type={showPassword ? 'text' : 'password'}
              value={formData.password}
              onChange={handleChange('password')}
              margin="normal"
              required
              disabled={loading}
              error={formData.password !== '' && !isPasswordStrong}
              helperText="Minimum 6 characters"
              InputLabelProps={{
                sx: {
                  color: textColorSecondary,
                  '&.Mui-focused': {
                    color: textColor,
                  },
                },
              }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Lock sx={{ color: textColorTertiary }} />
                  </InputAdornment>
                ),
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      onClick={() => setShowPassword(!showPassword)}
                      edge="end"
                      disabled={loading}
                      sx={{ color: textColorTertiary }}
                    >
                      {showPassword ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                  </InputAdornment>
                ),
                sx: {
                  color: textColor,
                  bgcolor: inputBg,
                  borderRadius: 2,
                  '&:hover': {
                    bgcolor: inputBgHover,
                  },
                  '&.Mui-focused': {
                    bgcolor: `${inputBgFocus} !important`,
                  },
                  '&::before': {
                    display: 'none',
                  },
                  '&::after': {
                    display: 'none',
                  },
                },
              }}
              FormHelperTextProps={{
                sx: { color: textColorTertiary },
              }}
              sx={{
                mb: 2,
                '& .MuiOutlinedInput-root': {
                  '& fieldset': {
                    borderColor: cardBorder,
                    borderWidth: '1px',
                  },
                  '&:hover fieldset': {
                    borderColor: mode === 'dark' ? 'rgba(255, 255, 255, 0.2)' : 'rgba(0, 0, 0, 0.2)',
                  },
                  '&.Mui-focused': {
                    '& fieldset': {
                      borderColor: formData.password !== '' && !isPasswordStrong
                        ? 'rgba(244, 67, 54, 0.6) !important'
                        : (mode === 'dark' ? 'rgba(255, 255, 255, 0.4)' : 'rgba(99, 102, 241, 0.5)') + ' !important',
                      borderWidth: '2px',
                    },
                  },
                  '&.Mui-error fieldset': {
                    borderColor: 'rgba(244, 67, 54, 0.4)',
                  },
                  '& .MuiOutlinedInput-notchedOutline': {
                    borderColor: cardBorder,
                  },
                },
                '& .MuiInputBase-root': {
                  '&.Mui-focused': {
                    '& .MuiOutlinedInput-notchedOutline': {
                      borderColor: formData.password !== '' && !isPasswordStrong
                        ? 'rgba(244, 67, 54, 0.6) !important'
                        : (mode === 'dark' ? 'rgba(255, 255, 255, 0.4)' : 'rgba(99, 102, 241, 0.5)') + ' !important',
                    },
                  },
                },
              }}
            />
            <TextField
              fullWidth
              label="Confirm Password"
              type={showConfirmPassword ? 'text' : 'password'}
              value={formData.confirmPassword}
              onChange={handleChange('confirmPassword')}
              margin="normal"
              required
              disabled={loading}
              error={formData.confirmPassword !== '' && !isPasswordMatch}
              InputLabelProps={{
                sx: {
                  color: textColorSecondary,
                  '&.Mui-focused': {
                    color: textColor,
                  },
                },
              }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Lock sx={{ color: textColorTertiary }} />
                  </InputAdornment>
                ),
                endAdornment: (
                  <>
                    {formData.confirmPassword !== '' && isPasswordMatch && (
                      <InputAdornment position="end">
                        <CheckCircle sx={{ color: '#4caf50' }} />
                      </InputAdornment>
                    )}
                    <InputAdornment position="end">
                      <IconButton
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        edge="end"
                        disabled={loading}
                        sx={{ color: textColorTertiary }}
                      >
                        {showConfirmPassword ? <VisibilityOff /> : <Visibility />}
                      </IconButton>
                    </InputAdornment>
                  </>
                ),
                sx: {
                  color: textColor,
                  bgcolor: inputBg,
                  borderRadius: 2,
                  '&:hover': {
                    bgcolor: inputBgHover,
                  },
                  '&.Mui-focused': {
                    bgcolor: `${inputBgFocus} !important`,
                  },
                  '&::before': {
                    display: 'none',
                  },
                  '&::after': {
                    display: 'none',
                  },
                },
              }}
              sx={{
                mb: 3,
                '& .MuiOutlinedInput-root': {
                  '& fieldset': {
                    borderColor: cardBorder,
                    borderWidth: '1px',
                  },
                  '&:hover fieldset': {
                    borderColor: mode === 'dark' ? 'rgba(255, 255, 255, 0.2)' : 'rgba(0, 0, 0, 0.2)',
                  },
                  '&.Mui-focused': {
                    '& fieldset': {
                      borderColor: formData.confirmPassword !== '' && !isPasswordMatch
                        ? 'rgba(244, 67, 54, 0.6) !important'
                        : (mode === 'dark' ? 'rgba(255, 255, 255, 0.4)' : 'rgba(99, 102, 241, 0.5)') + ' !important',
                      borderWidth: '2px',
                    },
                  },
                  '&.Mui-error fieldset': {
                    borderColor: 'rgba(244, 67, 54, 0.4)',
                  },
                  '& .MuiOutlinedInput-notchedOutline': {
                    borderColor: cardBorder,
                  },
                },
                '& .MuiInputBase-root': {
                  '&.Mui-focused': {
                    '& .MuiOutlinedInput-notchedOutline': {
                      borderColor: formData.confirmPassword !== '' && !isPasswordMatch
                        ? 'rgba(244, 67, 54, 0.6) !important'
                        : (mode === 'dark' ? 'rgba(255, 255, 255, 0.4)' : 'rgba(99, 102, 241, 0.5)') + ' !important',
                    },
                  },
                },
              }}
            />
            <Button
              type="submit"
              fullWidth
              variant="contained"
              size="large"
              disabled={loading}
              sx={{
                py: 1.75,
                fontSize: '1rem',
                fontWeight: 600,
                borderRadius: 3,
                bgcolor: buttonBg,
                color: buttonColor,
                textTransform: 'none',
                boxShadow: mode === 'dark'
                  ? '0 8px 24px rgba(255, 255, 255, 0.2), inset 0 1px 0 rgba(255, 255, 255, 0.3)'
                  : '0 8px 24px rgba(99, 102, 241, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.2)',
                '&:hover': {
                  bgcolor: buttonHover,
                  boxShadow: mode === 'dark'
                    ? '0 12px 32px rgba(255, 255, 255, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.4)'
                    : '0 12px 32px rgba(99, 102, 241, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.3)',
                  transform: 'translateY(-2px)',
                },
                '&:disabled': {
                  bgcolor: mode === 'dark' ? 'rgba(255, 255, 255, 0.2)' : 'rgba(0, 0, 0, 0.1)',
                  color: mode === 'dark' ? 'rgba(255, 255, 255, 0.5)' : 'rgba(30, 41, 59, 0.5)',
                },
                transition: 'all 0.3s ease',
              }}
            >
              {loading ? <CircularProgress size={24} sx={{ color: buttonColor }} /> : 'Create Account'}
            </Button>

            <Box sx={{ mt: 3, textAlign: 'center' }}>
              <Typography variant="body2" sx={{ color: mode === 'dark' ? 'rgba(255, 255, 255, 0.6)' : 'rgba(30, 41, 59, 0.6)' }}>
                Already have an account?{' '}
                <Link
                  component="button"
                  variant="body2"
                  onClick={() => navigate('/login')}
                  sx={{
                    fontWeight: 600,
                    color: textColor,
                    textDecoration: 'none',
                    borderBottom: `1px solid ${mode === 'dark' ? 'rgba(255, 255, 255, 0.3)' : 'rgba(99, 102, 241, 0.3)'}`,
                    '&:hover': {
                      borderBottom: `1px solid ${mode === 'dark' ? 'rgba(255, 255, 255, 0.6)' : 'rgba(99, 102, 241, 0.6)'}`,
                    },
                    transition: 'all 0.2s ease',
                  }}
                >
                  Sign In
                </Link>
              </Typography>
            </Box>
          </Box>
        </Paper>
      </Fade>
    </Box>
  )
}

export default Register

