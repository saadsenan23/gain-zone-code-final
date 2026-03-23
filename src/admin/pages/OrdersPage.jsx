// src/admin/pages/OrdersPage.jsx — fully translated, no hardcoded strings
import { Fragment, useMemo, useState } from 'react';
import {
  HiTrash, HiCheck, HiClock, HiMagnifyingGlass,
  HiChevronDown, HiChevronRight, HiPhone, HiMapPin,
} from 'react-icons/hi2';

const USD_TO_SYP = 12000;
const fmt = (usd) =>
  `${new Intl.NumberFormat('en-US').format(Math.round(usd * USD_TO_SYP))} ل.س`;

// ─── Status badge (uses ta prop) ─────────────────────────────────────────────
function StatusBadge({ status, ta }) {
  return status === 'delivered' ? (
    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 uppercase tracking-wide">
      <HiCheck className="w-3 h-3" /> {ta('orders.delivered')}
    </span>
  ) : (
    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400 uppercase tracking-wide">
      <HiClock className="w-3 h-3" /> {ta('orders.pending')}
    </span>
  );
}

// ─── Single order row ─────────────────────────────────────────────────────────
function OrderRow({ order, onToggle, onDelete, ta }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <>
      <tr className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors">
        <td className="px-4 py-3">
          <button
            onClick={() => setExpanded(v => !v)}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors"
          >
            {expanded
              ? <HiChevronDown  className="w-4 h-4" />
              : <HiChevronRight className="w-4 h-4" />}
          </button>
        </td>
        <td className="px-4 py-3">
          <span className="font-mono text-xs text-slate-500 dark:text-slate-400">{order.id}</span>
        </td>
        <td className="px-4 py-3">
          <div>
            <p className="font-semibold text-sm text-slate-900 dark:text-white">
              {order.customer?.name || '—'}
            </p>
            <p className="text-xs text-slate-400 flex items-center gap-1 mt-0.5">
              <HiPhone className="w-3 h-3" />{order.customer?.phone || '—'}
            </p>
          </div>
        </td>
        <td className="px-4 py-3">
          <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1">
            <HiMapPin className="w-3 h-3 shrink-0" />
            {[order.customer?.city, order.customer?.address].filter(Boolean).join(' · ') || '—'}
          </p>
        </td>
        <td className="px-4 py-3 text-xs text-slate-500 dark:text-slate-400">
          {new Date(order.date).toLocaleDateString('en', {
            day: 'numeric', month: 'short', year: 'numeric',
          })}
        </td>
        <td className="px-4 py-3 font-bold text-sm text-slate-900 dark:text-white whitespace-nowrap">
          {fmt(order.total)}
        </td>
        <td className="px-4 py-3">
          <StatusBadge status={order.status} ta={ta} />
        </td>
        <td className="px-4 py-3">
          <div className="flex items-center gap-1">
            <button
              onClick={() => onToggle(order.id)}
              title={order.status === 'pending'
                ? ta('orders.markDelivered')
                : ta('orders.markPending')}
              className={`p-1.5 rounded-lg transition-colors
                ${order.status === 'pending'
                  ? 'text-green-600 hover:bg-green-50 dark:hover:bg-green-900/20'
                  : 'text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-900/20'}`}
            >
              {order.status === 'pending'
                ? <HiCheck className="w-4 h-4" />
                : <HiClock className="w-4 h-4" />}
            </button>
            <button
              onClick={() => onDelete(order.id)}
              className="p-1.5 rounded-lg text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
            >
              <HiTrash className="w-3.5 h-3.5" />
            </button>
          </div>
        </td>
      </tr>

      {/* Expanded product list */}
      {expanded && (
        <tr className="bg-slate-50/60 dark:bg-slate-800/30">
          <td colSpan="8" className="px-8 py-3">
            <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">
              {ta('orders.products')}
            </div>
            <div className="space-y-1">
              {(order.items || []).map((item, i) => (
                <div key={i} className="flex items-center justify-between text-sm">
                  <span className="text-slate-700 dark:text-slate-300">
                    {item.title} <span className="text-slate-400">×{item.quantity}</span>
                  </span>
                  <span className="font-semibold text-slate-900 dark:text-white">
                    {fmt(item.price * item.quantity)}
                  </span>
                </div>
              ))}
            </div>
            {order.customer?.mapsLink && (
              <a
                href={order.customer.mapsLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 mt-2 text-xs text-brand-600 dark:text-brand-400 hover:underline"
              >
                <HiMapPin className="w-3 h-3" /> {ta('orders.viewOnMaps')}
              </a>
            )}
          </td>
        </tr>
      )}
    </>
  );
}

