import axios from 'axios';

// Базовый URL
const API_BASE = '/Web4/api';

// Настраиваем axios
const api = axios.create({
    baseURL: API_BASE,
    withCredentials: true,  // Отправляем cookies (сессии)
    headers: {
        'Content-Type': 'application/json'
    }
});

// Все методы API
export const authAPI = {
    login: (username, password) => {
        return api.post('/auth/login', { username, password });
    },

    logout: () => api.post('/auth/logout'),

    checkAuth: () => api.get('/auth/check'),

    register: (username, password) => {
        return api.post('/auth/register', { username, password });
    }
};

export const pointsAPI = {
    checkPoint: (x, y, r) => {
        return api.post('/points/check', { x, y, r });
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
            window.location.href = '/Web4/login';
        }
        return Promise.resolve(error.response);
        //if (error.response?.status === 409 || error.response?.status === 400) {return Promise.resolve(error.response);}
        //return Promise.reject(error);
    }
);

export default api;