import axios from 'axios';

// Create Axios Instance
const API = axios.create({
  baseURL: 'http://localhost:5001/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Auto-attach JWT Token from localStorage if exists
API.interceptors.request.use((config) => {
  const userInfo = localStorage.getItem('userInfo')
    ? JSON.parse(localStorage.getItem('userInfo'))
    : null;

  if (userInfo && userInfo.token) {
    config.headers.Authorization = `Bearer ${userInfo.token}`;
  }
  return config;
}, (error) => {
  return Promise.reject(error);
});

// Helper response parser
const responseBody = (response) => response.data;

const requests = {
  get: (url, params) => API.get(url, { params }).then(responseBody),
  post: (url, body) => API.post(url, body).then(responseBody),
  put: (url, body) => API.put(url, body).then(responseBody),
  delete: (url) => API.delete(url).then(responseBody),
};

// API Endpoint Mappings
export const auth = {
  login: (email, password) => requests.post('/auth/login', { email, password }),
  register: (name, email, password) => requests.post('/auth/register', { name, email, password }),
  getProfile: () => requests.get('/auth/profile'),
  updateProfile: (profileData) => requests.put('/auth/profile', profileData),
};

export const medicines = {
  list: (params) => requests.get('/medicines', params),
  details: (id) => requests.get(`/medicines/${id}`),
  create: (medicineData) => requests.post('/medicines', medicineData),
  update: (id, medicineData) => requests.put(`/medicines/${id}`, medicineData),
  delete: (id) => requests.delete(`/medicines/${id}`),
};

export const cart = {
  get: () => requests.get('/cart'),
  add: (medicineId, quantity) => requests.post('/cart', { medicineId, quantity }),
  update: (medicineId, quantity) => requests.put(`/cart/${medicineId}`, { quantity }),
  remove: (medicineId) => requests.delete(`/cart/${medicineId}`),
  clear: () => requests.post('/cart/clear'),
};

export const orders = {
  create: (orderData) => requests.post('/orders', orderData),
  verify: (paymentData) => requests.post('/orders/verify', paymentData),
  myOrders: () => requests.get('/orders/myorders'),
  details: (id) => requests.get(`/orders/${id}`),
  uploadPrescription: (formData) => 
    API.post('/orders/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    }).then(responseBody),
};

export const admin = {
  getStats: () => requests.get('/admin/dashboard'),
  getCustomers: () => requests.get('/admin/customers'),
  getOrders: () => requests.get('/admin/orders'),
  updateOrderStatus: (id, orderStatus) => requests.put(`/admin/orders/${id}`, { orderStatus }),
  getPrescriptions: () => requests.get('/admin/prescriptions'),
  verifyPrescription: (id, status) => requests.put(`/admin/prescriptions/${id}`, { status }),
};
