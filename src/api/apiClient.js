import axios from 'axios';

const getApiBaseUrl = () => {
  if (import.meta.env.VITE_API_URL) {
    const url = import.meta.env.VITE_API_URL.replace(/\/+$/, ''); // strip trailing slashes
    // Ensure it ends with /api
    return url.endsWith('/api') ? url : `${url}/api`;
  }
  if (typeof window !== 'undefined') {
    const hostname = window.location.hostname;
    if (hostname !== 'localhost' && hostname !== '127.0.0.1') {
      return 'https://server-132c.onrender.com/api';
    }
  }
  return 'http://localhost:5000/api';
};

const API_BASE_URL = getApiBaseUrl();

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Request interceptor: attach Bearer token if stored in localStorage
apiClient.interceptors.request.use(
  (config) => {
    try {
      const token = typeof window !== 'undefined' ? localStorage.getItem('praveshak_token') : null;
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (e) {
      // Ignore localStorage access restrictions
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor: handles response errors cleanly
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      try {
        localStorage.removeItem('praveshak_token');
      } catch (e) {}
    }
    return Promise.reject(error);
  }
);

// Modular API Services
export const authAPI = {
  login: (identifier, password) => 
    apiClient.post('/auth/login', { identifier, password }).then(res => {
      if (res.data?.token) {
        try { localStorage.setItem('praveshak_token', res.data.token); } catch (e) {}
      }
      if (res.data?.user) {
        try { localStorage.setItem('praveshak_user', JSON.stringify(res.data.user)); } catch (e) {}
      }
      return res.data;
    }),
  logout: () => 
    apiClient.post('/auth/logout').then(res => {
      try {
        localStorage.removeItem('praveshak_token');
        localStorage.removeItem('praveshak_user');
      } catch (e) {}
      return res.data;
    }),
  getMe: () => 
    apiClient.get('/auth/me').then(res => res.data),
  updateProfile: (profileData) =>
    apiClient.put('/auth/profile', profileData).then(res => res.data)
};

export const collegeAPI = {
  getAll: (limit = 500) => 
    apiClient.get(`/colleges?limit=${limit}`).then(res => res.data),
  getCurated: () =>
    apiClient.get('/colleges/curated').then(res => res.data),
  getMetadata: () =>
    apiClient.get('/colleges/metadata').then(res => res.data),
  updateCuration: (code, data) =>
    apiClient.patch(`/colleges/${code}/curation`, data).then(res => res.data),
  predict: (params) => 
    apiClient.get('/colleges/predict', { params }).then(res => res.data)
};

export const bookingAPI = {
  bookStrategyCall: (formData) => 
    apiClient.post('/bookings/strategy-call', formData).then(res => res.data),
  upgrade: (data) => 
    apiClient.post('/bookings/upgrade', data).then(res => res.data),
  getAll: (status) => 
    apiClient.get('/bookings', { params: { status } }).then(res => res.data)
};

export const choiceAPI = {
  getMyList: () =>
    apiClient.get('/choices/me').then(res => res.data),
  save: (payload, roundNumber = 1) => {
    const body = Array.isArray(payload) ? { choices: payload, roundNumber } : { roundNumber, ...payload };
    return apiClient.post('/choices/save', body).then(res => res.data);
  },
  submitForReview: () =>
    apiClient.post('/choices/submit-review').then(res => res.data)
};

export const paymentAPI = {
  createOrder: (data) => 
    apiClient.post('/payment/create-order', data).then(res => res.data),
  verifyPayment: (data) => 
    apiClient.post('/payment/verify-payment', data).then(res => res.data)
};

export const adminAPI = {
  getStats: () => 
    apiClient.get('/admin/stats').then(res => res.data),
  getCounselors: () => 
    apiClient.get('/admin/counselors').then(res => res.data),
  createCounselor: (data) => 
    apiClient.post('/admin/counselors/create', data).then(res => res.data),
  getStudents: () => 
    apiClient.get('/admin/students').then(res => res.data),
  assignCounselor: (studentId, counselorId) => 
    apiClient.put('/admin/assign-counselor', { studentId, counselorId }).then(res => res.data),
  toggleStudentPremium: (data) => 
    apiClient.put('/admin/toggle-student-premium', data).then(res => res.data),
  convertLeadToAccount: (leadId, password) =>
    apiClient.post('/admin/convert-lead-to-account', { leadId, password }).then(res => res.data),
  updateCutoff: (data) => 
    apiClient.post('/admin/colleges/update-cutoff', data).then(res => res.data),

  // College & Branch Master Management
  getColleges: (params = {}) => 
    apiClient.get('/admin/colleges', { params }).then(res => res.data),
  getCollegeById: (id) => 
    apiClient.get(`/admin/colleges/${id}`).then(res => res.data),
  createCollege: (data) => 
    apiClient.post('/admin/colleges', data).then(res => res.data),
  updateCollege: (id, data) => 
    apiClient.put(`/admin/colleges/${id}`, data).then(res => res.data),
  deleteCollege: (id) => 
    apiClient.delete(`/admin/colleges/${id}`).then(res => res.data),
  addCollegeBranch: (collegeId, data) => 
    apiClient.post(`/admin/colleges/${collegeId}/branches`, data).then(res => res.data),
  updateCollegeBranch: (collegeId, branchId, data) => 
    apiClient.put(`/admin/colleges/${collegeId}/branches/${branchId}`, data).then(res => res.data),
  deleteCollegeBranch: (collegeId, branchId) => 
    apiClient.delete(`/admin/colleges/${collegeId}/branches/${branchId}`).then(res => res.data),

  getPdfs: (year = '2026') => 
    apiClient.get(`/admin/pdfs?year=${year}`).then(res => res.data),
  uploadPdf: (formData, onProgress) => 
    apiClient.post('/admin/upload-yearly-pdf', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      timeout: 120000,
      onUploadProgress: (progressEvent) => {
        if (onProgress && progressEvent.total) {
          const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          onProgress(percentCompleted);
        }
      }
    }).then(res => res.data),
  previewPdfUpload: (formData, onProgress) =>
    apiClient.post('/admin/preview-pdf-upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      timeout: 120000,
      onUploadProgress: (progressEvent) => {
        if (onProgress && progressEvent.total) {
          const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          onProgress(percentCompleted);
        }
      }
    }).then(res => res.data),
  previewStoredPdf: (id) =>
    apiClient.get(`/admin/preview-pdf/${id}`, { timeout: 300000 }).then(res => res.data),
  commitPdf: (data) =>
    apiClient.post('/admin/commit-pdf', data, { timeout: 300000 }).then(res => res.data),
  deletePdf: (id) => 
    apiClient.delete(`/admin/pdf/${id}`).then(res => res.data)
};

