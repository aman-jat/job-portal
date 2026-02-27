/**
 * Company API Endpoints
 * Company management for Admins.
 */
import { baseApi } from './baseApi';

export interface Company {
  _id: string;
  name: string;
  description: string;
  logo?: string;
  website?: string;
  industry: string;
  size: string;
  location: string;
  admin: any;
  hrMembers: any[];
  createdAt: string;
  updatedAt: string;
}

export const companyApi = baseApi.injectEndpoints({
  endpoints: builder => ({
    // CREATE COMPANY
    createCompany: builder.mutation<Company, Partial<Company>>({
      query: data => ({
        url: '/companies',
        method: 'POST',
        body: data,
      }),
      invalidatesTags: ['Companies'],
    }),

    // GET COMPANY
    getCompany: builder.query<Company, string>({
      query: id => `/companies/${id}`,
      providesTags: (result, error, id) => [{ type: 'Companies', id }],
    }),

    // GET MY COMPANY
    getMyCompany: builder.query<Company, void>({
      query: () => '/companies/my-company',
      providesTags: ['Companies'],
    }),

    // UPDATE COMPANY
    updateCompany: builder.mutation<
      Company,
      { id: string; data: Partial<Company> }
    >({
      query: ({ id, data }) => ({
        url: `/companies/${id}`,
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: ['Companies'],
    }),

    // ADD HR MEMBER
    addHRMember: builder.mutation<
      Company,
      { companyId: string; hrEmail: string }
    >({
      query: ({ companyId, hrEmail }) => ({
        url: `/companies/${companyId}/hr`,
        method: 'POST',
        body: { hrEmail },
      }),
      invalidatesTags: ['Companies'],
    }),

    // REMOVE HR MEMBER
    removeHRMember: builder.mutation<
      Company,
      { companyId: string; hrId: string }
    >({
      query: ({ companyId, hrId }) => ({
        url: `/companies/${companyId}/hr/${hrId}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Companies'],
    }),
  }),
});

// Export hooks
export const {
  useCreateCompanyMutation,
  useGetCompanyQuery,
  useGetMyCompanyQuery,
  useUpdateCompanyMutation,
  useAddHRMemberMutation,
  useRemoveHRMemberMutation,
} = companyApi;
