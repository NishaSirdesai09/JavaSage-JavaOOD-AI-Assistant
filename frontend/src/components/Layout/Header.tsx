import { AppBar, Toolbar, Typography, Button, Box, IconButton, Tooltip } from '@mui/material'
import { LogoutOutlined, LoginOutlined, PersonAddOutlined, School, LightMode, DarkMode } from '@mui/icons-material'
import { useNavigate, Link } from 'react-router-dom'
import { useSelector, useDispatch } from 'react-redux'
import { RootState } from '../../store/store'
import { clearAuth } from '../../store/slices/authSlice'
import { useTheme } from '../../contexts/ThemeContext'

const Header = () => {
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const { isAuthenticated, user } = useSelector((state: RootState) => state.auth)
  const { mode, toggleTheme } = useTheme()

  const handleLogout = () => {
    dispatch(clearAuth())
    navigate('/login')
  }

  return (
    <AppBar
      position="static"
      elevation={0}
      sx={{
        background: mode === 'dark' 
          ? 'linear-gradient(180deg, rgba(0, 0, 0, 0.9) 0%, rgba(15, 15, 25, 0.85) 100%)'
          : 'linear-gradient(180deg, rgba(255, 255, 255, 0.95) 0%, rgba(248, 250, 252, 0.9) 100%)',
        backdropFilter: 'blur(20px)',
        borderBottom: mode === 'dark' 
          ? '1px solid rgba(99, 102, 241, 0.2)'
          : '1px solid rgba(99, 102, 241, 0.15)',
        boxShadow: mode === 'dark'
          ? '0 4px 32px rgba(99, 102, 241, 0.2), inset 0 1px 0 rgba(255, 255, 255, 0.1)'
          : '0 2px 8px rgba(0, 0, 0, 0.05), inset 0 1px 0 rgba(255, 255, 255, 0.8)',
        transition: 'all 0.3s ease',
      }}
      >
      <Toolbar sx={{ py: 1, minHeight: '64px !important' }}>
        <Box
          onClick={() => {
            if (isAuthenticated && user?.role === 'FACULTY') {
              navigate('/faculty')
            } else if (isAuthenticated) {
              navigate('/chat')
            } else {
              navigate('/login')
            }
          }}
          sx={{
            cursor: 'pointer',
            flexGrow: 1,
            display: 'flex',
            flexDirection: 'column',
            gap: 0.5,
          }}
        >
          <Typography
            variant="h5"
            component="div"
            sx={{
              textDecoration: 'none',
              fontWeight: 700,
              display: 'flex',
              alignItems: 'center',
              gap: 1,
              letterSpacing: '-0.02em',
              background: mode === 'dark'
                ? 'linear-gradient(135deg, #ffffff 0%, rgba(99, 102, 241, 0.9) 50%, rgba(168, 85, 247, 0.8) 100%)'
                : 'linear-gradient(135deg, #6366f1 0%, #a855f7 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              '&:hover': {
                opacity: 0.9,
              },
              transition: 'all 0.3s ease',
            }}
          >
            Java OOD AI Assistant
          </Typography>
          {isAuthenticated && user?.username && (
            <Typography
              variant="caption"
              sx={{
                color: mode === 'dark' ? 'rgba(255, 255, 255, 0.6)' : 'rgba(30, 41, 59, 0.7)',
                fontSize: '0.75rem',
                fontWeight: 500,
                letterSpacing: '0.01em',
              }}
            >
              Welcome, {user.username}
            </Typography>
          )}
        </Box>
        <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
          {/* Theme Toggle Button */}
          <Tooltip title={mode === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}>
            <IconButton
              onClick={toggleTheme}
              sx={{
                color: mode === 'dark' ? '#ffffff' : '#1e293b',
                bgcolor: mode === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.05)',
                border: mode === 'dark' ? '1px solid rgba(255, 255, 255, 0.2)' : '1px solid rgba(0, 0, 0, 0.1)',
                '&:hover': {
                  bgcolor: mode === 'dark' ? 'rgba(255, 255, 255, 0.15)' : 'rgba(0, 0, 0, 0.1)',
                  borderColor: mode === 'dark' ? 'rgba(255, 255, 255, 0.3)' : 'rgba(0, 0, 0, 0.2)',
                  transform: 'rotate(180deg)',
                },
                transition: 'all 0.3s ease',
              }}
            >
              {mode === 'dark' ? <LightMode /> : <DarkMode />}
            </IconButton>
          </Tooltip>

          {isAuthenticated ? (
            <>
              {user?.role === 'FACULTY' && (
                <Button
                  variant="outlined"
                  onClick={() => navigate('/faculty')}
                  startIcon={<School />}
                  sx={{
                    textTransform: 'none',
                    fontWeight: 600,
                    color: mode === 'dark' ? '#ffffff' : '#1e293b',
                    borderColor: mode === 'dark' ? 'rgba(255, 255, 255, 0.2)' : 'rgba(0, 0, 0, 0.15)',
                    '&:hover': {
                      borderColor: mode === 'dark' ? 'rgba(255, 255, 255, 0.4)' : 'rgba(0, 0, 0, 0.3)',
                      bgcolor: mode === 'dark' ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.05)',
                    },
                    transition: 'all 0.2s ease',
                  }}
                >
                  Faculty
                </Button>
              )}
              <Button
                variant="outlined"
                onClick={handleLogout}
                startIcon={<LogoutOutlined />}
                sx={{
                  textTransform: 'none',
                  fontWeight: 600,
                  color: mode === 'dark' ? '#ffffff' : '#1e293b',
                  borderColor: mode === 'dark' ? 'rgba(255, 255, 255, 0.2)' : 'rgba(0, 0, 0, 0.15)',
                  '&:hover': {
                    borderColor: mode === 'dark' ? 'rgba(255, 255, 255, 0.4)' : 'rgba(0, 0, 0, 0.3)',
                    bgcolor: mode === 'dark' ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.05)',
                  },
                  transition: 'all 0.2s ease',
                }}
              >
                Logout
              </Button>
            </>
          ) : (
            <>
              <Button
                variant="outlined"
                component={Link}
                to="/login"
                startIcon={<LoginOutlined />}
                sx={{
                  textTransform: 'none',
                  fontWeight: 600,
                  color: mode === 'dark' ? '#ffffff' : '#1e293b',
                  borderColor: mode === 'dark' ? 'rgba(255, 255, 255, 0.2)' : 'rgba(0, 0, 0, 0.15)',
                  '&:hover': {
                    borderColor: mode === 'dark' ? 'rgba(255, 255, 255, 0.4)' : 'rgba(0, 0, 0, 0.3)',
                    bgcolor: mode === 'dark' ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.05)',
                  },
                  transition: 'all 0.2s ease',
                }}
              >
                LOGIN
              </Button>
              <Button
                variant="contained"
                component={Link}
                to="/register"
                startIcon={<PersonAddOutlined />}
                sx={{
                  textTransform: 'none',
                  fontWeight: 600,
                  bgcolor: mode === 'dark' ? '#ffffff' : '#6366f1',
                  color: mode === 'dark' ? '#000000' : '#ffffff',
                  boxShadow: mode === 'dark'
                    ? '0 4px 16px rgba(99, 102, 241, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.3)'
                    : '0 4px 16px rgba(99, 102, 241, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.2)',
                  '&:hover': {
                    bgcolor: mode === 'dark' ? '#f5f5f5' : '#4f46e5',
                    boxShadow: mode === 'dark'
                      ? '0 6px 24px rgba(99, 102, 241, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.4)'
                      : '0 6px 24px rgba(99, 102, 241, 0.5), inset 0 1px 0 rgba(255, 255, 255, 0.3)',
                    transform: 'translateY(-1px)',
                  },
                  transition: 'all 0.2s ease',
                }}
              >
                REGISTER
              </Button>
            </>
          )}
        </Box>
      </Toolbar>
    </AppBar>
  )
}

export default Header

