import React from 'react';
import { useForm, Controller } from 'react-hook-form';
import {
  Box,
  Card,
  CardContent,
  Typography,
  TextField,
  Button,
  CircularProgress,
  Container,
} from '@mui/material';
import {
  Login as LoginIcon,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../hooks/useAuth';
import type { LoginRequest } from '../../../types/admin/auth';

const ClientLogin: React.FC = () => {
  const navigate = useNavigate();
  const { login, isLoading } = useAuth({ type: 'client' });
  
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginRequest>({
    defaultValues: {
      username: '',
      password: '',
    },
  });

  const onSubmit = async (data: LoginRequest) => {
    try {
      await login(data);
    } catch (err: any) {
      console.error('Error logging in:', err);
      // Error handling is done by useAuth hook via notify
    }
  };

  const handleRegister = () => {
    navigate('/register');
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
                  Đăng nhập
                </Typography>
                <Typography variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.8)', fontSize: '0.75rem' }}>
                  Đăng nhập vào tài khoản của bạn
                </Typography>
              </Box>

              {/* Form */}
              <Box component="form" onSubmit={handleSubmit(onSubmit)} sx={{ display: 'flex', flexDirection: 'column', gap: 0.8 }}>
                {/* Username */}
                <Controller
                  name="username"
                  control={control}
                  rules={{ required: 'Vui lòng nhập tên đăng nhập' }}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      fullWidth
                      required
                      placeholder="Tên đăng nhập"
                      disabled={isLoading}
                      error={!!errors.username}
                      helperText={errors.username?.message}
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
                        '& .MuiFormHelperText-root': {
                          color: 'rgba(255, 255, 255, 0.8)'
                        }
                      }}
                    />
                  )}
                />

                {/* Password */}
                <Controller
                  name="password"
                  control={control}
                  rules={{ required: 'Vui lòng nhập mật khẩu' }}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      fullWidth
                      type="password"
                      required
                      placeholder="Mật khẩu"
                      disabled={isLoading}
                      error={!!errors.password}
                      helperText={errors.password?.message}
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
                        '& .MuiFormHelperText-root': {
                          color: 'rgba(255, 255, 255, 0.8)'
                        }
                      }}
                    />
                  )}
                />

                {/* Submit Button */}
                <Button
                  type="submit"
                  fullWidth
                  variant="contained"
                  size="large"
                  disabled={isLoading}
                  startIcon={isLoading ? <CircularProgress size={20} /> : <LoginIcon />}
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
                  {isLoading ? 'Đang đăng nhập...' : 'Đăng nhập'}
                </Button>

                {/* Register Button */}
                <Button
                  fullWidth
                  variant="outlined"
                  onClick={handleRegister}
                  disabled={isLoading}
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
                  Tạo tài khoản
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

export default ClientLogin;
