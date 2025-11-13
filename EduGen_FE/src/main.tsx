import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Provider } from 'react-redux'
import { store } from './store'
import { useAuthStore } from './store/useAuthStore'
import { apiClient } from './services/api'
import './styles/tailwind.css'
import './index.css'
import App from './App.tsx'

// Initialize axios header from persisted auth state
const initializeAuth = () => {
  const token = useAuthStore.getState().token;
  if (token) {
    apiClient.defaults.headers.common['Authorization'] = `Bearer ${token}`;
  }
};

// Initialize on mount
initializeAuth();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Provider store={store}>
      <App />
    </Provider>
  </StrictMode>,
)
