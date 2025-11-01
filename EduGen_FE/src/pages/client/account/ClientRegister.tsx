import React, { useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  TextField,
  Button,
  Alert,
  CircularProgress,
  Container,
} from '@mui/material';
import {
  PersonAdd as RegisterIcon,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';

// Mock data for testing
const mockUsers = [
  { username: 'admin', password: 'admin123', role: 'admin' },
  { username: 'teacher', password: 'teacher123', role: 'teacher' },
  { username: 'student', password: 'student123', role: 'student' },
  { username: 'user1', password: '123456', role: 'student' },
  { username: 'user2', password: '123456', role: 'teacher' },
  { username: 'test', password: 'test123', role: 'student' },
];

interface RegisterRequest {
  username: string;
  email: string;
  password: string;
  confirmPassword: string;
  fullName: string;
}

interface RegisterResponse {
  data: {
    token: string;
    user: {
      username: string;
      email: string;
      fullName: string;
      role: string;
    };
  };
}

const ClientRegister: React.FC = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState<RegisterRequest>({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    fullName: '',
  });
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleInputChange = (field: keyof RegisterRequest, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validation
    if (!formData.username.trim()) {
      setError('Vui lòng nhập tên đăng nhập');
      return;
    }
    
    if (!formData.email.trim()) {
      setError('Vui lòng nhập email');
      return;
    }
    
    if (!formData.fullName.trim()) {
      setError('Vui lòng nhập họ tên');
      return;
    }
    
    if (!formData.password.trim()) {
      setError('Vui lòng nhập mật khẩu');
      return;
    }
    
    if (formData.password !== formData.confirmPassword) {
      setError('Mật khẩu xác nhận không khớp');
      return;
    }
    
    if (formData.password.length < 6) {
      setError('Mật khẩu phải có ít nhất 6 ký tự');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      
      console.log('Attempting register with:', formData);
      
      // Mock register logic - check if username already exists
      const existingUser = mockUsers.find(u => u.username === formData.username);
      if (existingUser) {
        throw new Error('Tên đăng nhập đã tồn tại');
      }
      
      // Mock successful registration
      const mockResponse: RegisterResponse = {
        data: {
          token: `mock-token-${formData.username}-${Date.now()}`,
          user: {
            username: formData.username,
            email: formData.email,
            fullName: formData.fullName,
            role: 'student', // Default role for new users
          }
        }
      };
      
      console.log('Register response:', mockResponse);
      
      // Store token and user info
      localStorage.setItem('token', mockResponse.data.token);
      localStorage.setItem('user', JSON.stringify(mockResponse.data.user));
      console.log('Token stored:', mockResponse.data.token);
      
      // Redirect to home
      navigate('/');
      
    } catch (err) {
      console.error('Error registering:', err);
      setError(err instanceof Error ? err.message : 'Có lỗi xảy ra khi đăng ký');
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = () => {
    navigate('/login');
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        width: '100vw',
        background: `
          linear-gradient(rgba(0, 0, 0, 0.4), rgba(0, 0, 0, 0.4)),
          url('/src/assets/background_login.jpg')
        `,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        margin: 0,
        padding: 0,
        position: 'fixed',
        top: 0,
        left: 0
      }}
    >
      <Container component="main" maxWidth="sm">
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center'
          }}
        >
          {/* Logo/Brand Section */}
          <Box sx={{ textAlign: 'center', mb: 2 }}>
            <Typography 
              variant="h4" 
              component="h1"
              sx={{ 
                color: 'white',
                fontWeight: 'bold',
                mb: 1,
                textShadow: '0 2px 4px rgba(0,0,0,0.5)'
              }}
            >
              EduGen System
            </Typography>
          </Box>

          <Card 
            sx={{ 
              width: '100%', 
              maxWidth: 400,
              backgroundColor: 'rgba(0, 0, 0, 0.3)',
              backdropFilter: 'blur(10px)',
              borderRadius: 2,
              boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3)',
              border: '1px solid rgba(255, 255, 255, 0.1)'
            }}
          >
            <CardContent sx={{ p: 1.5 }}>
              {/* Header */}
              <Box sx={{ textAlign: 'center', mb: 0.5 }}>
                <Box
                  sx={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    width: 35,
                    height: 35,
                    borderRadius: '50%',
                    background: 'linear-gradient(135deg, #e91e63, #ff6b35)',
                    mb: 0.3,
                  }}
                >
                  <RegisterIcon sx={{ fontSize: 18, color: 'white' }} />
                </Box>
                <Typography 
                  variant="subtitle1" 
                  component="h2" 
                  gutterBottom 
                  sx={{ 
                    fontWeight: 'bold', 
                    color: 'white',
                    textShadow: '0 2px 4px rgba(0,0,0,0.5)',
                    fontSize: '1.1rem'
                  }}
                >
                  Đăng ký tài khoản
                </Typography>
                <Typography variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.8)', fontSize: '0.75rem' }}>
                  Tạo tài khoản mới để sử dụng hệ thống
                </Typography>
              </Box>

              {/* Error Alert */}
              {error && (
                <Alert 
                  severity="error" 
                  sx={{ 
                    mb: 2,
                    borderRadius: 2,
                    backgroundColor: 'rgba(244, 67, 54, 0.2)',
                    border: '1px solid rgba(244, 67, 54, 0.3)',
                    color: 'white',
                    '& .MuiAlert-icon': {
                      color: '#ffcdd2'
                    }
                  }} 
                  onClose={() => setError(null)}
                >
                  {error}
                </Alert>
              )}

              {/* Form */}
              <Box component="form" onSubmit={handleSubmit} sx={{ display: 'flex', flexDirection: 'column', gap: 0.8 }}>
                {/* Full Name */}
                <TextField
                  fullWidth
                  value={formData.fullName}
                  onChange={(e) => handleInputChange('fullName', e.target.value)}
                  required
                  placeholder="Họ và tên"
                  disabled={loading}
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      borderRadius: 2,
                      backgroundColor: 'rgba(255, 255, 255, 0.1)',
                      border: 'none',
                      borderBottom: '1px solid rgba(255, 255, 255, 0.3)',
                      '&:hover': {
                        backgroundColor: 'rgba(255, 255, 255, 0.15)',
                        borderBottom: '1px solid rgba(255, 255, 255, 0.5)'
                      },
                      '&.Mui-focused': {
                        backgroundColor: 'rgba(255, 255, 255, 0.2)',
                        borderBottom: (theme) => `2px solid ${theme.palette.primary.main}`
                      },
                      '& fieldset': {
                        border: 'none'
                      }
                    },
                    '& .MuiInputBase-input': {
                      color: 'white',
                      '&::placeholder': {
                        color: 'rgba(255, 255, 255, 0.7)',
                        opacity: 1
                      }
                    },
                  }}
                />

                {/* Email */}
                <TextField
                  fullWidth
                  type="email"
                  value={formData.email}
                  onChange={(e) => handleInputChange('email', e.target.value)}
                  required
                  placeholder="Email"
                  disabled={loading}
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      borderRadius: 2,
                      backgroundColor: 'rgba(255, 255, 255, 0.1)',
                      border: 'none',
                      borderBottom: '1px solid rgba(255, 255, 255, 0.3)',
                      '&:hover': {
                        backgroundColor: 'rgba(255, 255, 255, 0.15)',
                        borderBottom: '1px solid rgba(255, 255, 255, 0.5)'
                      },
                      '&.Mui-focused': {
                        backgroundColor: 'rgba(255, 255, 255, 0.2)',
                        borderBottom: (theme) => `2px solid ${theme.palette.primary.main}`
                      },
                      '& fieldset': {
                        border: 'none'
                      }
                    },
                    '& .MuiInputBase-input': {
                      color: 'white',
                      '&::placeholder': {
                        color: 'rgba(255, 255, 255, 0.7)',
                        opacity: 1
                      }
                    },
                  }}
                />

                {/* Username */}
                <TextField
                  fullWidth
                  value={formData.username}
                  onChange={(e) => handleInputChange('username', e.target.value)}
                  required
                  placeholder="Tên đăng nhập"
                  disabled={loading}
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      borderRadius: 2,
                      backgroundColor: 'rgba(255, 255, 255, 0.1)',
                      border: 'none',
                      borderBottom: '1px solid rgba(255, 255, 255, 0.3)',
                      '&:hover': {
                        backgroundColor: 'rgba(255, 255, 255, 0.15)',
                        borderBottom: '1px solid rgba(255, 255, 255, 0.5)'
                      },
                      '&.Mui-focused': {
                        backgroundColor: 'rgba(255, 255, 255, 0.2)',
                        borderBottom: (theme) => `2px solid ${theme.palette.primary.main}`
                      },
                      '& fieldset': {
                        border: 'none'
                      }
                    },
                    '& .MuiInputBase-input': {
                      color: 'white',
                      '&::placeholder': {
                        color: 'rgba(255, 255, 255, 0.7)',
                        opacity: 1
                      }
                    },
                  }}
                />

                {/* Password */}
                <TextField
                  fullWidth
                  type="password"
                  value={formData.password}
                  onChange={(e) => handleInputChange('password', e.target.value)}
                  required
                  placeholder="Mật khẩu"
                  disabled={loading}
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      borderRadius: 2,
                      backgroundColor: 'rgba(255, 255, 255, 0.1)',
                      border: 'none',
                      borderBottom: '1px solid rgba(255, 255, 255, 0.3)',
                      '&:hover': {
                        backgroundColor: 'rgba(255, 255, 255, 0.15)',
                        borderBottom: '1px solid rgba(255, 255, 255, 0.5)'
                      },
                      '&.Mui-focused': {
                        backgroundColor: 'rgba(255, 255, 255, 0.2)',
                        borderBottom: (theme) => `2px solid ${theme.palette.primary.main}`
                      },
                      '& fieldset': {
                        border: 'none'
                      }
                    },
                    '& .MuiInputBase-input': {
                      color: 'white',
                      '&::placeholder': {
                        color: 'rgba(255, 255, 255, 0.7)',
                        opacity: 1
                      }
                    },
                  }}
                />

                {/* Confirm Password */}
                <TextField
                  fullWidth
                  type="password"
                  value={formData.confirmPassword}
                  onChange={(e) => handleInputChange('confirmPassword', e.target.value)}
                  required
                  placeholder="Xác nhận mật khẩu"
                  disabled={loading}
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      borderRadius: 2,
                      backgroundColor: 'rgba(255, 255, 255, 0.1)',
                      border: 'none',
                      borderBottom: '1px solid rgba(255, 255, 255, 0.3)',
                      '&:hover': {
                        backgroundColor: 'rgba(255, 255, 255, 0.15)',
                        borderBottom: '1px solid rgba(255, 255, 255, 0.5)'
                      },
                      '&.Mui-focused': {
                        backgroundColor: 'rgba(255, 255, 255, 0.2)',
                        borderBottom: (theme) => `2px solid ${theme.palette.primary.main}`
                      },
                      '& fieldset': {
                        border: 'none'
                      }
                    },
                    '& .MuiInputBase-input': {
                      color: 'white',
                      '&::placeholder': {
                        color: 'rgba(255, 255, 255, 0.7)',
                        opacity: 1
                      }
                    },
                  }}
                />

                {/* Submit Button */}
                <Button
                  type="submit"
                  fullWidth
                  variant="contained"
                  size="large"
                  disabled={loading}
                  startIcon={loading ? <CircularProgress size={20} /> : <RegisterIcon />}
                  sx={{
                    py: 0.6,
                    fontSize: '0.85rem',
                    fontWeight: 'bold',
                    borderRadius: 2,
                    textTransform: 'none',
                    backgroundColor: (theme) => theme.palette.primary.main,
                    boxShadow: (theme) => `0 4px 15px ${theme.palette.primary.main}4D`,
                    '&:hover': {
                      backgroundColor: (theme) => theme.palette.primary.dark || theme.palette.primary.main,
                      boxShadow: (theme) => `0 6px 20px ${theme.palette.primary.main}66`
                    },
                    '&:disabled': {
                      backgroundColor: '#ccc',
                      boxShadow: 'none'
                    }
                  }}
                >
                  {loading ? 'Đang đăng ký...' : 'Đăng ký'}
                </Button>

                {/* Login Button */}
                <Button
                  fullWidth
                  variant="outlined"
                  onClick={handleLogin}
                  disabled={loading}
                  sx={{ 
                    py: 0.6,
                    fontSize: '0.85rem',
                    fontWeight: 'bold',
                    borderRadius: 2,
                    textTransform: 'none',
                    borderColor: 'rgba(255, 255, 255, 0.5)',
                    color: 'white',
                    '&:hover': {
                      borderColor: 'white',
                      backgroundColor: 'rgba(255, 255, 255, 0.1)'
                    },
                    '&:disabled': {
                      borderColor: 'rgba(255, 255, 255, 0.3)',
                      color: 'rgba(255, 255, 255, 0.5)'
                    }
                  }}
                >
                  Đã có tài khoản? Đăng nhập
                </Button>
              </Box>
            </CardContent>
          </Card>

          {/* Footer */}
          <Typography 
            variant="body2" 
            align="center" 
            sx={{ 
              mt: 1, 
              color: 'rgba(255, 255, 255, 0.7)',
              fontSize: '0.7rem',
              textShadow: '0 1px 2px rgba(0,0,0,0.5)'
            }}
          >
            © 2025 EduGen System. All rights reserved | Design by SBA Education
          </Typography>
        </Box>
      </Container>
    </Box>
  );
};

export default ClientRegister;
