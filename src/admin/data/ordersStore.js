// src/admin/data/ordersStore.js
// Pure data-layer — stateless localStorage read/write.
// React state is managed by useOrders.js on top of these primitives.

const KEY = 'gz_orders_v1';
const USD_TO_SYP = 12000;

// ─── CRUD ─────────────────────────────────────────────────────────────────────

export function readOrders() {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? JSON.parse(raw) : [];
  } catch { return []; }
}

function writeOrders(orders) {
  try { localStorage.setItem(KEY, JSON.stringify(orders)); }
  catch { /* quota */ }
}

/**
 * Save a new order (from CheckoutModal OR manual Add Order form).
 * items must include: { title, price, costPrice, quantity, productId? }
 */
export function saveOrder(payload) {
  const orders = readOrders();
  const order = {
    id:       payload.orderId || `GZ-${Date.now().toString(36).toUpperCase()}`,
    date:     payload.date || new Date().toISOString(),
    customer: payload.customer,
    items:    payload.items,
    total:    payload.total,
    profit:   payload.profit   || 0,
    capital:  payload.capital  || 0,
    status:   'pending',
    source:   payload.source   || 'store',   // 'store' | 'manual'
  };
  writeOrders([order, ...orders]);
  return order;
}

export function toggleOrderStatus(orderId) {
  const orders = readOrders().map(o =>
    o.id === orderId
      ? { ...o, status: o.status === 'pending' ? 'delivered' : 'pending' }
      : o
  );
  writeOrders(orders);
  return orders;
}

export function deleteOrder(orderId) {
  const orders = readOrders().filter(o => o.id !== orderId);
  writeOrders(orders);
  return orders;
}

// ─── Date helpers ─────────────────────────────────────────────────────────────

function isoToDate(iso) { return new Date(iso); }

function startOfDay(d) {
  const x = new Date(d); x.setHours(0,0,0,0); return x;
}
function startOfWeek(d) {
  const x = new Date(d);
  x.setDate(x.getDate() - x.getDay()); // Sunday
  x.setHours(0,0,0,0);
  return x;
}
function startOfMonth(d) {
  return new Date(d.getFullYear(), d.getMonth(), 1);
}

// ─── Analytics ────────────────────────────────────────────────────────────────

/**
 * Compute rich analytics from all stored orders.
 * All money values are in USD; multiply by USD_TO_SYP for SYP display.
 */
