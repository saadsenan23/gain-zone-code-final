// src/admin/hooks/useOrders.js
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  readOrders, saveOrder, toggleOrderStatus, deleteOrder,
  computeAnalytics, getDailyStats,
} from '../data/ordersStore';

export function useOrders() {
  const [orders, setOrders] = useState(() => readOrders());

  // Re-sync when window regains focus (checkout tab saves an order)
  useEffect(() => {
    const sync = () => setOrders(readOrders());
    window.addEventListener('focus', sync);
    return () => window.removeEventListener('focus', sync);
  }, []);

  const refresh = useCallback(() => setOrders(readOrders()), []);

  const addOrder = useCallback((payload) => {
    const saved = saveOrder(payload);
    setOrders(readOrders());
    return saved;
  }, []);

  const toggleStatus = useCallback((orderId) => {
    setOrders(toggleOrderStatus(orderId));
  }, []);

  const remove = useCallback((orderId) => {
    setOrders(deleteOrder(orderId));
  }, []);

  const dailyStats = useCallback((days = 7) => getDailyStats(orders, days), [orders]);

  // ── Aggregate metrics (simple — used by sidebar badge) ───────────────────
  const totalRevenue  = useMemo(() => orders.reduce((s, o) => s + (o.total  || 0), 0), [orders]);
  const totalOrders   = orders.length;
  const pendingOrders = useMemo(() => orders.filter(o => o.status === 'pending').length, [orders]);

  // ── Rich analytics (used by DashboardPage) ───────────────────────────────
  const analytics = useMemo(() => computeAnalytics(orders), [orders]);

  return {
    orders,
    totalRevenue,
    totalOrders,
    pendingOrders,
    analytics,
    addOrder,
    refresh,
    toggleStatus,
    remove,
    dailyStats,
  };
}
