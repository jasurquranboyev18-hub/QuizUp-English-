import axios, { AxiosError } from 'axios';
import Cookies from 'js-cookie';

export const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1';
const BASE = API_URL;

export const api = axios.create({ baseURL: BASE, timeout: 15000 });

// ── Request interceptor: attach access token ──────────────────────────────────
api.interceptors.request.use((config) => {
  const token = Cookies.get('accessToken');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// ── Response interceptor: auto refresh on 401 ────────────────────────────────
let isRefreshing = false;
let failedQueue: { resolve: (v: any) => void; reject: (e: any) => void }[] = [];

function processQueue(error: any, token: string | null = null) {
  failedQueue.forEach((p) => (error ? p.reject(error) : p.resolve(token)));
  failedQueue = [];
}

api.interceptors.response.use(
  (res) => res,
  async (err: AxiosError) => {
    const originalRequest: any = err.config;

    if (err.response?.status === 401 && !originalRequest._retry) {
      const refreshToken = Cookies.get('refreshToken');
      if (!refreshToken) {
        clearTokens();
        if (typeof window !== 'undefined') window.location.href = '/login';
        return Promise.reject(err);
      }

      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        }).then((token) => {
          originalRequest.headers.Authorization = `Bearer ${token}`;
          return api(originalRequest);
        });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const { data } = await axios.post(`${BASE}/auth/refresh`, { refreshToken });
        setTokens(data.accessToken, data.refreshToken);
        processQueue(null, data.accessToken);
        originalRequest.headers.Authorization = `Bearer ${data.accessToken}`;
        return api(originalRequest);
      } catch (refreshErr) {
        processQueue(refreshErr, null);
        clearTokens();
        if (typeof window !== 'undefined') window.location.href = '/login';
        return Promise.reject(refreshErr);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(err);
  },
);

// ── Token helpers ──────────────────────────────────────────────────────────────
export function setTokens(accessToken: string, refreshToken: string) {
  Cookies.set('accessToken', accessToken, { expires: 1/96, sameSite: 'lax' }); // 15 min
  Cookies.set('refreshToken', refreshToken, { expires: 30, sameSite: 'lax' });
}

export function clearTokens() {
  Cookies.remove('accessToken');
  Cookies.remove('refreshToken');
  Cookies.remove('token'); // legacy
}

// ── Auth API ───────────────────────────────────────────────────────────────────
export const authApi = {
  register: (d: { name: string; email: string; password: string; phone?: string }) =>
    api.post('/auth/register', d),
  login: (d: { email: string; password: string }) => api.post('/auth/login', d),
  refresh: (refreshToken: string) => api.post('/auth/refresh', { refreshToken }),
  logout: (refreshToken: string) => api.post('/auth/logout', { refreshToken }),
  me: () => api.get('/auth/me'),
};

// ── Quizzes ────────────────────────────────────────────────────────────────────
export const quizzesApi = {
  list: (params?: { category?: string; difficulty?: string }) =>
    api.get('/quizzes', { params }),
  get: (id: string) => api.get(`/quizzes/${id}`),
  daily: () => api.get('/quizzes/daily'),
  checkAnswer: (questionId: string, selected: string) =>
    api.post('/quizzes/check-answer', { questionId, selected }),
};

// ── Results ────────────────────────────────────────────────────────────────────
export const resultsApi = {
  submit: (d: { quizId: string; answers: any[]; timeTaken?: number }) =>
    api.post('/results/submit', d),
  history: () => api.get('/results/history'),
  stats: () => api.get('/results/stats'),
};

// ── Leaderboard ────────────────────────────────────────────────────────────────
export const leaderboardApi = {
  global: (limit = 50) => api.get('/leaderboard/global', { params: { limit } }),
  daily: (limit = 50) => api.get('/leaderboard/daily', { params: { limit } }),
  myRank: () => api.get('/leaderboard/my-rank'),
};

// ── Users ──────────────────────────────────────────────────────────────────────
export const usersApi = {
  profile: () => api.get('/users/profile'),
  updateProfile: (d: { name?: string }) => api.patch('/users/profile', d),
};

// ── Admin ──────────────────────────────────────────────────────────────────────
export const adminApi = {
  getStats: () => api.get('/admin/stats'),
  stats: () => api.get('/admin/stats'),
  getQuizzes: () => api.get('/admin/quizzes'),
  quizzes: () => api.get('/admin/quizzes'),
  createQuiz: (d: any) => api.post('/admin/quizzes', d),
  updateQuiz: (id: string, d: any) => api.patch(`/admin/quizzes/${id}`, d),
  deleteQuiz: (id: string) => api.delete(`/admin/quizzes/${id}`),
  getQuizQuestions: (id: string) => api.get(`/admin/quizzes/${id}/questions`),
  quizQuestions: (id: string) => api.get(`/admin/quizzes/${id}/questions`),
  addQuestion: (quizId: string, d: any) => api.post(`/admin/quizzes/${quizId}/questions`, d),
  updateQuestion: (id: string, d: any) => api.patch(`/admin/questions/${id}`, d),
  deleteQuestion: (id: string) => api.delete(`/admin/questions/${id}`),
  getUsers: (page = 1, limit = 20) => api.get('/admin/users', { params: { page, limit } }),
  users: (page = 1, limit = 20) => api.get('/admin/users', { params: { page, limit } }),
  toggleUser: (id: string) => api.patch(`/admin/users/${id}/toggle`),
  getUserCertificate: (id: string) => api.get(`/admin/users/${id}/certificate`),
  setUserLanguage: (userId: string, lang: string) => api.post('/admin/set-language', { userId, lang }),
  trackLogin: (userId: string) => api.post('/admin/track-login', { userId }),
  aiPreview: (d: { topic: string; category: string; difficulty: string; count: number; language?: string }) =>
    api.post('/ai/preview', d),
  aiGenerate: (d: { quizId: string; topic: string; category: string; difficulty: string; count: number; language?: string }) =>
    api.post('/ai/generate', d),
};
