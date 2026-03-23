import axios from 'axios';

// Simple in-memory cache for GET requests
const cache = new Map();
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  timeout: 10000, // 10 second timeout
});

// Cache interceptor for GET requests
api.interceptors.request.use((config) => {
  // Only cache GET requests
  if (config.method === 'get') {
    const cacheKey = `${config.url}${JSON.stringify(config.params || {})}`;
    const cached = cache.get(cacheKey);

    if (cached && (Date.now() - cached.timestamp) < CACHE_DURATION) {
      config.cachedResponse = cached.data;
      config.adapter = () => Promise.resolve({
        data: cached.data,
        status: 200,
        statusText: 'OK',
        headers: {},
        config,
        request: {}
      });
    }
  }

  const token = localStorage.getItem('hx_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Cache response interceptor
api.interceptors.response.use((response) => {
  if (response.config.method === 'get') {
    const cacheKey = `${response.config.url}${JSON.stringify(response.config.params || {})}`;
    cache.set(cacheKey, {
      data: response.data,
      timestamp: Date.now()
    });
  }
  return response;
});

// Handle 401 globally — clear stale token and redirect to login
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('hx_token');
      const stored = localStorage.getItem('hx_user');
      const role = stored ? JSON.parse(stored)?.role : null;
      localStorage.removeItem('hx_user');
      // Only redirect if not already on a login page
      if (!window.location.pathname.includes('/login')) {
        window.location.href = role === 'admin' ? '/admin/login' : '/login';
      }
    }
    return Promise.reject(err);
  }
);

// Auth
export const loginUser    = (data) => api.post('/auth/login', data);
export const loginAdmin   = (data) => api.post('/auth/admin-login', data);
export const registerUser  = (data) => api.post('/auth/register', data);
export const registerAdmin = (data) => api.post('/auth/admin-register', data);
export const getMe         = ()     => api.get('/auth/me');

// Orders
export const getOrders    = (range) => api.get('/orders', { params: range ? { range } : {} });
export const createOrder  = (data)  => api.post('/orders', data);
export const updateOrder  = (id, data) => api.put(`/orders/${id}`, data);
export const patchOrderStatus = (id, status) => api.patch(`/orders/${id}/status`, { status });
export const deleteOrder  = (id)    => api.delete(`/orders/${id}`);

// Dashboard
export const getDashboard  = ()        => api.get('/dashboard');
export const saveDashboard = (widgets) => api.post('/dashboard', { widgets });

// User Dashboard (per-user)
export const getUserDashboard  = ()        => api.get('/user-dashboard');
export const saveUserDashboard = (widgets) => api.post('/user-dashboard', { widgets });
