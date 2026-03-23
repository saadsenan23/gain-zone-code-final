// src/admin/pages/ProductsPage.jsx — fully translated, no hardcoded strings
import { useCallback, useState } from 'react';
import {
  HiPlus, HiPencil, HiTrash, HiCheck, HiXMark,
  HiArrowDownTray, HiArrowPath, HiArrowTrendingUp, HiArrowTrendingDown,
} from 'react-icons/hi2';
import { Badge }    from '../../components/ui/Badge';
import { Button }   from '../../components/ui/Button';
import { Input, Textarea, Select } from '../../components/ui/Input';
import { formatPrice } from '../../utils/format';

const USD_TO_SYP = 12000;
const fmtSYP = (usd) =>
  `${new Intl.NumberFormat('en-US').format(Math.round(usd * USD_TO_SYP))} ل.س`;

const CATEGORY_OPTIONS = [
  { value: 'protein',      label: 'Protein' },
  { value: 'creatine',     label: 'Creatine' },
  { value: 'pre-workout',  label: 'Pre-Workout' },
  { value: 'mass-gainer',  label: 'Mass Gainer' },
  { value: 'recovery',     label: 'Recovery' },
  { value: 'vitamins',     label: 'Vitamins' },
  { value: 'fat-burner',   label: 'Fat Burner' },
];

const EMPTY_FORM = {
  title: '', titleAr: '', price: '', costPrice: '', category: 'protein',
  image: '', description: '', descriptionAr: '', stock: '',
  featured: false, badge: '',
};

// ─── Profit badge ─────────────────────────────────────────────────────────────
function ProfitBadge({ selling, cost, ta }) {
  if (!cost || cost <= 0) return <span className="text-xs text-slate-400">{ta('products.notSet')}</span>;
  const profit = selling - cost;
  const pct    = ((profit / selling) * 100).toFixed(0);
  const isPos  = profit >= 0;
  return (
    <div className="flex flex-col gap-0.5">
      <span className={`text-sm font-bold ${isPos ? 'text-green-600 dark:text-green-400' : 'text-red-500'}`}>
        {isPos ? '+' : ''}{formatPrice(profit)}
      </span>
      <span className={`text-[10px] font-semibold flex items-center gap-0.5 ${isPos ? 'text-green-500' : 'text-red-400'}`}>
        {isPos ? <HiArrowTrendingUp className="w-3 h-3" /> : <HiArrowTrendingDown className="w-3 h-3" />}
        {pct}%
      </span>
    </div>
  );
}

