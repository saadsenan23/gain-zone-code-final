// src/components/admin/AdminPanel.jsx
// Auth logic is unchanged — only the post-login UI has been upgraded
// from a cramped modal to a full-screen SaaS dashboard.
import { useCallback, useRef, useState } from 'react';
import { HiLockClosed, HiUser, HiEye, HiEyeSlash,
         HiExclamationTriangle, HiShieldCheck, HiCheck, HiXMark,
         HiSquares2X2, HiClipboardDocumentList, HiShoppingBag,
         HiSun, HiMoon, HiGlobeAlt, HiBars3, HiCodeBracket } from 'react-icons/hi2';
import { RiFlashlightFill } from 'react-icons/ri';
import { useProducts }   from '../../context/ProductsContext';
import { useToast }      from '../../hooks/useToast';
import { useTheme }      from '../../context/ThemeContext';
import { useLang }       from '../../context/LanguageContext';
import { Toast }         from '../ui/Badge';
import { useAdminI18n }  from '../../admin/hooks/useAdminI18n';
import { exportOrdersJS } from '../../admin/data/ordersStore';

// Admin sub-pages
import { AdminSidebar }  from '../../admin/components/AdminSidebar';
import { DashboardPage } from '../../admin/pages/DashboardPage';
import { OrdersPage }    from '../../admin/pages/OrdersPage';
import { ProductsPage }  from '../../admin/pages/ProductsPage';
import { useOrders }     from '../../admin/hooks/useOrders';

// ─── Credentials (internal, never exposed in UI) ─────────────────────────────
const ADMIN_CREDENTIALS = {
  username: 'bogamer2006@gmail.com',
  password: '123qweasdzxc',
};
const VERIFICATION_CODE = '1357';

// ─── Step indicator ───────────────────────────────────────────────────────────
function StepIndicator({ step }) {
  return (
    <div className="flex items-center justify-center gap-2 mb-6">
      <div className="flex items-center gap-1.5">
        <div className={`w-2 h-2 rounded-full transition-colors duration-300 ${step === 1 ? 'bg-brand-600' : 'bg-green-500'}`} />
        <span className={`text-[11px] font-semibold transition-colors duration-300 ${step === 1 ? 'text-brand-600' : 'text-green-600 dark:text-green-400'}`}>
          {step === 1 ? 'Credentials' : 'Credentials ✓'}
        </span>
      </div>
      <div className={`w-8 h-px transition-colors duration-500 ${step === 2 ? 'bg-brand-400' : 'bg-slate-200 dark:bg-slate-700'}`} />
      <div className="flex items-center gap-1.5">
        <div className={`w-2 h-2 rounded-full transition-colors duration-300 ${step === 2 ? 'bg-brand-600 animate-pulse' : 'bg-slate-200 dark:bg-slate-700'}`} />
        <span className={`text-[11px] transition-colors duration-300 ${step === 2 ? 'font-semibold text-brand-600' : 'text-slate-400'}`}>
          Verification
        </span>
      </div>
    </div>
  );
}

