// src/admin/components/AddOrderModal.jsx — fully translated
import { useCallback, useMemo, useState } from 'react';
import {
  HiXMark, HiPlus, HiCheck, HiExclamationTriangle,
  HiArrowTrendingUp, HiCurrencyDollar, HiShoppingBag,
} from 'react-icons/hi2';

const USD_TO_SYP = 12000;
const fmtSYP = (usd) =>
  `${new Intl.NumberFormat('en-US').format(Math.round(usd * USD_TO_SYP))} ل.س`;

function today() { return new Date().toISOString().slice(0, 10); }

function generateId() {
  return `GZ-M-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2,5).toUpperCase()}`;
}

function OrderLine({ line, products, onUpdate, onRemove, showRemove, ta }) {
  const product = products.find(p => p.id === line.productId);
  const profit  = product ? (product.price - (product.costPrice || 0)) * line.qty : 0;

  return (
    <div className="grid grid-cols-12 gap-2 items-start">
      <div className="col-span-6">
        <select
          value={line.productId || ''}
          onChange={e => onUpdate('productId', Number(e.target.value))}
          className="input-field text-sm py-2"
        >
          <option value="">{ta('addOrder.selectProduct')}</option>
          {products.map(p => (
            <option key={p.id} value={p.id}>{p.title} (${p.price})</option>
          ))}
        </select>
      </div>
      <div className="col-span-2">
        <input
          type="number" min="1"
          value={line.qty}
          onChange={e => onUpdate('qty', Math.max(1, parseInt(e.target.value) || 1))}
          className="input-field text-sm py-2 text-center"
          placeholder={ta('addOrder.qty')}
        />
      </div>
      <div className="col-span-3 pt-2">
        {product ? (
          <div>
            <p className="text-xs font-bold text-slate-900 dark:text-white">{fmtSYP(product.price * line.qty)}</p>
            <p className={`text-[10px] font-semibold flex items-center gap-0.5 ${profit >= 0 ? 'text-green-600' : 'text-red-500'}`}>
              <HiArrowTrendingUp className="w-2.5 h-2.5" />{fmtSYP(profit)}
            </p>
          </div>
        ) : <span className="text-xs text-slate-400">—</span>}
      </div>
      <div className="col-span-1 pt-1.5">
        {showRemove && (
          <button onClick={onRemove} className="p-1 rounded-lg text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors">
            <HiXMark className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </div>
  );
}

export function AddOrderModal({ open, onClose, onAdd, products, ta }) {
  const [customerName, setCustomerName] = useState('');
  const [date,         setDate]         = useState(today());
  const [lines, setLines] = useState([{ productId: null, qty: 1 }]);
  const [errors, setErrors] = useState({});

  const resetForm = useCallback(() => {
    setCustomerName(''); setDate(today());
    setLines([{ productId: null, qty: 1 }]); setErrors({});
  }, []);

  const handleClose = useCallback(() => { resetForm(); onClose(); }, [resetForm, onClose]);

  const updateLine = useCallback((idx, field, value) => {
    setLines(prev => prev.map((l, i) => i === idx ? { ...l, [field]: value } : l));
    setErrors(prev => ({ ...prev, lines: undefined }));
  }, []);

  const addLine    = useCallback(() => setLines(prev => [...prev, { productId: null, qty: 1 }]), []);
  const removeLine = useCallback((idx) => setLines(prev => prev.filter((_, i) => i !== idx)), []);

  const { total, profit, capital, items } = useMemo(() => {
    let total = 0, profit = 0, capital = 0;
    const items = [];
    for (const line of lines) {
      const p = products.find(x => x.id === line.productId);
      if (!p) continue;
      const cost = p.costPrice || 0;
      total   += p.price * line.qty;
      profit  += (p.price - cost) * line.qty;
      capital += cost * line.qty;
      items.push({ title: p.title, price: p.price, costPrice: cost, quantity: line.qty, productId: p.id });
    }
    return { total, profit, capital, items };
  }, [lines, products]);

  const handleSubmit = useCallback(() => {
    const errs = {};
    if (!customerName.trim()) errs.name  = ta('addOrder.nameRequired');
    if (items.length === 0)   errs.lines = ta('addOrder.addOneProduct');
    if (Object.keys(errs).length) { setErrors(errs); return; }

    onAdd({
      orderId:  generateId(),
      date:     new Date(date + 'T12:00:00').toISOString(),
      customer: { name: customerName.trim(), phone: '', address: '', city: '', mapsLink: '' },
      items, total, profit, capital, source: 'manual',
    });

    resetForm(); onClose();
  }, [customerName, date, items, total, profit, capital, onAdd, onClose, resetForm, ta]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[120] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={handleClose} aria-hidden="true" />
      <div className="relative w-full max-w-lg card animate-scale-in flex flex-col max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800 shrink-0">
          <div>
            <h2 className="font-bold text-slate-900 dark:text-white">{ta('addOrder.title')}</h2>
            <p className="text-xs text-slate-400 mt-0.5">{ta('addOrder.subtitle')}</p>
          </div>
          <button onClick={handleClose} className="btn-ghost p-2"><HiXMark className="w-4 h-4" /></button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5 uppercase tracking-wide">
                {ta('addOrder.customerName')}
              </label>
              <input
                type="text" value={customerName}
                onChange={e => { setCustomerName(e.target.value); setErrors(p => ({ ...p, name: undefined })); }}
                className={`input-field text-sm ${errors.name ? 'border-red-400' : ''}`}
                placeholder={ta('addOrder.customerPH')}
              />
              {errors.name && (
                <p className="mt-1 text-xs text-red-500 flex items-center gap-1">
                  <HiExclamationTriangle className="w-3 h-3" />{errors.name}
                </p>
              )}
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5 uppercase tracking-wide">
                {ta('addOrder.date')}
              </label>
              <input type="date" value={date} onChange={e => setDate(e.target.value)} className="input-field text-sm" />
            </div>
          </div>

          {/* Products */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wide">
                {ta('addOrder.product')} *
              </label>
              <button onClick={addLine} className="flex items-center gap-1 text-xs font-semibold text-brand-600 dark:text-brand-400 hover:text-brand-700 transition-colors">
                <HiPlus className="w-3.5 h-3.5" /> {ta('addOrder.addProduct')}
              </button>
            </div>
            <div className="grid grid-cols-12 gap-2 mb-1">
              <p className="col-span-6 text-[10px] text-slate-400 uppercase tracking-wide font-semibold">{ta('addOrder.product')}</p>
              <p className="col-span-2 text-[10px] text-slate-400 uppercase tracking-wide font-semibold text-center">{ta('addOrder.qty')}</p>
              <p className="col-span-3 text-[10px] text-slate-400 uppercase tracking-wide font-semibold">{ta('addOrder.subtotal')}</p>
            </div>
            <div className="space-y-2">
              {lines.map((line, idx) => (
                <OrderLine key={idx} line={line} products={products}
                  onUpdate={(field, val) => updateLine(idx, field, val)}
                  onRemove={() => removeLine(idx)}
                  showRemove={lines.length > 1}
                  ta={ta}
                />
              ))}
            </div>
            {errors.lines && (
              <p className="mt-2 text-xs text-red-500 flex items-center gap-1">
                <HiExclamationTriangle className="w-3 h-3" />{errors.lines}
              </p>
            )}
          </div>

          {/* Summary */}
          {items.length > 0 && (
            <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/60 p-4 space-y-2">
              <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-3">
                {ta('addOrder.orderSummary')}
              </p>
              <div className="grid grid-cols-3 gap-3">
                {[
                  { icon: HiCurrencyDollar, val: fmtSYP(total),   label: ta('addOrder.revenue'), cls: 'text-brand-600 dark:text-brand-400', bg: 'bg-brand-50 dark:bg-brand-900/30' },
                  { icon: HiArrowTrendingUp, val: fmtSYP(profit),  label: ta('addOrder.profit'),  cls: 'text-green-600 dark:text-green-400', bg: 'bg-green-50 dark:bg-green-900/30' },
                  { icon: HiShoppingBag,    val: fmtSYP(capital), label: ta('addOrder.capital'), cls: 'text-amber-600 dark:text-amber-400', bg: 'bg-amber-50 dark:bg-amber-900/30' },
                ].map(({ icon: Icon, val, label, cls, bg }) => (
                  <div key={label} className="text-center">
                    <div className={`w-8 h-8 rounded-xl flex items-center justify-center mx-auto mb-1 ${bg}`}>
                      <Icon className={`w-4 h-4 ${cls}`} />
                    </div>
                    <p className="text-[10px] text-slate-400 uppercase tracking-wide">{label}</p>
                    <p className={`text-sm font-black ${cls}`}>{val}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-slate-100 dark:border-slate-800 flex gap-3 shrink-0">
          <button onClick={handleSubmit} className="btn-primary flex-1 justify-center py-2.5">
            <HiCheck className="w-4 h-4" /> {ta('addOrder.saveOrder')}
          </button>
          <button onClick={handleClose} className="btn-secondary px-5">
            {ta('addOrder.cancel')}
          </button>
        </div>
      </div>
    </div>
  );
}
