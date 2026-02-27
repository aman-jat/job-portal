/**
 * Base API Configuration
 * This is the foundation for all RTK Query endpoints.
 * Simple and readable - just configure the base URL and auth header.
 */
import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

// Your backend URL - change this for production
const API_BASE_URL = 'http://192.168.21.11:5000/api';

export const baseApi = createApi({
  reducerPath: 'api',

  // Configure how requests are made
  baseQuery: fetchBaseQuery({
    baseUrl: API_BASE_URL,

    // Automatically add auth token to every request
    prepareHeaders: (headers, { getState, endpoint }) => {
      // Type the state inline to avoid circular imports
      const state = getState() as { auth: { token: string | null } };
      const token = state.auth.token;

      console.log(`📡 [${endpoint}] Making request to ${API_BASE_URL}`);
      console.log(`🔑 [${endpoint}] Token exists:`, !!token);

      if (token) {
        headers.set('Authorization', `Bearer ${token}`);
      }
      return headers;
    },
  }),

  // Tag types for cache invalidation
  // When you apply for a job, invalidate 'Applications' to refresh the list
  tagTypes: ['User', 'Jobs', 'Job', 'Applications', 'Companies'],

  // Endpoints are injected from other files for better organization
  endpoints: () => ({}),
});
