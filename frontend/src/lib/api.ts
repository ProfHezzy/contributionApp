import axios from 'axios';
import { useAuthStore } from '@/store/auth.store';

export const BACKEND_URL = 'http://127.0.0.1:3001';

const api = axios.create({
    baseURL: process.env.NEXT_PUBLIC_API_URL || `${BACKEND_URL}/api/v1`,
    headers: {
        'Content-Type': 'application/json',
    },
});

api.interceptors.request.use(
    (config) => {
        const token = useAuthStore.getState().accessToken;
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

api.interceptors.response.use(
    (response) => response,
    async (error) => {
        const originalRequest = error.config;

        if (error.response?.status === 401 && !originalRequest._retry) {
            originalRequest._retry = true;
            const token = useAuthStore.getState().accessToken;
            if (token) {
                useAuthStore.getState().logout();
                // Force redirect to login
                if (typeof window !== 'undefined') {
                    window.location.href = '/login';
                }
            }
        }

        return Promise.reject(error);
    }
);

export default api;