export function computeAnalytics(orders) {
  const now     = new Date();
  const monthStart = startOfMonth(now);
  const weekStart  = startOfWeek(now);

  // ── Filter sets ────────────────────────────────────────────────────────────
  const monthOrders = orders.filter(o => isoToDate(o.date) >= monthStart);
  const weekOrders  = orders.filter(o => isoToDate(o.date) >= weekStart);
  const prevWeekStart  = new Date(weekStart); prevWeekStart.setDate(prevWeekStart.getDate() - 7);
  const prevWeekOrders = orders.filter(o => {
    const d = isoToDate(o.date);
    return d >= prevWeekStart && d < weekStart;
  });

  // ── Monthly KPIs ───────────────────────────────────────────────────────────
  const monthRevenue  = monthOrders.reduce((s, o) => s + (o.total   || 0), 0);
  const monthProfit   = monthOrders.reduce((s, o) => s + (o.profit  || 0), 0);
  const monthCapital  = monthOrders.reduce((s, o) => s + (o.capital || 0), 0);
  const monthCount    = monthOrders.length;

  // ── Weekly KPIs ────────────────────────────────────────────────────────────
  const weekRevenue   = weekOrders.reduce((s, o) => s + (o.total || 0), 0);
  const weekCount     = weekOrders.length;
  const prevWeekRev   = prevWeekOrders.reduce((s, o) => s + (o.total || 0), 0);
  const weekGrowth    = prevWeekRev === 0
    ? (weekRevenue > 0 ? 100 : 0)
    : Math.round(((weekRevenue - prevWeekRev) / prevWeekRev) * 100);

  // ── Totals ─────────────────────────────────────────────────────────────────
  const totalRevenue  = orders.reduce((s, o) => s + (o.total   || 0), 0);
  const totalProfit   = orders.reduce((s, o) => s + (o.profit  || 0), 0);
  const totalCapital  = orders.reduce((s, o) => s + (o.capital || 0), 0);

  // ── Averages ───────────────────────────────────────────────────────────────
  // How many distinct weeks exist in the dataset?
  const distinctWeeks = new Set(orders.map(o => {
    const d = isoToDate(o.date);
    const ws = startOfWeek(d);
    return ws.toISOString().slice(0,10);
  })).size || 1;
  const distinctMonths = new Set(orders.map(o =>
    o.date.slice(0, 7)
  )).size || 1;

  const avgWeeklyRevenue  = totalRevenue / distinctWeeks;
  const avgMonthlyRevenue = totalRevenue / distinctMonths;

  // ── Last 30 days bar data ──────────────────────────────────────────────────
  const daily30 = [];
  for (let i = 29; i >= 0; i--) {
    const d = new Date(now); d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().slice(0,10);
    const dayOrders = orders.filter(o => o.date?.slice(0,10) === dateStr);
    daily30.push({
      date:    dateStr,
      label:   i === 0 ? 'Today'
               : i === 1 ? 'Yest'
               : d.toLocaleDateString('en', { month: 'numeric', day: 'numeric' }),
      orders:  dayOrders.length,
      revenue: dayOrders.reduce((s, o) => s + (o.total  || 0), 0),
      profit:  dayOrders.reduce((s, o) => s + (o.profit || 0), 0),
    });
  }

  // ── Last 7 days (for weekly chart) ────────────────────────────────────────
  const daily7 = daily30.slice(-7);

  // ── Monthly breakdown (last 6 months) ────────────────────────────────────
  const monthly6 = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = d.toISOString().slice(0, 7); // 'YYYY-MM'
    const mo  = orders.filter(o => o.date?.slice(0, 7) === key);
    monthly6.push({
      label:   d.toLocaleDateString('en', { month: 'short' }),
      orders:  mo.length,
      revenue: mo.reduce((s, o) => s + (o.total  || 0), 0),
      profit:  mo.reduce((s, o) => s + (o.profit || 0), 0),
    });
  }

  return {
    // monthly
    monthRevenue, monthProfit, monthCapital, monthCount,
    // weekly
    weekRevenue, weekCount, weekGrowth,
    // totals
    totalRevenue, totalProfit, totalCapital,
    // averages
    avgWeeklyRevenue, avgMonthlyRevenue,
    // chart data
    daily7, daily30, monthly6,
    // raw
    weekOrders, monthOrders,
  };
}

/**
 * Export all orders as a formatted JSON string.
 */
export function exportOrdersJSON() {
  const orders = readOrders();
  return JSON.stringify(orders, null, 2);
}

/** Group orders by YYYY-MM-DD */
export function groupByDay(orders) {
  const map = {};
  for (const o of orders) {
    const day = o.date.slice(0, 10);
    if (!map[day]) map[day] = [];
    map[day].push(o);
  }
  return map;
}

/** Get last N days of daily stats (legacy — used by existing OrdersPage) */
export function getDailyStats(orders, days = 7) {
  const result = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(); d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().slice(0, 10);
    const dayOrders = orders.filter(o => o.date.slice(0, 10) === dateStr);
    result.push({
      date:    dateStr,
      label:   d.toLocaleDateString('en', { weekday: 'short', month: 'short', day: 'numeric' }),
      orders:  dayOrders.length,
      revenue: dayOrders.reduce((s, o) => s + (o.total || 0), 0),
    });
  }
  return result;
}

/**
 * Generate a JavaScript export string suitable for copy-to-clipboard.
 * Produces: export const orders = [ ... ];
 */
export function exportOrdersJS() {
  const orders = readOrders();
  const rows = orders.map(o => {
    const items = (o.items || [])
      .map(i => `      { title: ${JSON.stringify(i.title)}, qty: ${i.quantity}, price: ${i.price} }`)
      .join(',\n');
    return `  {
    id: ${JSON.stringify(o.id)},
    date: ${JSON.stringify(o.date?.slice(0, 10))},
    customer: ${JSON.stringify(o.customer?.name || '')},
    phone: ${JSON.stringify(o.customer?.phone || '')},
    city: ${JSON.stringify(o.customer?.city || '')},
    address: ${JSON.stringify(o.customer?.address || '')},
    items: [\n${items}\n    ],
    total: ${o.total ?? 0},
    profit: ${o.profit ?? 0},
    capital: ${o.capital ?? 0},
    status: ${JSON.stringify(o.status)},
    source: ${JSON.stringify(o.source || 'store')},
  }`;
  });
  return `// Gain Zone — Orders Export\n// Generated: ${new Date().toISOString()}\n\nexport const orders = [\n${rows.join(',\n')}\n];\n`;
}
