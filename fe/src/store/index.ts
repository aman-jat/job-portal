/**
 * Store Barrel Export
 * Import everything from '@/store' or './store'
 */

// Store and persistor
export { store, persistor } from './store';
export type { RootState, AppDispatch } from './store';

// Hooks
export { useAppDispatch, useAppSelector } from './hooks';

// Auth slice
export {
  setCredentials,
  logout,
  updateUser,
  selectCurrentUser,
  selectToken,
  selectIsAuthenticated,
  UserRole,
} from './slices/authSlice';
export type { User } from './slices/authSlice';

// Auth API
export {
  useLoginMutation,
  useRegisterMutation,
  useGetMeQuery,
} from './api/authApi';

// Job API
export {
  useGetJobsQuery,
  useGetJobQuery,
  useGetMyJobsQuery,
  useCreateJobMutation,
  useUpdateJobMutation,
  useDeleteJobMutation,
} from './api/jobApi';
export type { Job } from './api/jobApi';

// Application API
export {
  useApplyToJobMutation,
  useGetMyApplicationsQuery,
  useGetJobApplicationsQuery,
  useGetApplicationQuery,
  useUpdateApplicationStatusMutation,
} from './api/applicationApi';
export type { Application } from './api/applicationApi';

// User API
export {
  useGetProfileQuery,
  useUpdateProfileMutation,
  useUploadProfilePictureMutation,
  useUploadResumeMutation,
} from './api/userApi';

// Company API
export {
  useCreateCompanyMutation,
  useGetCompanyQuery,
  useGetMyCompanyQuery,
  useUpdateCompanyMutation,
  useAddHRMemberMutation,
  useRemoveHRMemberMutation,
} from './api/companyApi';
export type { Company } from './api/companyApi';

// Resume API
export {
  useParseResumeMutation,
  useApplyParsedDataMutation,
} from './api/resumeApi';
