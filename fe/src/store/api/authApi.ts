/**
 * Auth API Endpoints
 * Login and Register mutations with automatic state updates.
 */
import { baseApi } from './baseApi';
import { setCredentials } from '../slices/authSlice';
import type { User } from '../slices/authSlice';

// Response type from login/register
interface AuthResponse {
  token: string;
  user: User;
}

// Login request body
interface LoginRequest {
  email: string;
  password: string;
}

// Register request body
interface RegisterRequest {
  email: string;
  password: string;
  name: string;
  role: string;
  phone?: string;
}

export const authApi = baseApi.injectEndpoints({
  endpoints: builder => ({
    // LOGIN
    login: builder.mutation<AuthResponse, LoginRequest>({
      query: credentials => ({
        url: '/auth/login',
        method: 'POST',
        body: credentials,
      }),
      // After successful login, save credentials to Redux
      async onQueryStarted(_, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          dispatch(setCredentials({ user: data.user, token: data.token }));
          console.log('🔐 Login successful');
        } catch (error) {
          console.log('❌ Login failed:', error);
        }
      },
    }),

    // REGISTER
    register: builder.mutation<AuthResponse, RegisterRequest>({
      query: userData => ({
        url: '/auth/register',
        method: 'POST',
        body: userData,
      }),
      // After successful register, save credentials to Redux
      async onQueryStarted(_, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          dispatch(setCredentials({ user: data.user, token: data.token }));
          console.log('🎉 Registration successful');
        } catch (error) {
          console.log('❌ Registration failed:', error);
        }
      },
    }),

    // GET CURRENT USER (optional - for refreshing user data)
    getMe: builder.query<User, void>({
      query: () => '/auth/me',
      providesTags: ['User'],
    }),
  }),
});

// Export hooks - use these in your components!
// Example: const [login, { isLoading, error }] = useLoginMutation();
export const { useLoginMutation, useRegisterMutation, useGetMeQuery } = authApi;