export const choiceListAPI = choiceAPI;

export const counselorAPI = {
  getQueue: () => 
    apiClient.get('/counselor/queue').then(res => res.data),
  getSchedule: () => 
    apiClient.get('/counselor/schedule').then(res => res.data),
  createLead: (payload) =>
    apiClient.post('/counselor/lead', payload).then(res => res.data),
  updateDocsAudit: (payload) =>
    apiClient.post('/counselor/docs-audit', payload).then(res => res.data),
  reviewChoiceList: (choiceListId, payload) => 
    apiClient.post(`/counselor/review/${choiceListId || 'direct'}`, payload).then(res => res.data),
  updateCallOutcome: (studentId, outcomeLabel) =>
    apiClient.post('/counselor/call-outcome', { studentId, outcomeLabel }).then(res => res.data),
  addCallLog: (payload) =>
    apiClient.post('/counselor/call-log', payload).then(res => res.data),
  updatePipelineStage: (payload) =>
    apiClient.post('/counselor/update-stage', payload).then(res => res.data),
  updateAssistedFiling: (payload) =>
    apiClient.post('/counselor/assisted-filing', payload).then(res => res.data),
  syncStudentChoices: (payload) =>
    apiClient.post('/counselor/sync-student-choices', payload).then(res => res.data),
  convertLeadToAccount: (leadId, password) =>
    apiClient.post('/counselor/convert-lead-to-account', { leadId, password }).then(res => res.data)
};

export default apiClient;
