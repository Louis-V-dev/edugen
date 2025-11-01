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
  Login as LoginIcon,
} from '@mui/icons-material';
import { useNavigate, useLocation } from 'react-router-dom';
import { apiClient } from '../../../services/api';

interface LoginRequest {
  username: string;
  password: string;
}

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [formData, setFormData] = useState<LoginRequest>({
    username: '',
    password: '',
  });
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleInputChange = (field: keyof LoginRequest, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleFillAdmin = () => {
    setFormData({
      username: 'admin',
      password: 'password123'
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.username.trim()) {
      setError('Vui lòng nhập tên đăng nhập');
      return;
    }
    
    if (!formData.password.trim()) {
      setError('Vui lòng nhập mật khẩu');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      
      console.log('Attempting admin login with:', { username: formData.username });
      
      // Call real API
      const response = await apiClient.login(formData.username, formData.password);
      
      if (response.success && response.data?.token) {
        console.log('Admin login successful', { role: response.data.role });
        
        // Store token (using access_token key to match what AdminLayout expects)
        localStorage.setItem('access_token', response.data.token);
        
        // Store role if available
        if (response.data.role) {
          localStorage.setItem('user_role', response.data.role);
          console.log('User role stored:', response.data.role);
        }
        
        console.log('Admin token stored:', response.data.token);
        
        // Get the redirect path from location state (if redirected from protected route)
        const from = (location.state as any)?.from || '/admin';
        
        // Redirect to admin dashboard or the original requested page
        navigate(from, { replace: true });
      } else {
        throw new Error(response.message || 'Đăng nhập thất bại');
      }
      
    } catch (err: any) {
      console.error('Error logging in:', err);
      
      // Extract error message from response
      let errorMessage = 'Có lỗi xảy ra khi đăng nhập';
      
      if (err.response?.status === 401 || err.response?.status === 403) {
        errorMessage = 'Tên đăng nhập hoặc mật khẩu không đúng';
      } else if (err.message) {
        errorMessage = err.message;
      } else if (err.response?.data?.message) {
        errorMessage = err.response.data.message;
      }
      
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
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
              EduGen Admin
            </Typography>
          </Box>

          <Card 
            sx={{ 
              width: '100%', 
              maxWidth: 350,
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
                  <LoginIcon sx={{ fontSize: 18, color: 'white' }} />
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
                  Đăng nhập Admin
                </Typography>
                <Typography variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.8)', fontSize: '0.75rem' }}>
                  Đăng nhập vào hệ thống quản trị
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
                {/* Username */}
                <TextField
                  fullWidth
                  value={formData.username}
                  onChange={(e) => handleInputChange('username', e.target.value)}
                  required
                  placeholder="Tên đăng nhập admin"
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
                  placeholder="Mật khẩu admin"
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

                {/* Quick Fill Button */}
                <Button
                  fullWidth
                  variant="outlined"
                  size="small"
                  onClick={handleFillAdmin}
                  disabled={loading}
                  sx={{ 
                    mb: 1,
                    py: 0.4,
                    fontSize: '0.7rem',
                    fontWeight: 'bold',
                    borderRadius: 2,
                    textTransform: 'none',
                    borderColor: 'rgba(255, 255, 255, 0.3)',
                    color: 'rgba(255, 255, 255, 0.8)',
                    '&:hover': {
                      borderColor: 'rgba(255, 255, 255, 0.6)',
                      backgroundColor: 'rgba(255, 255, 255, 0.05)'
                    },
                    '&:disabled': {
                      borderColor: 'rgba(255, 255, 255, 0.2)',
                      color: 'rgba(255, 255, 255, 0.4)'
                    }
                  }}
                >
                  Fill Admin Account
                </Button>

                {/* Submit Button */}
                <Button
                  type="submit"
                  fullWidth
                  variant="contained"
                  size="large"
                  disabled={loading}
                  startIcon={loading ? <CircularProgress size={20} /> : <LoginIcon />}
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
                  {loading ? 'Đang đăng nhập...' : 'Đăng nhập Admin'}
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
            © 2025 EduGen Admin. All rights reserved | Design by SBA Education
          </Typography>
        </Box>
      </Container>
    </Box>
  );
};