// ─── Step 1: Credentials ──────────────────────────────────────────────────────
function CredentialsStep({ onSuccess }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass]   = useState(false);
  const [error, setError]         = useState('');
  const [shaking, setShaking]     = useState(false);
  const usernameRef = useRef(null);

  const handleSubmit = useCallback((e) => {
    e.preventDefault();
    if (username.trim() === ADMIN_CREDENTIALS.username && password === ADMIN_CREDENTIALS.password) {
      setError(''); onSuccess();
    } else {
      setError('Invalid credentials. Please try again.');
      setShaking(true);
      setTimeout(() => setShaking(false), 600);
      setPassword('');
      usernameRef.current?.focus();
    }
  }, [username, password, onSuccess]);

  return (
    <div className={shaking ? 'animate-[shake_0.5s_ease]' : ''}>
      <div className="flex flex-col items-center mb-7">
        <div className="w-14 h-14 rounded-2xl bg-brand-600 flex items-center justify-center mb-4 shadow-lg shadow-brand-600/30">
          <HiLockClosed className="w-7 h-7 text-white" />
        </div>
        <h2 className="font-display font-bold text-xl text-slate-900 dark:text-white">Admin Access</h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Sign in to continue</p>
      </div>
      <StepIndicator step={1} />
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Username</label>
          <div className="relative">
            <HiUser className="absolute inset-y-0 start-3 my-auto w-4 h-4 text-slate-400 pointer-events-none" />
            <input ref={usernameRef} type="text" value={username}
              onChange={e => { setUsername(e.target.value); setError(''); }}
              autoComplete="username" className="input-field ps-10" placeholder="Enter your username" autoFocus />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Password</label>
          <div className="relative">
            <HiLockClosed className="absolute inset-y-0 start-3 my-auto w-4 h-4 text-slate-400 pointer-events-none" />
            <input type={showPass ? 'text' : 'password'} value={password}
              onChange={e => { setPassword(e.target.value); setError(''); }}
              autoComplete="current-password" className="input-field ps-10 pe-10" placeholder="Enter your password" />
            <button type="button" onClick={() => setShowPass(v => !v)}
              className="absolute inset-y-0 end-3 my-auto p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors focus-visible:outline-none"
              aria-label={showPass ? 'Hide password' : 'Show password'}>
              {showPass ? <HiEyeSlash className="w-4 h-4" /> : <HiEye className="w-4 h-4" />}
            </button>
          </div>
        </div>
        {error && (
          <div className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 text-sm">
            <HiExclamationTriangle className="w-4 h-4 shrink-0" />{error}
          </div>
        )}
        <button type="submit" className="btn-primary w-full justify-center py-3 mt-2">
          <HiLockClosed className="w-4 h-4" /> Continue
        </button>
      </form>
    </div>
  );
}

// ─── Step 2: Verification Code ────────────────────────────────────────────────
function VerificationStep({ onSuccess, onBack }) {
  const [code, setCode]           = useState('');
  const [error, setError]         = useState('');
  const [shaking, setShaking]     = useState(false);
  const [verifying, setVerifying] = useState(false);
  const codeRef = useRef(null);

  const handleSubmit = useCallback(async (e) => {
    e.preventDefault();
    if (code.trim() === VERIFICATION_CODE) {
      setError(''); setVerifying(true);
      await new Promise(r => setTimeout(r, 500));
      onSuccess();
    } else {
      setError('Invalid verification code. Please try again.');
      setShaking(true);
      setTimeout(() => setShaking(false), 600);
      setCode(''); codeRef.current?.focus();
    }
  }, [code, onSuccess]);

  return (
    <div className={shaking ? 'animate-[shake_0.5s_ease]' : ''}>
      <div className="flex flex-col items-center mb-7">
        <div className="w-14 h-14 rounded-2xl bg-brand-600 flex items-center justify-center mb-4 shadow-lg shadow-brand-600/30 relative">
          <HiShieldCheck className="w-7 h-7 text-white" />
          <div className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-green-500 flex items-center justify-center shadow">
            <HiCheck className="w-3 h-3 text-white" />
          </div>
        </div>
        <h2 className="font-display font-bold text-xl text-slate-900 dark:text-white">Verification</h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Enter your verification code</p>
      </div>
      <StepIndicator step={2} />
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Verification Code</label>
          <div className="relative">
            <HiShieldCheck className="absolute inset-y-0 start-3 my-auto w-4 h-4 text-slate-400 pointer-events-none" />
            <input ref={codeRef} type="text" inputMode="numeric" value={code}
              onChange={e => { setCode(e.target.value.replace(/\D/g, '').slice(0, 6)); setError(''); }}
              className="input-field ps-10 tracking-[0.5em] font-mono text-center text-lg"
              placeholder="· · · ·" maxLength={6} autoFocus />
          </div>
        </div>
        {error && (
          <div className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 text-sm">
            <HiExclamationTriangle className="w-4 h-4 shrink-0" />{error}
          </div>
        )}
        <button type="submit" disabled={verifying} className="btn-primary w-full justify-center py-3 mt-2 disabled:opacity-70">
          {verifying
            ? <><svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" /></svg>Verifying…</>
            : <><HiShieldCheck className="w-4 h-4" />Verify &amp; Enter</>}
        </button>
        <button type="button" onClick={onBack}
          className="w-full text-center text-sm text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors py-1">
          ← Back to credentials
        </button>
      </form>
    </div>
  );
}

