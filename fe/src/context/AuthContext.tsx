/**
 * Auth Context - Now powered by Redux!
 *
 * This context provides a simple API for components.
 * Under the hood, it uses RTK Query and Redux for state management.
 *
 * Benefits:
 * - Automatic token persistence (redux-persist handles AsyncStorage)
 * - Easy to debug (Redux DevTools)
 * - Loading/error states handled by RTK Query hooks
 */
import React, { createContext, useContext, ReactNode } from 'react';
import {
  useAppDispatch,
  useAppSelector,
  selectCurrentUser,
  selectToken,
  selectIsAuthenticated,
  logout as logoutAction,
  updateUser as updateUserAction,
  useLoginMutation,
  useRegisterMutation,
  UserRole,
  User,
} from '../store';

// What the context provides
interface AuthContextType {
  // State
  user: User | null;
  token: string | null;
  loading: boolean;
  isAuthenticated: boolean;

  // Actions
  login: (email: string, password: string) => Promise<void>;
  register: (
    email: string,
    password: string,
    name: string,
    role: UserRole,
    phone?: string
  ) => Promise<void>;
  logout: () => void;
  updateUser: (userData: Partial<User>) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  const dispatch = useAppDispatch();

  // Get state from Redux
  const user = useAppSelector(selectCurrentUser);
  const token = useAppSelector(selectToken);
  const isAuthenticated = useAppSelector(selectIsAuthenticated);

  // RTK Query mutations - they handle loading/error automatically!
  const [loginMutation, { isLoading: loginLoading }] = useLoginMutation();
  const [registerMutation, { isLoading: registerLoading }] =
    useRegisterMutation();

  // Combined loading state
  const loading = loginLoading || registerLoading;

  // Login function - just call the mutation
  const login = async (email: string, password: string) => {
    console.log('🔐 Attempting login...');
    const result = await loginMutation({ email, password }).unwrap();
    // Note: setCredentials is called automatically in authApi.ts onQueryStarted
    console.log('✅ Login complete');
  };

  // Register function
  const register = async (
    email: string,
    password: string,
    name: string,
    role: UserRole,
    phone?: string
  ) => {
    console.log('📝 Attempting registration...');
    await registerMutation({ email, password, name, role, phone }).unwrap();
    console.log('✅ Registration complete');
  };

  // Logout function
  const logout = () => {
    console.log('👋 Logging out...');
    dispatch(logoutAction());
    // Note: redux-persist will automatically clear the persisted state
  };

  // Update user data
  const updateUser = (userData: Partial<User>) => {
    dispatch(updateUserAction(userData));
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated,
        login,
        register,
        logout,
        updateUser,
      }}>
      {children}
    </AuthContext.Provider>
  );
};

// Hook to use auth context
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

// Re-export UserRole for convenience
export { UserRole };