// ─── Orders Page ──────────────────────────────────────────────────────────────
export function OrdersPage({ orders, onToggleStatus, onDelete, ta }) {
  const [search, setSearch]           = useState('');
  const [filter, setFilter]           = useState('all');
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  const FILTERS = [
    { key: 'all',       label: ta('orders.all') },
    { key: 'pending',   label: ta('orders.pending') },
    { key: 'delivered', label: ta('orders.delivered') },
  ];

  const TABLE_HEADERS = [
    '', ta('orders.orderID'), ta('orders.customer'),
    ta('orders.address'), ta('orders.date'),
    ta('orders.total'), ta('orders.status'), ta('orders.actions'),
  ];

  const filtered = useMemo(() => {
    let list = [...orders].sort((a, b) => new Date(b.date) - new Date(a.date));
    if (filter !== 'all') list = list.filter(o => o.status === filter);
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(o =>
        o.customer?.name?.toLowerCase().includes(q) ||
        o.customer?.phone?.includes(q) ||
        o.id?.toLowerCase().includes(q)
      );
    }
    return list;
  }, [orders, search, filter]);

  const grouped = useMemo(() => {
    const map = new Map();
    for (const order of filtered) {
      const day = order.date?.slice(0, 10) || 'Unknown';
      if (!map.has(day)) map.set(day, []);
      map.get(day).push(order);
    }
    return map;
  }, [filtered]);

  const totalRevenue = filtered.reduce((s, o) => s + (o.total || 0), 0);

  const confirmDelete = (id) => setDeleteConfirm(id);
  const handleDelete  = () => { onDelete(deleteConfirm); setDeleteConfirm(null); };

  return (
    <div className="p-6 space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-white">
            {ta('orders.title')}
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            {filtered.length} {ta('orders.ordersCount')} · {ta('orders.revenue')}: {fmt(totalRevenue)}
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {/* Search */}
          <div className="relative">
            <HiMagnifyingGlass className="absolute inset-y-0 start-3 my-auto w-3.5 h-3.5 text-slate-400 pointer-events-none" />
            <input
              type="search"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder={ta('orders.searchPlaceholder')}
              className="input-field ps-9 py-2 text-xs w-48"
            />
          </div>

          {/* Filter tabs */}
          {FILTERS.map(({ key, label }) => (
            <button
              key={key}
              onClick={() => setFilter(key)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all
                ${filter === key
                  ? 'bg-brand-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'}`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      {filtered.length === 0 ? (
        <div className="card py-16 text-center text-sm text-slate-400">
          <HiClock className="w-10 h-10 mx-auto mb-3 opacity-30" />
          {orders.length === 0 ? ta('orders.noOrders') : ta('orders.noMatch')}
        </div>
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/50">
                  {TABLE_HEADERS.map((h, i) => (
                    <th key={i} className="px-4 py-3 text-start text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 whitespace-nowrap">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {Array.from(grouped.entries()).map(([day, dayOrders]) => (
                  <Fragment key={day}>
                    <tr className="bg-slate-50 dark:bg-slate-800/60">
                      <td colSpan="8" className="px-4 py-2">
                        <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest">
                          {new Date(day + 'T12:00:00').toLocaleDateString('en', {
                            weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
                          })}
                          <span className="ms-2 text-slate-400 font-normal">
                            ({dayOrders.length} {ta('orders.ordersCount')})
                          </span>
                        </span>
                      </td>
                    </tr>
                    {dayOrders.map(order => (
                      <OrderRow
                        key={order.id}
                        order={order}
                        onToggle={onToggleStatus}
                        onDelete={confirmDelete}
                        ta={ta}
                      />
                    ))}
                  </Fragment>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Delete confirm */}
      {deleteConfirm && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setDeleteConfirm(null)} />
          <div className="relative card p-6 max-w-sm w-full text-center animate-scale-in">
            <div className="w-14 h-14 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center mx-auto mb-4">
              <HiTrash className="w-7 h-7 text-red-600 dark:text-red-400" />
            </div>
            <h3 className="font-bold text-slate-900 dark:text-white mb-1">{ta('orders.deleteOrder')}</h3>
            <p className="text-sm text-slate-500 mb-5">{ta('orders.cannotUndo')}</p>
            <div className="flex gap-3 justify-center">
              <button
                onClick={handleDelete}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-red-600 text-white font-semibold text-sm hover:bg-red-700 transition-colors"
              >
                <HiTrash className="w-4 h-4" /> {ta('orders.delete')}
              </button>
              <button onClick={() => setDeleteConfirm(null)} className="btn-secondary">
                {ta('orders.cancel')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
