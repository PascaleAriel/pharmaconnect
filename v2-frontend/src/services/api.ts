import axios from 'axios';

const API_URL = 'http://localhost:3001/api';
export const STATIC_URL = 'http://localhost:3001';

export const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
});

// Interceptor to add JWT token and pharmacie context to requests
api.interceptors.request.use((config) => {
  const token = sessionStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  // Inject active pharmacy context
  const pharmacie = sessionStorage.getItem('pharmacieActive');
  if (pharmacie) {
    try {
      const parsed = JSON.parse(pharmacie);
      if (parsed?.id_pharmacie) {
        config.headers['X-Pharmacie-Id'] = parsed.id_pharmacie.toString();
      }
    } catch { /* ignore */ }
  }
  return config;
});

// Interceptor to handle 401 errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      sessionStorage.removeItem('token');
      sessionStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth
export const authAPI = {
  login: (data: { email: string; motdepasse: string }) => api.post('/auth/login', data),
  register: (data: any) => api.post('/auth/register', data),
  getProfile: () => api.get('/auth/profile'),
};

// Products
export const productsAPI = {
  getAll: (pharmacieId?: number, category?: number, search?: string) => {
    const params: any = {};
    if (pharmacieId) params.pharmacie_id = pharmacieId;
    if (category) params.category = category;
    if (search) params.search = search;
    return api.get('/products', { params });
  },
  searchGlobal: (search: string) => api.get('/products', { params: { search } }),
  getCategories: () => api.get('/products/categories'),
  getOne: (id: number) => api.get(`/products/${id}`),
  create: (data: any) => api.post('/products', data),
  update: (id: number, data: any) => api.put(`/products/${id}`, data),
  delete: (id: number) => api.delete(`/products/${id}`),
};

// Orders
export const ordersAPI = {
  getAll: (status?: string) => api.get('/orders', { params: status ? { status } : {} }),
  getClient: () => api.get('/orders/client'),
  getOne: (id: number) => api.get(`/orders/${id}`),
  create: (data: any) => api.post('/orders', data),
  updateStatus: (id: number, status: string) => api.put(`/orders/${id}/status`, { status }),
  cancel: (id: number) => api.put(`/orders/${id}/cancel`),
  uploadPrescription: (id: number, formData: FormData) => api.post(`/orders/${id}/prescription`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
};

// Users
export const usersAPI = {
  getAll: (role?: number) => api.get('/users', { params: role ? { role } : {} }),
  getOne: (id: number) => api.get(`/users/${id}`),
  update: (id: number, data: any) => api.put(`/users/${id}`, data),
  toggleStatus: (id: number, statut_compte: string) => api.put(`/users/${id}/status`, { statut_compte }),
  delete: (id: number) => api.delete(`/users/${id}`),
};

// Invoices
export const invoicesAPI = {
  getAll: () => api.get('/invoices'),
  getOne: (id: number) => api.get(`/invoices/${id}`),
  generate: (orderId: number) => api.post(`/invoices/generate/${orderId}`),
};

// Settings
export const settingsAPI = {
  getAll: () => api.get('/settings'),
};

export const statsAPI = {
  getAdmin: () => api.get('/stats/admin'),
  getPharma: () => api.get('/stats/pharmacien'),
};

// Consultations
export const consultationsAPI = {
  getAll: () => api.get('/consultations'),
  getOne: (id: number) => api.get(`/consultations/${id}`),
  create: (data: any) => api.post('/consultations', data),
  accept: (id: number) => api.put(`/consultations/${id}/accept`),
  complete: (id: number, prescriptionPath?: string) => api.put(`/consultations/${id}/complete`, { prescription_path: prescriptionPath }),
};

// Ordonnances (Digital Prescriptions)
export const ordonnancesAPI = {
  create: (data: any) => api.post('/ordonnances', data),
  getClient: () => api.get('/ordonnances/client'),
  getPharmacy: () => api.get('/ordonnances/pharmacy'),
  getOne: (id: number) => api.get(`/ordonnances/${id}`),
  convertToCart: (id: number) => api.post(`/ordonnances/${id}/convert-to-cart`),
};

// Conversations & Chat
export const conversationsAPI = {
  getAll: () => api.get('/conversations'),
  getMessages: (otherId: number) => api.get(`/conversations/messages/${otherId}`),
};

// Catalog (Global Products)
export const catalogAPI = {
  getAll: (search?: string, categoryId?: number) => {
    const params: any = {};
    if (search) params.search = search;
    if (categoryId) params.categoryId = categoryId;
    return api.get('/catalog', { params });
  },
  getOne: (id: number) => api.get(`/catalog/${id}`),
  create: (data: any) => api.post('/catalog', data),
  update: (id: number, data: any) => api.put(`/catalog/${id}`, data),
  delete: (id: number) => api.delete(`/catalog/${id}`),
};

// Pharmacies
export const pharmaciesAPI = {
  getAll: () => api.get('/pharmacies'),
  getOne: (id: number) => api.get(`/pharmacies/${id}`),
  create: (data: any) => api.post('/pharmacies', data),
  update: (id: number, data: any) => api.put(`/pharmacies/${id}`, data),
  delete: (id: number) => api.delete(`/pharmacies/${id}`),
};

// Panier (Cart)
export const panierAPI = {
  get: (pharmacieId: number) => api.get(`/panier/${pharmacieId}`),
  addItem: (pharmacieId: number, id_produit: number, quantite: number) => api.post(`/panier/${pharmacieId}/items`, { id_produit, quantite }),
  updateItem: (pharmacieId: number, productId: number, quantite: number) => api.put(`/panier/${pharmacieId}/items/${productId}`, { quantite }),
  removeItem: (pharmacieId: number, productId: number) => api.delete(`/panier/${pharmacieId}/items/${productId}`),
  clear: (pharmacieId: number) => api.delete(`/panier/${pharmacieId}`),
  getCount: (pharmacieId: number) => api.get(`/panier/${pharmacieId}/count`),
};

// Notifications
export const notificationsAPI = {
  getAll: () => api.get('/notifications'),
  markRead: (id: number) => api.put(`/notifications/${id}/read`),
  markAllRead: () => api.put('/notifications/read-all'),
  getUnreadCount: () => api.get('/notifications/unread-count'),
};

// Uploads
export const uploadAPI = {
  uploadFile: (formData: FormData) => api.post('/uploads', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
};

export default api;
