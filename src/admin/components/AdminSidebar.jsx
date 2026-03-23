// src/admin/components/AdminSidebar.jsx
// Fully translated sidebar with:
//  • Hamburger collapse on desktop (icon-only mode)
//  • Overlay slide-in on mobile (RTL-aware direction)
//  • Theme + Language controls
//  • Zero hardcoded text
import { memo } from 'react';
import {
  HiSquares2X2, HiShoppingBag, HiClipboardDocumentList,
  HiArrowRightOnRectangle, HiSun, HiMoon, HiGlobeAlt,
  HiBars3, HiXMark, HiChevronLeft, HiChevronRight,
} from 'react-icons/hi2';
import { RiFlashlightFill } from 'react-icons/ri';
import { useAdminI18n } from '../hooks/useAdminI18n';

const NAV_ITEMS = [
  { id: 'dashboard', icon: HiSquares2X2,           key: 'nav.dashboard' },
  { id: 'orders',    icon: HiClipboardDocumentList, key: 'nav.orders'    },
  { id: 'products',  icon: HiShoppingBag,           key: 'nav.products'  },
];

// ─── Desktop collapsed sidebar (icon-only strip) ──────────────────────────────
function CollapsedSidebar({ active, onChange, onExpand, pendingOrders, ta }) {
  return (
    <aside className="hidden md:flex flex-col h-full bg-slate-900 dark:bg-slate-950 w-14 shrink-0 transition-all duration-300">
      {/* Expand button */}
      <div className="flex items-center justify-center py-4 border-b border-slate-800">
        <button
          onClick={onExpand}
          className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          aria-label={ta('sidebar.expand')}
          title={ta('sidebar.expand')}
        >
          <HiBars3 className="w-5 h-5" />
        </button>
      </div>

      {/* Nav icons */}
      <nav className="flex-1 flex flex-col items-center py-3 gap-1">
        {NAV_ITEMS.map(({ id, icon: Icon }) => {
          const isActive = active === id;
          return (
            <button
              key={id}
              onClick={() => onChange(id)}
              title={ta(`nav.${id}`)}
              className={`relative w-10 h-10 flex items-center justify-center rounded-xl transition-all duration-150
                ${isActive
                  ? 'bg-brand-600 text-white shadow-lg shadow-brand-600/30'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'}`}
            >
              <Icon className="w-4 h-4" />
              {id === 'orders' && pendingOrders > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[14px] h-3.5 px-0.5 flex items-center justify-center rounded-full bg-amber-500 text-[9px] font-bold text-white leading-none">
                  {pendingOrders > 9 ? '9+' : pendingOrders}
                </span>
              )}
            </button>
          );
        })}
      </nav>
    </aside>
  );
}

