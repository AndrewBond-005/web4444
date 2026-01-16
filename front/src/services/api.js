import axios from 'axios';

const API_BASE = '/Web4/api';

const api = axios.create({
    baseURL: API_BASE,
    withCredentials: true,
    headers: {
        'Content-Type': 'application/json'
    }
});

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
    checkPoint: (x, y, r,v) => {
        return api.post('/points/check', { x, y, r,v });
    },

    getHistory: () => api.get('/points/history'),

    clearHistory: () => api.delete('/points/clear')
};

api.interceptors.response.use(
    response => response,
    error => {
        if (error.response?.status === 401) {
            window.location.href = '/Web4/login';
        }
        return Promise.resolve(error.response);
        //if (error.response?.status === 409 || error.response?.status === 400) {return Promise.resolve(error.response);}
        //return Promise.reject(error);
    }
);

export default api;