import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { Header } from './components/layout/Header';
import { Footer } from './components/layout/Footer';
import { AdminLayout } from './components/layout/AdminLayout';
import { AdminRoutes, ClientRoutes } from './routes';

import { LoginPage } from './pages/admin/login/Login';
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

function App() {

  return (
    <>
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            <Route path="/*" element={
              <div className="min-h-screen flex flex-col">
                <Header />
                <main className="flex-1">
                  <Routes>
                    {ClientRoutes.map(({ path, element }) => (
                      <Route key={path} path={path} element={element} />
                    ))}
                  </Routes>
                </main>
                <Footer />
              </div>
            } />

            <Route path="/admin/login" element={<LoginPage />} />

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
