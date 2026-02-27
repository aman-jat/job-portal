/**
 * Auth Slice
 * Manages authentication state: user info and token.
 * Simple actions: setCredentials (login) and logout.
 */
import { createSlice, PayloadAction } from '@reduxjs/toolkit';

// User roles - same as before
export enum UserRole {
  SUPERADMIN = 'superadmin',
  ADMIN = 'admin',
  HR = 'hr',
  JOBSEEKER = 'jobseeker',
}

// User type
export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  phone?: string;
  profilePicture?: string;
  company?: any;
}

// Auth state shape
interface AuthState {
  user: User | null;
  token: string | null;
}

// Initial state - will be rehydrated from AsyncStorage by redux-persist
const initialState: AuthState = {
  user: null,
  token: null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,

  reducers: {
    // Call this after successful login/register
    setCredentials: (
      state,
      action: PayloadAction<{ user: User; token: string }>
    ) => {
      state.user = action.payload.user;
      state.token = action.payload.token;
      console.log('✅ Credentials set:', action.payload.user.email);
    },

    // Call this to logout
    logout: state => {
      state.user = null;
      state.token = null;
      console.log('👋 Logged out');
    },

    // Update user profile data
    updateUser: (state, action: PayloadAction<Partial<User>>) => {
      if (state.user) {
        state.user = { ...state.user, ...action.payload };
        console.log('📝 User updated');
      }
    },
  },
});

// Export actions
export const { setCredentials, logout, updateUser } = authSlice.actions;

// Export reducer
export default authSlice.reducer;

// Selectors - use these in components
export const selectCurrentUser = (state: { auth: AuthState }) =>
  state.auth.user;
export const selectToken = (state: { auth: AuthState }) => state.auth.token;
export const selectIsAuthenticated = (state: { auth: AuthState }) =>
  !!state.auth.token;
