import './App.css'
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { LayoutClient } from './layouts/LayoutClient';
import { LayoutAdmin } from './layouts/LayoutAdmin';
import { AdminRoutes, ClientRoutes } from './routers';

import { LoginPage } from './pages/admin/login/Login';
import ClientLogin from './pages/client/account/ClientLogin';
import ClientRegister from './pages/client/account/ClientRegister';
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
            <Route path="/client/login" element={<ClientLogin />} />

            <Route path="/client/register" element={<ClientRegister />} />

            <Route element={<LayoutClient />}>
              {ClientRoutes.map(({ path, element }) => (
                <Route key={path} path={path} element={element} />
              ))}
            </Route>

            <Route path="admin/login" element={<LoginPage />} />

            <Route
              path="admin"
              element={
                <ThemeProvider theme={adminTheme}>
                  <LayoutAdmin />
                </ThemeProvider>
              }
            >
              {AdminRoutes.map(({ path, element }) => (
                <Route key={path} path={path} element={element} />
              ))}
            </Route>
          </Routes>
        </AuthProvider>
        <Toast />
      </BrowserRouter>
    </>
  )
}

export default App
