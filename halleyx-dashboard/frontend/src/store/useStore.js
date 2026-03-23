import { create } from 'zustand';
import * as api from '../api';

const useStore = create((set, get) => ({
  orders: [],
  dashboardWidgets: [],
  userDashboardWidgets: [],
  dateRange: 'all',
  ordersLoading: false,
  dashboardLoading: false,

  setDateRange: (range) => {
    set({ dateRange: range });
    get().fetchOrders(range);
  },

  fetchOrders: async (range) => {
    const r = range ?? get().dateRange;
    const rangeMap = { all: '', today: 'today', last7: 'last7', last30: 'last30', last90: 'last90' };
    set({ ordersLoading: true });
    try {
      const { data } = await api.getOrders(rangeMap[r]);
      set({ orders: data });
    } catch (err) {
      if (import.meta.env.DEV) console.error('fetchOrders:', err.message);
    } finally {
      set({ ordersLoading: false });
    }
  },

  createOrder: async (orderData) => {
    const { data } = await api.createOrder(orderData);
    set((s) => ({ orders: [data, ...s.orders] }));
    return data;
  },

  updateOrder: async (id, orderData) => {
    const { data } = await api.updateOrder(id, orderData);
    set((s) => ({ orders: s.orders.map((o) => (o._id === id ? data : o)) }));
    return data;
  },

  patchOrderStatus: async (id, status) => {
    const { data } = await api.patchOrderStatus(id, status);
    set((s) => ({ orders: s.orders.map((o) => (o._id === id ? data : o)) }));
    return data;
  },

  deleteOrder: async (id) => {
    await api.deleteOrder(id);
    set((s) => ({ orders: s.orders.filter((o) => o._id !== id) }));
  },

  fetchDashboard: async () => {
    try {
      const { data } = await api.getDashboard();
      set({ dashboardWidgets: data.widgets || [] });
    } catch (err) {
      if (import.meta.env.DEV) console.error('fetchDashboard:', err.message);
    }
  },

  saveDashboard: async (widgets) => {
    await api.saveDashboard(widgets);
    set({ dashboardWidgets: widgets });
  },

  fetchUserDashboard: async () => {
    try {
      const { data } = await api.getUserDashboard();
      set({ userDashboardWidgets: data.widgets || [] });
    } catch (err) { if (import.meta.env.DEV) console.error('fetchUserDashboard:', err.message); }
  },

  saveUserDashboard: async (widgets) => {
    await api.saveUserDashboard(widgets);
    set({ userDashboardWidgets: widgets });
  },

  reset: () => set({
    orders: [],
    dashboardWidgets: [],
    userDashboardWidgets: [],
    dateRange: 'all',
    ordersLoading: false,
  }),
}));

export default useStore;
