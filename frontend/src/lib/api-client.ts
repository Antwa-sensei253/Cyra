import axios from 'axios';

// Base API URL - easily configurable via environment variables in the future
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';

/**
 * Core Axios instance for API communication
 */
const apiClient = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

/**
 * Request Interceptor
 * Automatically attaches the authorization token if it exists in localStorage
 */
apiClient.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers['Authorization'] = `Token ${token}`; // Assuming Django Rest Framework uses 'Token' authentication
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

/**
 * Response Interceptor
 * Handles global API errors like 401 Unauthorized
 */
apiClient.interceptors.response.use(
    (response) => {
        return response;
    },
    (error) => {
        if (error.response && error.response.status === 401) {
            // Handle unauthorized access (e.g., clear token and redirect to login)
            localStorage.removeItem('token');
            // window.location.href = '/login'; // Or use a routing hook depending on implementation
            console.error('Unauthorized access - please log in again.');
        }
        return Promise.reject(error);
    }
);

export default apiClient;

// ==========================================
// API Endpoint Wrappers
// ==========================================

export const resumeApi = {
    /**
     * Get all resumes for the current user
     */
    getAll: async () => {
        const response = await apiClient.get('/resumes/');
        return response.data;
    },

    /**
     * Get a specific resume by ID
     */
    getById: async (id: number | string) => {
        const response = await apiClient.get(`/resumes/${id}/`);
        return response.data;
    },

    /**
     * Create a new resume
     */
    create: async (data: Record<string, unknown>) => {
        const response = await apiClient.post('/resumes/create/', data);
        return response.data;
    },

    /**
     * Update an existing resume
     */
    update: async (id: number | string, data: Record<string, unknown>) => {
        const response = await apiClient.put(`/resumes/${id}/`, data);
        return response.data;
    },

    /**
     * Delete a resume
     */
    delete: async (id: number | string) => {
        const response = await apiClient.delete(`/resumes/${id}/delete/`);
        return response.data;
    },

    /**
   * Export a resume to PDF
   */
    exportPdf: async (id: number | string) => {
        const response = await apiClient.get(`/resumes/${id}/export/`, { responseType: 'blob' });
        return response.data;
    }
};

export const analysisApi = {
    /**
     * Analyze ATS compatibility
     */
    analyzeAts: async (data: FormData) => {
        const response = await apiClient.post('/ai/analyze/ats/', data, {
            headers: { 'Content-Type': 'multipart/form-data' }
        });
        return response.data;
    },

    /**
     * Match resume against a job description
     */
    analyzeJobMatch: async (data: FormData) => {
        const response = await apiClient.post('/ai/analyze/job-match/', data, {
            headers: { 'Content-Type': 'multipart/form-data' }
        });
        return response.data;
    },
};

export const aiApi = {
    /**
     * Generate resume content based on profile data
     */
    generateResume: async (data: Record<string, unknown>) => {
        const response = await apiClient.post('/ai/generate-resume/', data);
        return response.data;
    },

    /**
     * Enhance specific resume section content
     */
    enhanceContent: async (data: { section_type: string; content: string; resume_id?: string | number }) => {
        const response = await apiClient.post('/ai/enhance-content/', data);
        return response.data;
    },

    /**
     * Parse raw text into structured JSON fields
     */
    parseResume: async (data: { raw_text: string }) => {
        const response = await apiClient.post('/ai/parse-resume/', data);
        return response.data;
    },

    /**
     * Get course recommendations based on field
     */
    getCourseRecommendations: async (data: { field: string; limit?: number }) => {
        const response = await apiClient.post('/ai/course-recommendations/', data);
        return response.data;
    }
};

export const profileApi = {
    /**
     * Get user profile
     */
    get: async () => {
        const response = await apiClient.get('/user/profile/');
        return response.data;
    },

    /**
     * Update user profile
     */
    update: async (data: Record<string, unknown>) => {
        const response = await apiClient.patch('/user/profile/', data);
        return response.data;
    }
};

export const authApi = {
    /**
     * Register a new user
     */
    register: async (data: Record<string, unknown>) => {
        const response = await apiClient.post('/auth/register/', data);
        return response.data;
    },

    /**
     * Login user
     */
    login: async (credentials: Record<string, unknown>) => {
        const response = await apiClient.post('/auth/login/', credentials);
        return response.data;
    },

    /**
     * Logout user
     */
    logout: async () => {
        const response = await apiClient.post('/auth/logout/');
        return response.data;
    },

    /**
     * Delete user account
     */
    deleteAccount: async () => {
        const response = await apiClient.delete('/auth/user/');
        return response.data;
    },

    /**
     * Change password
     */
    changePassword: async (data: Record<string, unknown>) => {
        const response = await apiClient.post('/auth/password-change/', data);
        return response.data;
    },

    /**
     * Request Password Reset
     */
    requestPasswordReset: async (data: { email: string }) => {
        const response = await apiClient.post('/auth/password-reset/', data);
        return response.data;
    },

    /**
     * Confirm Password Reset
     */
    resetPasswordConfirm: async (data: Record<string, string>) => {
        const response = await apiClient.post('/auth/password-reset/confirm/', data);
        return response.data;
    },

    /**
     * Verify Email
     */
    verifyEmail: async (data: Record<string, string>) => {
        const response = await apiClient.post('/auth/email-verify/confirm/', data);
        return response.data;
    }
};
