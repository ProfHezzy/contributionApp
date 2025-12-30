import axios from 'axios';
import { useAuthStore } from '@/store/auth.store';

const api = axios.create({
    baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api/v1',
    headers: {
        'Content-Type': 'application/json',
    },
});

api.interceptors.request.use(
    (config) => {
        const token = useAuthStore.getState().accessToken;
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        } else {
            console.warn(`[API] Missing access token for request: ${config.url}`);
        }
        return config;
    },
    (error) => Promise.reject(error)
);

api.interceptors.response.use(
    (response) => response,
    async (error) => {
        const originalRequest = error.config;

        // Handle 401 Unauthorized (token expiry)
        if (error.response?.status === 401 && !originalRequest._retry) {
            originalRequest._retry = true;

            // Here we could implement refresh token logic
            // For now, let's just logout
            useAuthStore.getState().logout();
        }

        return Promise.reject(error);
    }
);

export default api;
