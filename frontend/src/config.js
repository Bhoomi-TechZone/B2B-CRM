// Change when you deploy
// This is only for local for production: change this to your server URL

const API_CONFIG = {
  BASE_URL: 'http://localhost:3005',
};

// Full API base
export const API_URL = `${API_CONFIG.BASE_URL}`;

// ---------- Auth ----------
export const AUTH_API = {
  LOGIN: `${API_URL}/api/auth/login`,   
  LOGOUT: `${API_URL}/api/auth/logout`,
  ME: `${API_URL}/api/auth/me`,
};

// ---------- Users ----------
export const USER_API = {
  USERS: `${API_URL}/api/auth/users`,
};

// ---------- Roles ----------
export const ROLE_API = {
  ROLES: `${API_URL}/api/roles`,
};

// ---------- Stock / Inventory ----------
export const STOCK_API = {
  STOCK: `${API_URL}/api/stock`,
  ALERTS: `${API_URL}/stock/alerts`,
  LOGS: `${API_URL}/stock/logs`,
  PRODUCTS: `${API_URL}/stock/products`,
  VENDOR_CATALOG: `${API_URL}/stock/vendor/catalog`,
  INVENTORY_PRODUCTS: `${API_URL}/stock/inventory`,
  ADD_TO_CATALOG: `${API_URL}/stock/vendor/catalog/add`,
  UPDATE_CATALOG_PRODUCT: (catalogId) =>
    `${API_URL}/stock/vendor/catalog/${catalogId}`,
  REMOVE_FROM_CATALOG: (catalogId) =>
    `${API_URL}/stock/vendor/catalog/${catalogId}`,
};

// ---------- Customer portal ----------
export const CUSTOMER_PORTAL_API = {
  DASHBOARD: `${API_URL}/customer/dashboard`,
  ORDERS: `${API_URL}/customer/orders`,
  PROFILE: `${API_URL}/customer/profile`,
  SUPPORT_TICKETS: `${API_URL}/customer/support-tickets`,
  PRODUCTS: `${API_URL}/customer/products`,
  VENDORS: `${API_URL}/customer/vendors`,
  FEEDBACK: `${API_URL}/customer/feedback`,
  COMPLAINTS: `${API_URL}/customer/complaints`,
};

export const customerPortalAPI = {
  getOrders: `${API_URL}/customer/orders`,
  getCart: `${API_URL}/customer/cart`,
  addToCart: `${API_URL}/customer/cart/add`,
  updateCartItem: (itemId) => `${API_URL}/customer/cart/${itemId}`,
  clearCart: `${API_URL}/customer/cart/clear`,
  checkout: `${API_URL}/customer/orders`,
  getOrderDetails: (orderId) => `${API_URL}/customer/orders/${orderId}`,
};

// ---------- Invoices ----------
export const INVOICE_API = {
  INVOICES: `${API_URL}/invoices`,
  LIST: `${API_URL}/invoices`,
  CREATE: `${API_URL}/invoices`,
  UPDATE: (id) => `${API_URL}/invoices/${id}`,
  DELETE: (id) => `${API_URL}/invoices/${id}`,
  GET_INVOICE: (id) => `${API_URL}/invoices/${id}`,
  MARK_PAID: (id) => `${API_URL}/invoices/${id}/mark-paid`,
  STATS: `${API_URL}/invoices/stats`,
};

// ---------- Tickets ----------
export const TICKET_API = {
  TICKETS: `${API_URL}/tickets`,
  LIST: `${API_URL}/tickets`,
  CREATE: `${API_URL}/tickets`,
  UPDATE: `${API_URL}/tickets/update`,
  DELETE: `${API_URL}/tickets/delete`,
  ASSIGN: `${API_URL}/tickets/assign`,
  CLOSE: `${API_URL}/tickets/close`,
  COMMENTS: `${API_URL}/tickets/comments`,
  ATTACHMENTS: `${API_URL}/tickets/attachments`,
  STATS: `${API_URL}/tickets/stats`,
  MY_TICKETS: `${API_URL}/tickets/my`,
  GET_TICKET: (id) => `${API_URL}/tickets/${id}`,
  UPDATE_TICKET: (id) => `${API_URL}/tickets/${id}`,
  DELETE_TICKET: (id) => `${API_URL}/tickets/${id}`,
  ADD_RESPONSE: (id) => `${API_URL}/tickets/${id}/responses`,
  UPDATE_STATUS: (id) => `${API_URL}/tickets/${id}/status`,
};

// ---------- Auth headers ----------
export const getAuthHeaders = () => {
  const token = localStorage.getItem('access_token');
  if (!token) {
    return { 'Content-Type': 'application/json' };
  }
  return {
    Authorization: `Bearer ${token}`,
    'Content-Type': 'application/json',
  };
};

export default {
  API_URL,
  AUTH_API,
  USER_API,
  ROLE_API,
  STOCK_API,
  CUSTOMER_PORTAL_API,
  customerPortalAPI,
  INVOICE_API,
  TICKET_API,
  getAuthHeaders,
};
