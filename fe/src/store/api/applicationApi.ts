/**
 * Application API Endpoints
 * Job applications with automatic cache updates.
 */
import { baseApi } from './baseApi';

export interface Application {
  _id: string;
  job: any;
  applicant: any;
  status: 'pending' | 'reviewed' | 'shortlisted' | 'rejected' | 'accepted';
  coverLetter?: string;
  resume?: string;
  createdAt: string;
  updatedAt: string;
}

interface ApplyRequest {
  jobId: string;
  coverLetter?: string;
}

export const applicationApi = baseApi.injectEndpoints({
  endpoints: builder => ({
    // APPLY TO JOB
    applyToJob: builder.mutation<Application, ApplyRequest>({
      query: data => ({
        url: '/applications',
        method: 'POST',
        body: data,
      }),
      // After applying, refresh both Applications and the specific Job
      invalidatesTags: ['Applications'],
    }),

    // GET MY APPLICATIONS (for job seekers)
    getMyApplications: builder.query<Application[], void>({
      query: () => '/applications/my-applications',
      providesTags: ['Applications'],
    }),

    // GET APPLICATIONS FOR A JOB (for HR/Admin)
    getJobApplications: builder.query<Application[], string>({
      query: jobId => `/applications/job/${jobId}`,
      providesTags: ['Applications'],
    }),

    // GET SINGLE APPLICATION
    getApplication: builder.query<Application, string>({
      query: id => `/applications/${id}`,
      providesTags: (result, error, id) => [{ type: 'Applications', id }],
    }),

    // UPDATE APPLICATION STATUS (for HR/Admin)
    updateApplicationStatus: builder.mutation<
      Application,
      { id: string; status: string }
    >({
      query: ({ id, status }) => ({
        url: `/applications/${id}/status`,
        method: 'PUT',
        body: { status },
      }),
      invalidatesTags: ['Applications'],
    }),
  }),
});

// Export hooks
export const {
  useApplyToJobMutation,
  useGetMyApplicationsQuery,
  useGetJobApplicationsQuery,
  useGetApplicationQuery,
  useUpdateApplicationStatusMutation,
} = applicationApi;
