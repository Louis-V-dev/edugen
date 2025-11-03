import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface User {
  id?: string;
  username: string;
  email?: string;
  role: string;
}

interface AuthState {
  token: string | null;
  refreshToken: string | null;
  user: User | null;
  isAuthenticated: boolean;
  
  setAuth: (token: string, refreshToken: string | null, user: User) => void;
  setToken: (token: string) => void;
  setUser: (user: User) => void;
  clearAuth: () => void;
  getToken: () => string | null;
  updateAxiosHeader: (token: string | null) => void;
}

// Migration: Chuyển dữ liệu từ localStorage cũ sang Zustand store
const migrateOldStorage = (): Partial<AuthState> | null => {
  if (typeof window === 'undefined') return null;
  
  const oldToken = localStorage.getItem('access_token');
  const oldRefreshToken = localStorage.getItem('refresh_token');
  const oldRole = localStorage.getItem('user_role');
  const oldUser = localStorage.getItem('user');
  
  if (oldToken) {
    let user: User | null = null;
    
    // Try to parse old user data
    if (oldUser) {
      try {
        const parsedUser = JSON.parse(oldUser);
        user = {
          id: parsedUser.id,
          username: parsedUser.username || parsedUser.name || '',
          email: parsedUser.email,
          role: oldRole || parsedUser.role || 'STUDENT',
        };
      } catch {
        // If parsing fails, create minimal user from role
        user = {
          username: '',
          role: oldRole || 'STUDENT',
        };
      }
    } else if (oldRole) {
      user = {
        username: '',
        role: oldRole,
      };
    }
    
    // Clean up old localStorage keys
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('user_role');
    localStorage.removeItem('user');
    
    return {
      token: oldToken,
      refreshToken: oldRefreshToken,
      user: user,
      isAuthenticated: !!oldToken,
    };
  }
  
  return null;
};

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get): AuthState => {
      // Migrate old localStorage data on first load
      const migratedData = migrateOldStorage();
      
      const initialState: AuthState = {
        token: migratedData?.token || null,
        refreshToken: migratedData?.refreshToken || null,
        user: migratedData?.user || null,
        isAuthenticated: migratedData?.isAuthenticated || false,

        setAuth: (token: string, refreshToken: string | null, user: User) => {
          get().updateAxiosHeader(token);
          
          set({
            token,
            refreshToken,
            user,
            isAuthenticated: true,
          });
        },

        setToken: (token: string) => {
          get().updateAxiosHeader(token);
          set({ token });
        },

        setUser: (user: User) => {
          set({ user });
        },

        clearAuth: () => {
          get().updateAxiosHeader(null);
          
          set({
            token: null,
            refreshToken: null,
            user: null,
            isAuthenticated: false,
          });
        },

        getToken: () => {
          return get().token;
        },

        updateAxiosHeader: (token: string | null) => {
          // Dynamic import để tránh circular dependency
          if (typeof window !== 'undefined') {
            import('../services/api').then(({ apiClient }) => {
              if (token) {
                apiClient.defaults.headers.common['Authorization'] = `Bearer ${token}`;
              } else {
                delete apiClient.defaults.headers.common['Authorization'];
              }
            });
          }
        },
      };
      
      return initialState;
    },
    {
      name: 'auth-storage', // Key trong localStorage - Zustand persist bắt buộc phải dùng storage API
      // Có thể đổi sang sessionStorage nếu muốn:
      // storage: {
      //   getItem: (name) => sessionStorage.getItem(name),
      //   setItem: (name, value) => sessionStorage.setItem(name, value),
      //   removeItem: (name) => sessionStorage.removeItem(name),
      // },
    }
  )
);

