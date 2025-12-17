import axios from 'axios';

const API_BASE_URL = 'http://192.168.214.11:5000/api/';

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  config => {
    return config;
  },
  error => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  response => {
    return response;
  },
  error => {
    if (error.response?.status === 401) {
      // Handle unauthorized access
      console.log('Unauthorized access - token may be expired');
    }
    return Promise.reject(error);
  }
);

// Helper function to set auth token
export const setAuthToken = (token: string | null) => {
  if (token) {
    api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
  } else {
    delete api.defaults.headers.common['Authorization'];
  }
};

// API service functions
export const authService = {
  login: (email: string, password: string) =>
    api.post('/auth/login', { email, password }),

  register: (data: any) => api.post('/auth/register', data),

  getMe: () => api.get('/auth/me'),
};

export const userService = {
  getProfile: () => api.get('/users/profile'),

  updateProfile: (data: any) => api.put('/users/profile', data),

  uploadProfilePicture: (formData: FormData) =>
    api.post('/users/profile-picture', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),

  uploadResume: (formData: FormData) =>
    api.post('/users/resume', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
};

export const resumeService = {
  parseResume: () => api.post('/resume/parse'),

  applyParsedData: (data: any) => api.post('/resume/apply-parsed-data', data),
};

export const jobService = {
  getJobs: (params?: any) => api.get('/jobs', { params }),

  getJob: (id: string) => api.get(`/jobs/${id}`),

  createJob: (data: any) => api.post('/jobs', data),

  updateJob: (id: string, data: any) => api.put(`/jobs/${id}`, data),

  deleteJob: (id: string) => api.delete(`/jobs/${id}`),

  getMyJobs: () => api.get('/jobs/my-jobs'),
};

export const applicationService = {
  applyToJob: (data: any) => api.post('/applications', data),

  getMyApplications: () => api.get('/applications/my-applications'),

  getJobApplications: (jobId: string) => api.get(`/applications/job/${jobId}`),

  getApplication: (id: string) => api.get(`/applications/${id}`),

  updateApplicationStatus: (id: string, status: string) =>
    api.put(`/applications/${id}/status`, { status }),
};

export const companyService = {
  createCompany: (data: any) => api.post('/companies', data),

  getCompany: (id: string) => api.get(`/companies/${id}`),

  updateCompany: (id: string, data: any) => api.put(`/companies/${id}`, data),

  getMyCompany: () => api.get('/companies/my-company'),

  addHRMember: (companyId: string, hrEmail: string) =>
    api.post(`/companies/${companyId}/hr`, { hrEmail }),

  removeHRMember: (companyId: string, hrId: string) =>
    api.delete(`/companies/${companyId}/hr/${hrId}`),
};