// ─── Login Gate ───────────────────────────────────────────────────────────────
function AdminLogin({ onSuccess, onClose }) {
  const [step, setStep] = useState(1);
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-md" onClick={onClose} aria-hidden="true" />
      <div className="relative w-full max-w-sm card p-8 animate-scale-in">
        <button onClick={onClose} className="absolute top-4 end-4 btn-ghost p-2" aria-label="Close">
          <HiXMark className="w-4 h-4" />
        </button>
        <div key={step} style={{ animation: 'fadeSlideIn 0.3s cubic-bezier(0.16,1,0.3,1) both' }}>
          {step === 1
            ? <CredentialsStep onSuccess={() => setStep(2)} />
            : <VerificationStep onSuccess={onSuccess} onBack={() => setStep(1)} />}
        </div>
      </div>
      <style>{`
        @keyframes shake { 0%,100%{transform:translateX(0)} 20%{transform:translateX(-8px)} 40%{transform:translateX(8px)} 60%{transform:translateX(-5px)} 80%{transform:translateX(5px)} }
        @keyframes fadeSlideIn { from{opacity:0;transform:translateY(10px)} to{opacity:1;transform:translateY(0)} }
      `}</style>
    </div>
  );
}

// ─── Full SaaS Dashboard (post-login) ─────────────────────────────────────────
function AdminDashboard({ onClose }) {
  const { products, addProduct, updateProduct, deleteProduct, exportJSON, resetToDefault } = useProducts();
  const { toast, showToast, dismissToast } = useToast();
  const { orders, toggleStatus, remove: removeOrder, pendingOrders, addOrder } = useOrders();
  const { theme, toggleTheme } = useTheme();
  const { lang, setLang, isRTL } = useLang();
  const { ta } = useAdminI18n();

  const [activePage,   setActivePage]   = useState('dashboard');
  const [collapsed,    setCollapsed]    = useState(false);   // desktop sidebar
  const [mobileOpen,   setMobileOpen]   = useState(false);   // mobile overlay
  const [copySuccess,  setCopySuccess]  = useState(false);

  const toggleLang = () => setLang(l => l === 'en' ? 'ar' : 'en');

  // ── Copy JS data to clipboard ──────────────────────────────────────────────
  const handleCopyJS = async () => {
    const js = exportOrdersJS();
    try {
      await navigator.clipboard.writeText(js);
      setCopySuccess(true);
      setTimeout(() => setCopySuccess(false), 2500);
    } catch {
      // Fallback for older browsers
      const el = document.createElement('textarea');
      el.value = js;
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      document.body.removeChild(el);
      setCopySuccess(true);
      setTimeout(() => setCopySuccess(false), 2500);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex flex-col bg-slate-100 dark:bg-slate-950"
      role="dialog" aria-modal="true" aria-label={ta('brandSub')}
      dir={isRTL ? 'rtl' : 'ltr'}
    >
      {/* ── Unified top header (all screen sizes) ── */}
      <header className="flex items-center justify-between px-4 py-3 bg-slate-900 dark:bg-slate-950 border-b border-slate-800 shrink-0 h-14">
        {/* Left: hamburger + brand */}
        <div className="flex items-center gap-3">
          {/* Hamburger: desktop toggles collapse, mobile toggles overlay */}
          <button
            onClick={() => {
              if (window.innerWidth >= 768) {
                setCollapsed(c => !c);
              } else {
                setMobileOpen(o => !o);
              }
            }}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            aria-label={collapsed ? ta('sidebar.expand') : ta('sidebar.collapse')}
          >
            <HiBars3 className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-brand-600 flex items-center justify-center">
              <RiFlashlightFill className="w-3.5 h-3.5 text-white" />
            </div>
            <span className="font-bold text-sm text-white hidden sm:block">
              {ta('brand')} · {ta(`nav.${activePage}`)}
            </span>
            <span className="font-bold text-sm text-white sm:hidden">
              {ta(`nav.${activePage}`)}
            </span>
          </div>
        </div>

        {/* Right: Copy JS + lang + theme + close */}
        <div className="flex items-center gap-1">
          {/* Copy JS button */}
          <button
            onClick={handleCopyJS}
            className={`hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all duration-200
              ${copySuccess
                ? 'bg-green-600 text-white'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white'}`}
            title={ta('dashboard.copyJS')}
          >
            {copySuccess
              ? <><HiCheck className="w-3.5 h-3.5" />{ta('dashboard.copied')}</>
              : <><HiCodeBracket className="w-3.5 h-3.5" />{ta('dashboard.copyJS')}</>}
          </button>

          {/* Language */}
          <button
            onClick={toggleLang}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors text-xs font-bold"
          >
            <HiGlobeAlt className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{lang === 'en' ? 'AR' : 'EN'}</span>
          </button>

          {/* Theme */}
          <button
            onClick={toggleTheme}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            {theme === 'dark' ? <HiSun className="w-4 h-4" /> : <HiMoon className="w-4 h-4" />}
          </button>

          {/* Close admin */}
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            aria-label={ta('sidebar.exitAdmin')}
          >
            <HiXMark className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* ── Main layout ── */}
      <div className="flex flex-1 overflow-hidden relative">
        {/* Sidebar */}
        <AdminSidebar
          active={activePage}
          onChange={setActivePage}
          onClose={onClose}
          pendingOrders={pendingOrders}
          theme={theme}
          onToggleTheme={toggleTheme}
          lang={lang}
          onToggleLang={toggleLang}
          collapsed={collapsed}
          onCollapse={() => setCollapsed(true)}
          onExpand={() => setCollapsed(false)}
          mobileOpen={mobileOpen}
          onMobileClose={() => setMobileOpen(false)}
        />

        {/* Scrollable content */}
        <main className="flex-1 overflow-y-auto min-w-0">
          {activePage === 'dashboard' && (
            <DashboardPage
              orders={orders}
              products={products}
              onAddOrder={addOrder}
              ta={ta}
              lang={lang}
            />
          )}
          {activePage === 'orders' && (
            <OrdersPage
              orders={orders}
              onToggleStatus={toggleStatus}
              onDelete={removeOrder}
              ta={ta}
            />
          )}
          {activePage === 'products' && (
            <ProductsPage
              products={products}
              addProduct={addProduct}
              updateProduct={updateProduct}
              deleteProduct={deleteProduct}
              exportJSON={exportJSON}
              resetToDefault={resetToDefault}
              showToast={showToast}
              ta={ta}
            />
          )}
        </main>
      </div>

      {/* ── Mobile bottom nav ── */}
      <nav className="md:hidden flex items-center bg-slate-900 border-t border-slate-800 shrink-0">
        {[
          { id: 'dashboard', Icon: HiSquares2X2 },
          { id: 'orders',    Icon: HiClipboardDocumentList },
          { id: 'products',  Icon: HiShoppingBag },
        ].map(({ id, Icon }) => (
          <button
            key={id}
            onClick={() => setActivePage(id)}
            className={`relative flex-1 flex flex-col items-center gap-1 py-2.5 text-[10px] font-semibold transition-colors
              ${activePage === id ? 'text-brand-400' : 'text-slate-500 hover:text-slate-300'}`}
          >
            <Icon className="w-5 h-5" />
            {ta(`nav.${id}`)}
            {id === 'orders' && pendingOrders > 0 && (
              <span className="absolute top-1.5 right-1/4 min-w-[16px] h-4 px-1 flex items-center justify-center rounded-full bg-amber-500 text-[9px] font-bold text-white">
                {pendingOrders}
              </span>
            )}
          </button>
        ))}
      </nav>

      {toast && <Toast message={toast.message} type={toast.type} onClose={dismissToast} />}
    </div>
  );
}

// ─── Public export ────────────────────────────────────────────────────────────
export function AdminPanel({ open, onClose }) {
  const [authenticated, setAuthenticated] = useState(false);

  const handleClose = useCallback(() => {
    setAuthenticated(false);
    onClose();
  }, [onClose]);

  if (!open) return null;
  if (!authenticated) return <AdminLogin onSuccess={() => setAuthenticated(true)} onClose={handleClose} />;
  return <AdminDashboard onClose={handleClose} />;
}
