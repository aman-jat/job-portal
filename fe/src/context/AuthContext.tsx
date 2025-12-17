import React, {
  createContext,
  useState,
  useContext,
  useEffect,
  ReactNode,
} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { api, setAuthToken } from '../services/api';

export enum UserRole {
  SUPERADMIN = 'superadmin',
  ADMIN = 'admin',
  HR = 'hr',
  JOBSEEKER = 'jobseeker',
}

interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  phone?: string;
  profilePicture?: string;
  company?: any;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (
    email: string,
    password: string,
    name: string,
    role: UserRole,
    phone?: string
  ) => Promise<void>;
  logout: () => Promise<void>;
  updateUser: (userData: Partial<User>) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStoredAuth();
  }, []);

  const loadStoredAuth = async () => {
    try {
      const storedToken = await AsyncStorage.getItem('token');
      const storedUser = await AsyncStorage.getItem('user');

      if (storedToken && storedUser) {
        try {
          const parsedUser = JSON.parse(storedUser);

          // Validate that parsedUser is an object and has required fields
          if (
            parsedUser &&
            typeof parsedUser === 'object' &&
            parsedUser.id &&
            parsedUser.email
          ) {
            setToken(storedToken);
            setUser(parsedUser);
            setAuthToken(storedToken);
            console.log('Auth loaded successfully');
          } else {
            console.warn('Invalid user data in storage, clearing...');
            await AsyncStorage.removeItem('token');
            await AsyncStorage.removeItem('user');
          }
        } catch (parseError) {
          console.error('Error parsing stored user data:', parseError);
          // Clear corrupted data
          await AsyncStorage.removeItem('token');
          await AsyncStorage.removeItem('user');
        }
      }
    } catch (error) {
      console.error('Error loading auth:', error);
      // Try to clear potentially corrupted data
      try {
        await AsyncStorage.removeItem('token');
        await AsyncStorage.removeItem('user');
      } catch (clearError) {
        console.error('Error clearing storage:', clearError);
      }
    } finally {
      setLoading(false);
    }
  };

  const login = async (email: string, password: string) => {
    try {
      const response = await api.post('/auth/login', { email, password });
      const { token: newToken, user: userData } = response.data;

      await AsyncStorage.setItem('token', newToken);
      await AsyncStorage.setItem('user', JSON.stringify(userData));

      setToken(newToken);
      setUser(userData);
      setAuthToken(newToken);
    } catch (error: any) {
      console.log('errorx', error);
      throw new Error(error.response?.data?.message || 'Login failed');
    }
  };

  const register = async (
    email: string,
    password: string,
    name: string,
    role: UserRole,
    phone?: string
  ) => {
    try {
      const response = await api.post('/auth/register', {
        email,
        password,
        name,
        role,
        phone,
      });
      const { token: newToken, user: userData } = response.data;

      await AsyncStorage.setItem('token', newToken);
      await AsyncStorage.setItem('user', JSON.stringify(userData));

      setToken(newToken);
      setUser(userData);
      setAuthToken(newToken);
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Registration failed');
    }
  };

  const logout = async () => {
    console.log('Logout initiated...');
    try {
      // Clear state first to ensure UI updates immediately
      setToken(null);
      setUser(null);
      setAuthToken(null);
      console.log('State cleared');

      // Then clean up storage
      await AsyncStorage.removeItem('token');
      await AsyncStorage.removeItem('user');
      console.log('Storage cleared successfully');
    } catch (error) {
      console.error('Error logging out:', error);
      // Even if storage cleanup fails, ensure state is cleared
      setToken(null);
      setUser(null);
      setAuthToken(null);
    }
  };

  const updateUser = (userData: Partial<User>) => {
    if (user) {
      const updatedUser = { ...user, ...userData };
      setUser(updatedUser);
      AsyncStorage.setItem('user', JSON.stringify(updatedUser));
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        login,
        register,
        logout,
        updateUser,
      }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
