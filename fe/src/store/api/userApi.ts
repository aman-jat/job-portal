/**
 * User API Endpoints
 * Profile management and file uploads.
 */
import { baseApi } from './baseApi';
import { updateUser } from '../slices/authSlice';
import type { User } from '../slices/authSlice';

export const userApi = baseApi.injectEndpoints({
  endpoints: builder => ({
    // GET PROFILE
    getProfile: builder.query<User, void>({
      query: () => '/users/profile',
      providesTags: ['User'],
    }),

    // UPDATE PROFILE
    updateProfile: builder.mutation<User, Partial<User>>({
      query: data => ({
        url: '/users/profile',
        method: 'PUT',
        body: data,
      }),
      // Update local user state after profile update
      async onQueryStarted(_, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          dispatch(updateUser(data));
        } catch (error) {
          console.log('❌ Profile update failed');
        }
      },
      invalidatesTags: ['User'],
    }),

    // UPLOAD PROFILE PICTURE
    uploadProfilePicture: builder.mutation<{ url: string }, FormData>({
      query: formData => ({
        url: '/users/profile-picture',
        method: 'POST',
        body: formData,
        // Don't set Content-Type - let browser set it with boundary
        formData: true,
      }),
      invalidatesTags: ['User'],
    }),

    // UPLOAD RESUME
    uploadResume: builder.mutation<{ url: string }, FormData>({
      query: formData => ({
        url: '/users/resume',
        method: 'POST',
        body: formData,
        formData: true,
      }),
      invalidatesTags: ['User'],
    }),
  }),
});

// Export hooks
export const {
  useGetProfileQuery,
  useUpdateProfileMutation,
  useUploadProfilePictureMutation,
  useUploadResumeMutation,
} = userApi;