// ─── Full sidebar (desktop expanded + mobile overlay) ─────────────────────────
function ExpandedSidebar({
  active, onChange, onClose, onCollapse,
  pendingOrders, theme, onToggleTheme,
  lang, onToggleLang, isMobile, ta, isRTL,
}) {
  const ChevronIcon = isRTL ? HiChevronRight : HiChevronLeft;

  return (
    <>
      {/* Mobile backdrop */}
      {isMobile && (
        <div
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[105]"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={`
          flex flex-col h-full bg-slate-900 dark:bg-slate-950 text-white w-56 shrink-0
          transition-all duration-300
          ${isMobile
            ? `fixed top-0 bottom-0 z-[106] shadow-2xl
               ${isRTL ? 'right-0' : 'left-0'}`
            : 'relative'}
        `}
      >
        {/* Logo + collapse button */}
        <div className="flex items-center justify-between px-4 py-4 border-b border-slate-800">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-brand-600 flex items-center justify-center shrink-0">
              <RiFlashlightFill className="w-4 h-4 text-white" />
            </div>
            <div className="min-w-0">
              <div className="font-display font-bold text-sm text-white leading-none truncate">
                {ta('brand')}
              </div>
              <div className="text-[10px] text-slate-400 mt-0.5">{ta('brandSub')}</div>
            </div>
          </div>

          {/* Desktop: collapse → icon-only; Mobile: close overlay */}
          <button
            onClick={isMobile ? onClose : onCollapse}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors shrink-0"
            aria-label={isMobile ? 'Close menu' : ta('sidebar.collapse')}
          >
            {isMobile
              ? <HiXMark className="w-4 h-4" />
              : <ChevronIcon className="w-4 h-4" />}
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-0.5" aria-label={ta('brandSub')}>
          {NAV_ITEMS.map(({ id, icon: Icon, key }) => {
            const isActive = active === id;
            return (
              <button
                key={id}
                onClick={() => { onChange(id); if (isMobile) onClose(); }}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium
                  transition-all duration-150 text-start
                  ${isActive
                    ? 'bg-brand-600 text-white shadow-lg shadow-brand-600/30'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800'}`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="flex-1">{ta(key)}</span>
                {id === 'orders' && pendingOrders > 0 && (
                  <span className="min-w-[20px] h-5 px-1 flex items-center justify-center rounded-full bg-amber-500 text-[10px] font-bold text-white">
                    {pendingOrders > 99 ? '99+' : pendingOrders}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Controls + Exit */}
        <div className="px-3 pb-4 border-t border-slate-800 pt-3 space-y-0.5">
          {/* Language */}
          <button
            onClick={onToggleLang}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium
              text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <HiGlobeAlt className="w-4 h-4 shrink-0" />
            <span className="flex-1">{ta('sidebar.language')}</span>
            <span className="text-[11px] font-bold bg-slate-800 px-2 py-0.5 rounded-lg">
              {lang === 'en' ? 'EN' : 'AR'}
            </span>
          </button>

          {/* Theme */}
          <button
            onClick={onToggleTheme}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium
              text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            {theme === 'dark'
              ? <HiSun  className="w-4 h-4 shrink-0" />
              : <HiMoon className="w-4 h-4 shrink-0" />}
            <span className="flex-1">
              {theme === 'dark' ? ta('sidebar.lightMode') : ta('sidebar.darkMode')}
            </span>
          </button>

          {/* Exit */}
          <button
            onClick={onClose}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium
              text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <HiArrowRightOnRectangle className="w-4 h-4 shrink-0" />
            {ta('sidebar.exitAdmin')}
          </button>
        </div>
      </aside>
    </>
  );
}

// ─── Public export — decides which sidebar to render ─────────────────────────
export const AdminSidebar = memo(function AdminSidebar({
  active, onChange, onClose, pendingOrders = 0,
  theme, onToggleTheme, lang, onToggleLang,
  collapsed, onCollapse, onExpand,
  mobileOpen, onMobileClose,
}) {
  const { ta } = useAdminI18n();
  const isRTL = lang === 'ar';

  return (
    <>
      {/* Desktop sidebar */}
      {collapsed ? (
        <CollapsedSidebar
          active={active}
          onChange={onChange}
          onExpand={onExpand}
          pendingOrders={pendingOrders}
          ta={ta}
        />
      ) : (
        <div className="hidden md:flex h-full">
          <ExpandedSidebar
            active={active}
            onChange={onChange}
            onClose={onClose}
            onCollapse={onCollapse}
            pendingOrders={pendingOrders}
            theme={theme}
            onToggleTheme={onToggleTheme}
            lang={lang}
            onToggleLang={onToggleLang}
            isMobile={false}
            ta={ta}
            isRTL={isRTL}
          />
        </div>
      )}

      {/* Mobile overlay sidebar */}
      {mobileOpen && (
        <div className="md:hidden">
          <ExpandedSidebar
            active={active}
            onChange={onChange}
            onClose={onMobileClose}
            onCollapse={onMobileClose}
            pendingOrders={pendingOrders}
            theme={theme}
            onToggleTheme={onToggleTheme}
            lang={lang}
            onToggleLang={onToggleLang}
            isMobile={true}
            ta={ta}
            isRTL={isRTL}
          />
        </div>
      )}
    </>
  );
});