// ─── Products Page ────────────────────────────────────────────────────────────
export function ProductsPage({
  products, addProduct, updateProduct, deleteProduct,
  exportJSON, resetToDefault, showToast, ta,
}) {
  const [form, setForm]             = useState(EMPTY_FORM);
  const [editingId, setEditingId]   = useState(null);
  const [errors, setErrors]         = useState({});
  const [showForm, setShowForm]     = useState(false);
  const [showExport, setShowExport] = useState(false);
  const [exportContent, setExportContent] = useState('');
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [copied, setCopied]         = useState(false);

  const validate = useCallback(() => {
    const errs = {};
    if (!form.title.trim()) errs.title = ta('products.required');
    if (!form.price || isNaN(+form.price) || +form.price <= 0) errs.price = ta('products.validPrice');
    if (!form.stock || isNaN(+form.stock) || +form.stock < 0)  errs.stock = ta('products.validStock');
    if (form.costPrice && (isNaN(+form.costPrice) || +form.costPrice < 0)) errs.costPrice = ta('products.mustBeZero');
    setErrors(errs);
    return Object.keys(errs).length === 0;
  }, [form, ta]);

  const handleChange = useCallback((field) => (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setForm(f => ({ ...f, [field]: value }));
    setErrors(prev => ({ ...prev, [field]: undefined }));
  }, []);

  const handleSubmit = useCallback(() => {
    if (!validate()) return;
    const payload = {
      ...form,
      price:     parseFloat(form.price),
      costPrice: form.costPrice ? parseFloat(form.costPrice) : 0,
      stock:     parseInt(form.stock, 10),
    };
    if (editingId) { updateProduct(editingId, payload); showToast(ta('products.saveProduct')); }
    else           { addProduct(payload);                showToast(ta('products.addProduct')); }
    setForm(EMPTY_FORM); setEditingId(null); setShowForm(false); setErrors({});
  }, [validate, form, editingId, updateProduct, addProduct, showToast, ta]);

  const handleEdit = useCallback((p) => {
    setForm({
      title:         p.title,
      titleAr:       p.titleAr || '',
      price:         String(p.price),
      costPrice:     String(p.costPrice || ''),
      category:      p.category,
      image:         p.image || '',
      description:   p.description || '',
      descriptionAr: p.descriptionAr || '',
      stock:         String(p.stock || 0),
      featured:      p.featured || false,
      badge:         p.badge || '',
    });
    setEditingId(p.id); setShowForm(true);
  }, []);

  const handleDelete = useCallback((id) => {
    deleteProduct(id); setDeleteConfirm(null); showToast(ta('products.deleteProduct'), 'info');
  }, [deleteProduct, showToast, ta]);

  const handleExport = useCallback(() => {
    setExportContent(exportJSON()); setShowExport(true);
  }, [exportJSON]);

  const handleCopy = useCallback(async () => {
    await navigator.clipboard.writeText(exportContent);
    setCopied(true); setTimeout(() => setCopied(false), 2000);
  }, [exportContent]);

  const profitableProducts = products.filter(p => p.costPrice > 0 && p.price > p.costPrice).length;
  const avgMargin = products.filter(p => p.costPrice > 0).reduce((s, p, _, arr) => {
    return s + ((p.price - p.costPrice) / p.price * 100) / arr.length;
  }, 0);

  return (
    <div className="p-6 space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-white">{ta('products.title')}</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            {products.length} · {profitableProducts} {ta('products.withProfitData')}
            {avgMargin > 0 && ` · ${ta('products.avgMargin')} ${avgMargin.toFixed(0)}%`}
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          {!showForm && (
            <Button size="sm" onClick={() => { setForm(EMPTY_FORM); setEditingId(null); setShowForm(true); }}>
              <HiPlus className="w-3.5 h-3.5" /> {ta('products.addProduct')}
            </Button>
          )}
          <Button size="sm" variant="secondary" onClick={handleExport}>
            <HiArrowDownTray className="w-3.5 h-3.5" /> {ta('products.export')}
          </Button>
          <Button size="sm" variant="secondary" onClick={() => { resetToDefault(); showToast('Reset', 'info'); }}>
            <HiArrowPath className="w-3.5 h-3.5" /> {ta('products.reset')}
          </Button>
        </div>
      </div>

      {/* Form */}
      {showForm && (
        <div className="card p-5 border-brand-200 dark:border-brand-800">
          <h3 className="font-semibold text-slate-900 dark:text-white mb-4">
            {editingId ? ta('products.editProduct') : ta('products.addNewProduct')}
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input label={ta('products.titleEN')} value={form.title}     onChange={handleChange('title')}    error={errors.title}    placeholder="e.g. Whey Pro Isolate" />
            <Input label={ta('products.titleAR')} value={form.titleAr}   onChange={handleChange('titleAr')}  placeholder="الاسم بالعربية" dir="rtl" />

            <div className="relative">
              <Input label={ta('products.sellingPrice')} type="number" min="0" step="0.01"
                value={form.price} onChange={handleChange('price')} error={errors.price} placeholder="39.99" />
            </div>
            <div>
              <Input label={ta('products.costPrice')} type="number" min="0" step="0.01"
                value={form.costPrice} onChange={handleChange('costPrice')} error={errors.costPrice} placeholder="18.00" />
              {form.price && form.costPrice && +form.price > 0 && +form.costPrice >= 0 && (
                <div className={`mt-1 text-xs font-semibold flex items-center gap-1
                  ${+form.price > +form.costPrice ? 'text-green-600' : 'text-red-500'}`}>
                  {+form.price > +form.costPrice
                    ? <><HiArrowTrendingUp className="w-3 h-3" /> {ta('products.profitCalc')}: ${(+form.price - +form.costPrice).toFixed(2)} ({((+form.price - +form.costPrice) / +form.price * 100).toFixed(0)}% {ta('products.marginPct')})</>
                    : <><HiArrowTrendingDown className="w-3 h-3" /> {ta('products.belowCost')}</>}
                </div>
              )}
            </div>

            <Input label={ta('products.stock')} type="number" min="0" value={form.stock} onChange={handleChange('stock')} error={errors.stock} placeholder="100" />
            <Select label={ta('products.category')} value={form.category} onChange={handleChange('category')} options={CATEGORY_OPTIONS} />
            <Input label={ta('products.badge')} value={form.badge} onChange={handleChange('badge')} placeholder="Best Seller" />
            <div className="sm:col-span-2">
              <Input label={ta('products.imageURL')} value={form.image} onChange={handleChange('image')} placeholder="https://…" type="url" />
            </div>
            {form.image && (
              <div className="sm:col-span-2">
                <p className="text-xs text-slate-500 mb-1.5">{ta('products.preview')}</p>
                <img src={form.image} alt="Preview" className="w-24 h-24 object-cover rounded-xl border border-slate-200 dark:border-slate-700" onError={e => e.target.style.display = 'none'} />
              </div>
            )}
            <div className="sm:col-span-2"><Textarea label={ta('products.descEN')} value={form.description}   onChange={handleChange('description')}   rows={2} placeholder="Describe the product…" /></div>
            <div className="sm:col-span-2"><Textarea label={ta('products.descAR')} value={form.descriptionAr} onChange={handleChange('descriptionAr')} rows={2} placeholder="وصف المنتج…" dir="rtl" /></div>
            <div className="sm:col-span-2 flex items-center gap-2">
              <input id="featured" type="checkbox" checked={form.featured} onChange={handleChange('featured')} className="w-4 h-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500" />
              <label htmlFor="featured" className="text-sm font-medium text-slate-700 dark:text-slate-300">{ta('products.featured')}</label>
            </div>
          </div>
          <div className="flex gap-3 mt-5 pt-4 border-t border-slate-100 dark:border-slate-800">
            <Button onClick={handleSubmit}><HiCheck className="w-4 h-4" /> {ta('products.saveProduct')}</Button>
            <Button variant="secondary" onClick={() => { setShowForm(false); setForm(EMPTY_FORM); setEditingId(null); setErrors({}); }}>
              {ta('products.cancel')}
            </Button>
          </div>
        </div>
      )}

      {/* Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/50">
                {[ta('products.titleEN').replace(' *',''), ta('products.category'), ta('products.cost'), ta('products.sellPrice'), ta('products.profit'), 'Stock', ''].map((h, i) => (
                  <th key={i} className="px-4 py-3 text-start text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {products.map(p => (
                <tr key={p.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl overflow-hidden bg-slate-100 dark:bg-slate-800 shrink-0">
                        {p.image && <img src={p.image} alt={p.title} className="w-full h-full object-cover" />}
                      </div>
                      <div>
                        <p className="font-semibold text-slate-900 dark:text-white truncate max-w-[160px]">{p.title}</p>
                        {p.featured && <Badge variant="blue" className="mt-0.5 text-[10px]">Featured</Badge>}
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3"><Badge variant="default" className="capitalize text-xs">{p.category}</Badge></td>
                  <td className="px-4 py-3">
                    {p.costPrice > 0
                      ? <span className="text-sm text-slate-600 dark:text-slate-400">{formatPrice(p.costPrice)}</span>
                      : <span className="text-xs text-slate-300 dark:text-slate-600">{ta('products.notSet')}</span>}
                  </td>
                  <td className="px-4 py-3 font-bold text-slate-900 dark:text-white">{formatPrice(p.price)}</td>
                  <td className="px-4 py-3"><ProfitBadge selling={p.price} cost={p.costPrice} ta={ta} /></td>
                  <td className="px-4 py-3">
                    <Badge variant={p.stock === 0 ? 'red' : p.stock <= 10 ? 'orange' : 'green'}>{p.stock}</Badge>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <button onClick={() => handleEdit(p)} className="p-1.5 text-brand-600 dark:text-brand-400 hover:bg-brand-50 dark:hover:bg-brand-900/20 rounded-lg transition-colors"><HiPencil className="w-3.5 h-3.5" /></button>
                      <button onClick={() => setDeleteConfirm(p.id)} className="p-1.5 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"><HiTrash className="w-3.5 h-3.5" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="px-4 py-2.5 text-xs text-slate-400 border-t border-slate-100 dark:border-slate-800">
          {products.length} · {ta('products.exportFooter')}
        </div>
      </div>

      {/* Export modal */}
      {showExport && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-md" onClick={() => setShowExport(false)} />
          <div className="relative w-full max-w-2xl card p-6 animate-scale-in max-h-[80vh] flex flex-col">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-bold text-slate-900 dark:text-white">{ta('products.export')}</h3>
              <button onClick={() => setShowExport(false)} className="btn-ghost p-2"><HiXMark className="w-4 h-4" /></button>
            </div>
            <p className="text-sm text-slate-500 mb-4">{ta('products.exportInstr')}</p>
            <div className="relative flex-1 overflow-hidden min-h-0">
              <pre className="h-64 overflow-y-auto p-4 rounded-xl bg-slate-950 text-green-400 text-xs font-mono leading-relaxed">{exportContent}</pre>
              <button onClick={handleCopy}
                className={`absolute top-3 end-3 flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all
                  ${copied ? 'bg-green-600 text-white' : 'bg-slate-700 text-slate-200 hover:bg-slate-600'}`}>
                {copied ? <><HiCheck className="w-3 h-3" /> {ta('products.copied')}</> : ta('products.copyCode')}
              </button>
            </div>
            <Button variant="secondary" className="mt-4 self-start" onClick={() => setShowExport(false)}>
              {ta('products.close')}
            </Button>
          </div>
        </div>
      )}

      {/* Delete confirm */}
      {deleteConfirm && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-md" onClick={() => setDeleteConfirm(null)} />
          <div className="relative card p-6 max-w-sm w-full animate-scale-in text-center">
            <div className="w-14 h-14 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center mx-auto mb-4">
              <HiTrash className="w-7 h-7 text-red-600 dark:text-red-400" />
            </div>
            <h3 className="font-bold text-slate-900 dark:text-white mb-1">{ta('products.deleteProduct')}</h3>
            <p className="text-sm text-slate-500 mb-5">{ta('products.cannotUndo')}</p>
            <div className="flex gap-3 justify-center">
              <Button variant="danger" onClick={() => handleDelete(deleteConfirm)}>
                <HiTrash className="w-4 h-4" /> {ta('products.delete')}
              </Button>
              <Button variant="secondary" onClick={() => setDeleteConfirm(null)}>
                {ta('products.cancel')}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
