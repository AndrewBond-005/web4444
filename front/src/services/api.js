import axios from 'axios';

// Базовый URL
const API_BASE = '/lab4/api';

// Настраиваем axios
const api = axios.create({
    baseURL: API_BASE,
    withCredentials: true,  // Отправляем cookies (сессии)
    headers: {
        'Content-Type': 'application/x-www-form-urlencoded'
    }
});

// Все методы API
export const authAPI = {
    login: (username, password) => {
        const params = new URLSearchParams();
        params.append('username', username);
        params.append('password', password);
        return api.post('/auth/login', params);
    },

    logout: () => api.post('/auth/logout'),

    getCurrentUser: () => api.get('/auth/current'),

    register: (username, password) => {
        const params = new URLSearchParams();
        params.append('username', username);
        params.append('password', password);
        return api.post('/auth/register', params);
    }
};

export const pointsAPI = {
    checkPoint: (x, y, r) => {
        const params = new URLSearchParams();
        params.append('x', x.toString());
        params.append('y', y.toString());
        params.append('r', r.toString());
        return api.post('/points/check', params);
    },

    getHistory: () => api.get('/points/history'),

    clearHistory: () => api.delete('/points/clear')
};

// Перехватчик для ошибок аутентификации
api.interceptors.response.use(
    response => response,
    error => {
        if (error.response?.status === 401) {
            // Если 401 - редирект на логин
            window.location.href = '/lab4/login';
        }
        return Promise.reject(error);
    }
);

export default api;