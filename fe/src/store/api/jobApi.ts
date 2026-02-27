/**
 * Job API Endpoints
 * CRUD operations for jobs with caching.
 */
import { baseApi } from './baseApi';

// Job type - matches API response
export interface Job {
  _id: string;
  title: string;
  description: string;
  company: {
    _id?: string;
    name: string;
    location: string;
  };
  location?: string;
  salaryRange?: {
    min: number;
    max: number;
    currency: string;
  };
  // Alternative field name for salary
  salary?: {
    min: number;
    max: number;
    currency: string;
  };
  jobType?: string;
  type?: 'full-time' | 'part-time' | 'contract' | 'internship';
  experienceLevel?: string;
  requirements?: string[];
  skills: string[];
  isActive?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

// Query params for filtering jobs
interface GetJobsParams {
  page?: number;
  limit?: number;
  search?: string;
  location?: string;
  type?: string;
}

export const jobApi = baseApi.injectEndpoints({
  endpoints: builder => ({
    // GET ALL JOBS (with optional filters)
    getJobs: builder.query<
      { jobs: Job[]; total: number },
      GetJobsParams | void
    >({
      query: params => ({
        url: '/jobs',
        params: params || {},
      }),
      providesTags: ['Jobs'],
      // Log success/error for debugging
      async onQueryStarted(params, { queryFulfilled }) {
        try {
          console.log('STARTED getJobs', params);
          const { data } = await queryFulfilled;
          console.log('✅ getJobs SUCCESS:', data);
        } catch (error: any) {
          console.error('❌ getJobs ERROR:', error?.error || error);
        }
      },
    }),

    // GET SINGLE JOB
    getJob: builder.query<Job, string>({
      query: id => `/jobs/${id}`,
      providesTags: (result, error, id) => [{ type: 'Job', id }],
    }),

    // GET MY JOBS (for HR/Admin)
    getMyJobs: builder.query<Job[], void>({
      query: () => '/jobs/my-jobs',
      providesTags: ['Jobs'],
    }),

    // CREATE JOB
    createJob: builder.mutation<Job, Partial<Job>>({
      query: jobData => ({
        url: '/jobs',
        method: 'POST',
        body: jobData,
      }),
      invalidatesTags: ['Jobs'], // Refresh job list after creating
    }),

    // UPDATE JOB
    updateJob: builder.mutation<Job, { id: string; data: Partial<Job> }>({
      query: ({ id, data }) => ({
        url: `/jobs/${id}`,
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: (result, error, { id }) => ['Jobs', { type: 'Job', id }],
    }),

    // DELETE JOB
    deleteJob: builder.mutation<void, string>({
      query: id => ({
        url: `/jobs/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Jobs'],
    }),
  }),
});

// Export hooks
export const {
  useGetJobsQuery,
  useGetJobQuery,
  useGetMyJobsQuery,
  useCreateJobMutation,
  useUpdateJobMutation,
  useDeleteJobMutation,
} = jobApi;
