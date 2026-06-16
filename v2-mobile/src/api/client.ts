import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Replace with your local machine IP address instead of localhost for physical devices
// When running in an Android emulator, 10.0.2.2 usually maps to the host's 127.0.0.1
export const API_URL = 'http://10.0.2.2:3001/api';

export const apiClient = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use(async (config) => {
  try {
    const token = await AsyncStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    const pharmacie = await AsyncStorage.getItem('pharmacieActive');
    if (pharmacie) {
      const parsed = JSON.parse(pharmacie);
      if (parsed?.id_pharmacie) {
        config.headers['X-Pharmacie-Id'] = parsed.id_pharmacie.toString();
      }
    }
  } catch (error) {
    console.error('API Request Interceptor Error:', error);
  }
  return config;
});

export const authAPI = {
  login: (data: { email: string; motdepasse: string }) => apiClient.post('/auth/login', data),
  register: (data: any) => apiClient.post('/auth/register', data),
  getProfile: () => apiClient.get('/auth/profile'),
};

export const pharmaciesAPI = {
  getAll: () => apiClient.get('/pharmacies'),
};

export const productsAPI = {
  searchGlobal: (search: string) => apiClient.get('/products', { params: { search } }),
  getAll: (pharmacieId?: number, category?: number, search?: string) => {
    const params: any = {};
    if (pharmacieId) params.pharmacie_id = pharmacieId;
    if (category) params.category = category;
    if (search) params.search = search;
    return apiClient.get('/products', { params });
  },
};

export const panierAPI = {
  get: (pharmacieId: number) => apiClient.get(`/panier/${pharmacieId}`),
  addItem: (pharmacieId: number, id_produit: number, quantite: number) => apiClient.post(`/panier/${pharmacieId}/items`, { id_produit, quantite }),
  updateItem: (pharmacieId: number, productId: number, quantite: number) => apiClient.put(`/panier/${pharmacieId}/items/${productId}`, { quantite }),
  removeItem: (pharmacieId: number, productId: number) => apiClient.delete(`/panier/${pharmacieId}/items/${productId}`),
  clear: (pharmacieId: number) => apiClient.delete(`/panier/${pharmacieId}`),
};

export const ordersAPI = {
  getClient: () => apiClient.get('/orders/client'),
  getOne: (id: number) => apiClient.get(`/orders/${id}`),
  create: (data: any) => apiClient.post('/orders', data),
};

export default apiClient;
