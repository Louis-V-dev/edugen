import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { Header } from './components/layout/Header';
import { Footer } from './components/layout/Footer';
import { AdminLayout } from './components/layout/AdminLayout';
import { AdminRoutes, ClientRoutes } from './routes';

import { LoginPage } from './pages/admin/login/Login';
import AdminForgotPassword from './pages/admin/account/ForgotPassword';
import AdminVerifyOtp from './pages/admin/account/VerifyOtp';
import AdminResetPassword from './pages/admin/account/ResetPassword';
import { AuthProvider } from './context/AuthContext.tsx';

import { ThemeProvider, createTheme } from '@mui/material/styles';
import { blue, amber, grey } from '@mui/material/colors';
import { Toast } from './components/common/Toast';

const adminTheme = createTheme({
  palette: {
    primary: {
      main: blue[800],
    },
    secondary: {
      main: amber[500],
    },
    background: {
      default: grey[100],
      paper: grey[50],
    },
  },
  typography: {
    fontFamily: 'Roboto, Arial, sans-serif',
    h4: {
      fontWeight: 600,
      color: blue[800],
    },
    h6: {
      fontWeight: 500,
    },
  },
});

const ClientLayout = () => {
  const location = useLocation();
  // Ẩn header/footer cho login, register và exam taking page
  const hideHeaderFooter = 
    location.pathname === '/login' || 
    location.pathname === '/register' ||
    location.pathname.startsWith('/exam/');

  return (
    <div className="min-h-screen flex flex-col">
      {!hideHeaderFooter && <Header />}
      <main className="flex-1">
        <Routes>
          {ClientRoutes.map(({ path, element }) => (
            <Route key={path} path={path} element={element} />
          ))}
        </Routes>
      </main>
      {!hideHeaderFooter && <Footer />}
    </div>
  );
};

function App() {

  return (
    <>
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            <Route path="/*" element={<ClientLayout />} />

            <Route path="/admin/login" element={<LoginPage />} />
            <Route path="/admin/forgot-password" element={<AdminForgotPassword />} />
            <Route path="/admin/verify-otp" element={<AdminVerifyOtp />} />
            <Route path="/admin/reset-password" element={<AdminResetPassword />} />

            <Route
              path="/admin"
              element={
                <ThemeProvider theme={adminTheme}>
                  <AdminLayout />
                </ThemeProvider>
              }
            >
              {AdminRoutes.map((route) =>
                route.index ? (
                  <Route key="admin-index" index element={route.element} />
                ) : (
                  <Route key={route.path} path={route.path} element={route.element} />
                )
              )}
            </Route>
          </Routes>
        </AuthProvider>
        <Toast />
      </BrowserRouter>
    </>
  )
}

export default App
