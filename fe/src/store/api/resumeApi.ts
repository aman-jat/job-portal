/**
 * Resume API Endpoints
 * Resume parsing and data extraction.
 */
import { baseApi } from './baseApi';

interface ParsedResumeData {
  name?: string;
  email?: string;
  phone?: string;
  skills?: string[];
  experience?: any[];
  education?: any[];
}

export const resumeApi = baseApi.injectEndpoints({
  endpoints: builder => ({
    // PARSE RESUME
    parseResume: builder.mutation<ParsedResumeData, void>({
      query: () => ({
        url: '/resume/parse',
        method: 'POST',
      }),
    }),

    // APPLY PARSED DATA TO PROFILE
    applyParsedData: builder.mutation<any, ParsedResumeData>({
      query: data => ({
        url: '/resume/apply-parsed-data',
        method: 'POST',
        body: data,
      }),
      invalidatesTags: ['User'],
    }),
  }),
});

// Export hooks
export const { useParseResumeMutation, useApplyParsedDataMutation } = resumeApi;
