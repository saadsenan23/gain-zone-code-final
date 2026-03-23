// src/admin/pages/DashboardPage.jsx
import { useState } from 'react';
import {
  HiShoppingBag, HiCurrencyDollar, HiClipboardDocumentList,
  HiArrowTrendingUp, HiClock, HiPlus, HiArrowDownTray,
  HiCalendarDays, HiChartBarSquare,
} from 'react-icons/hi2';
import { StatCard }      from '../components/StatCard';
import { MiniChart }     from '../components/MiniChart';
import { LineChart }     from '../components/LineChart';
import { AddOrderModal } from '../components/AddOrderModal';
import { exportOrdersJSON } from '../data/ordersStore';

const USD_TO_SYP = 12000;
const fmtSYP = (usd) => {
  const syp = Math.round(usd * USD_TO_SYP);
  if (syp >= 1_000_000) return `${(syp / 1_000_000).toFixed(2)}M ل.س`;
  if (syp >= 1_000)     return `${(syp / 1_000).toFixed(0)}K ل.س`;
  return `${syp} ل.س`;
};

const fmtFull = (usd) =>
  `${new Intl.NumberFormat('en-US').format(Math.round(usd * USD_TO_SYP))} ل.س`;

function ChartCard({ title, subtitle, children }) {
  return (
    <div className="card p-5">
      <div className="mb-3">
        <h3 className="font-bold text-slate-900 dark:text-white text-sm">{title}</h3>
        {subtitle && <p className="text-xs text-slate-400 mt-0.5">{subtitle}</p>}
      </div>
      {children}
    </div>
  );
}

function GrowthBadge({ pct }) {
  const up = pct >= 0;
  return (
    <span className={`inline-flex items-center gap-0.5 text-xs font-bold px-2 py-0.5 rounded-full
      ${up ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
           : 'bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400'}`}>
      {up ? '↑' : '↓'} {Math.abs(pct)}%
    </span>
  );
}

export function DashboardPage({ orders, products, onAddOrder, ta, lang }) {
  const [showAddModal, setShowAddModal] = useState(false);
  const [chartView,    setChartView]    = useState('weekly'); // 'weekly' | 'monthly'

  // ── Analytics computed from hook (passed via orders prop) ─────────────────
  // We recompute here so DashboardPage is self-contained and testable
  const {
    monthRevenue, monthProfit, monthCapital, monthCount,
    weekRevenue, weekCount, weekGrowth,
    totalRevenue, totalProfit, totalCapital,
    avgWeeklyRevenue, avgMonthlyRevenue,
    daily7, daily30, monthly6,
  } = (() => {
    // inline computation matching ordersStore.computeAnalytics
    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const sunday = (d) => { const x = new Date(d); x.setDate(x.getDate() - x.getDay()); x.setHours(0,0,0,0); return x; };
    const weekStart  = sunday(now);
    const prevWeekStart = new Date(weekStart); prevWeekStart.setDate(prevWeekStart.getDate() - 7);

    const monthOrders   = orders.filter(o => new Date(o.date) >= monthStart);
    const weekOrders    = orders.filter(o => new Date(o.date) >= weekStart);
    const prevWeekOrders = orders.filter(o => { const d = new Date(o.date); return d >= prevWeekStart && d < weekStart; });

    const monthRevenue = monthOrders.reduce((s,o) => s+(o.total||0),0);
    const monthProfit  = monthOrders.reduce((s,o) => s+(o.profit||0),0);
    const monthCapital = monthOrders.reduce((s,o) => s+(o.capital||0),0);
    const monthCount   = monthOrders.length;
    const weekRevenue  = weekOrders.reduce((s,o) => s+(o.total||0),0);
    const weekCount    = weekOrders.length;
    const prevWeekRev  = prevWeekOrders.reduce((s,o) => s+(o.total||0),0);
    const weekGrowth   = prevWeekRev === 0 ? (weekRevenue > 0 ? 100 : 0) : Math.round(((weekRevenue-prevWeekRev)/prevWeekRev)*100);

    const totalRevenue = orders.reduce((s,o) => s+(o.total||0),0);
    const totalProfit  = orders.reduce((s,o) => s+(o.profit||0),0);
    const totalCapital = orders.reduce((s,o) => s+(o.capital||0),0);

    const distinctWeeks  = Math.max(new Set(orders.map(o => { const d=new Date(o.date); const ws=sunday(d); return ws.toISOString().slice(0,10); })).size, 1);
    const distinctMonths = Math.max(new Set(orders.map(o => o.date?.slice(0,7))).size, 1);
    const avgWeeklyRevenue  = totalRevenue / distinctWeeks;
    const avgMonthlyRevenue = totalRevenue / distinctMonths;

    const daily7 = [], daily30 = [];
    for (let i=29;i>=0;i--) {
      const d=new Date(now); d.setDate(d.getDate()-i);
      const ds=d.toISOString().slice(0,10);
      const dayO=orders.filter(o=>o.date?.slice(0,10)===ds);
      const entry={
        date:ds,
        label: i===0?'Today':i===1?'Yest':d.toLocaleDateString('en',{month:'numeric',day:'numeric'}),
        value: dayO.reduce((s,o)=>s+(o.total||0),0),
        profit: dayO.reduce((s,o)=>s+(o.profit||0),0),
        orders: dayO.length,
      };
      daily30.push(entry);
      if (i<7) daily7.push(entry);
    }

    const monthly6=[];
    for(let i=5;i>=0;i--){
      const d=new Date(now.getFullYear(),now.getMonth()-i,1);
      const key=d.toISOString().slice(0,7);
      const mo=orders.filter(o=>o.date?.slice(0,7)===key);
      monthly6.push({
        label:d.toLocaleDateString('en',{month:'short'}),
        value:mo.reduce((s,o)=>s+(o.total||0),0),
        profit:mo.reduce((s,o)=>s+(o.profit||0),0),
        orders:mo.length,
      });
    }

    return { monthRevenue,monthProfit,monthCapital,monthCount,weekRevenue,weekCount,weekGrowth,totalRevenue,totalProfit,totalCapital,avgWeeklyRevenue,avgMonthlyRevenue,daily7,daily30,monthly6 };
  })();

  const recentOrders = [...orders]
    .sort((a,b) => new Date(b.date) - new Date(a.date))
    .slice(0, 6);

  const handleExport = () => {
    const json = exportOrdersJSON();
    const blob = new Blob([json], { type: 'application/json' });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a');
    a.href = url; a.download = `gain-zone-orders-${new Date().toISOString().slice(0,10)}.json`;
    a.click(); URL.revokeObjectURL(url);
  };

  const chartData  = chartView === 'weekly' ? daily7 : monthly6;
  const chartLabel = chartView === 'weekly' ? 'Last 7 Days' : 'Last 6 Months';

  return (
    <div className="p-6 space-y-6">
      {/* ── Header ── */}
      <div className="flex items-start justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-white">Dashboard</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            {new Date().toLocaleDateString('en', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handleExport}
            className="btn-secondary text-xs py-2 px-3 gap-1.5"
          >
            <HiArrowDownTray className="w-3.5 h-3.5" /> Export Orders
          </button>
          <button
            onClick={() => setShowAddModal(true)}
            className="btn-primary text-xs py-2 px-4 gap-1.5"
          >
            <HiPlus className="w-3.5 h-3.5" /> Add Order
          </button>
        </div>
      </div>

      {/* ── Monthly KPIs ── */}
      <div>
        <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3 flex items-center gap-1.5">
          <HiCalendarDays className="w-3.5 h-3.5" /> This Month
        </p>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title={ta('dashboard.monthlyRevenue')}
            value={fmtSYP(monthRevenue)}
            sub={`${monthCount} ${ta('dashboard.ordersCount')}`}
            icon={<HiCurrencyDollar className="w-5 h-5" />}
            accent="blue"
          />
          <StatCard
            title={ta('dashboard.monthlyProfit')}
            value={fmtSYP(monthProfit)}
            sub={monthRevenue > 0 ? `${((monthProfit/monthRevenue)*100).toFixed(0)}% margin` : 'No data'}
            icon={<HiArrowTrendingUp className="w-5 h-5" />}
            accent="green"
          />
          <StatCard
            title={ta('dashboard.capitalUsed')}
            value={fmtSYP(monthCapital)}
            sub={ta('dashboard.costOfGoods')}
            icon={<HiShoppingBag className="w-5 h-5" />}
            accent="amber"
          />
          <StatCard
            title={ta('dashboard.monthlyOrders')}
            value={monthCount}
            sub={`↑${weekCount} ${ta('dashboard.thisWeek')}`}
            icon={<HiClipboardDocumentList className="w-5 h-5" />}
            accent="purple"
          />
        </div>
      </div>

      {/* ── Weekly + Averages ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title={ta('dashboard.weeklyRevenue')}
          value={fmtSYP(weekRevenue)}
          sub={`${weekCount} ${ta('dashboard.ordersCount')}`}
          icon={<HiChartBarSquare className="w-5 h-5" />}
          accent="blue"
          trend={orders.length > 0 ? { value: `${Math.abs(weekGrowth)}%`, up: weekGrowth >= 0 } : undefined}
        />
        <StatCard
          title={ta('dashboard.avgWeeklyRev')}
          value={fmtSYP(avgWeeklyRevenue)}
          sub={ta('dashboard.historicalAvg')}
          icon={<HiCurrencyDollar className="w-5 h-5" />}
          accent="green"
        />
        <StatCard
          title={ta('dashboard.avgMonthlyRev')}
          value={fmtSYP(avgMonthlyRevenue)}
          sub="Historical average"
          icon={<HiCurrencyDollar className="w-5 h-5" />}
          accent="purple"
        />
        <StatCard
          title={ta('dashboard.totalProfit')}
          value={fmtSYP(totalProfit)}
          sub={`${ta('dashboard.capitalLabel')}: ${fmtSYP(totalCapital)}`}
          icon={<HiArrowTrendingUp className="w-5 h-5" />}
          accent="rose"
        />
      </div>

      {/* ── Charts ── */}
      <div className="card p-5">
        <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
          <div>
            <h3 className="font-bold text-slate-900 dark:text-white text-sm">
              {ta('dashboard.revenuePerf')} — {chartLabel}
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">Daily revenue in SYP</p>
          </div>
          {/* View toggle */}
          <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 rounded-xl p-1">
            {[{ k:'weekly',label:ta('dashboard.last7Days')},{ k:'monthly',label:ta('dashboard.last6Months')}].map(v => (
              <button
                key={v.k}
                onClick={() => setChartView(v.k)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all
                  ${chartView === v.k
                    ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'}`}
              >
                {v.label}
              </button>
            ))}
          </div>
        </div>
        <LineChart
          data={chartData}
          color="#2563eb"
          height={160}
          formatValue={(v) => fmtSYP(v)}
          emptyText={ta('dashboard.noOrders2')}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Orders count bar chart */}
        <ChartCard title={ta('dashboard.ordersLast7')} subtitle={ta('dashboard.dailyOrderCount')}>
          <MiniChart
            data={daily7.map(d => ({ label: d.label, value: d.orders }))}
            color="#2563eb"
            height={130}
            emptyText={ta('dashboard.noData')}
          />
        </ChartCard>

        {/* Profit line chart */}
        <ChartCard title={ta('dashboard.profitLast7')} subtitle={ta('dashboard.dailyProfitSYP')}>
          <LineChart
            data={daily7.map(d => ({ label: d.label, value: d.profit }))}
            color="#16a34a"
            height={130}
            formatValue={(v) => fmtSYP(v)}
            emptyText={ta('dashboard.noProfit')}
          />
        </ChartCard>
      </div>

      {/* ── Recent Orders ── */}
      <div className="card overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <h3 className="font-bold text-slate-900 dark:text-white text-sm">Recent Orders</h3>
          <span className="text-xs text-slate-400">{orders.length} {ta('dashboard.total')}</span>
        </div>
        {recentOrders.length === 0 ? (
          <div className="px-5 py-10 text-center text-sm text-slate-400">
            <HiClock className="w-8 h-8 mx-auto mb-2 opacity-40" />
            No orders yet. Use ta('dashboard.addOrder') or complete a purchase from the store.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/50">
                  {[ta('dashboard.customer'),ta('dashboard.date'),ta('dashboard.revenue'),ta('dashboard.profit'),ta('dashboard.status')].map(h => (
                    <th key={h} className="px-4 py-2.5 text-start text-[10px] font-bold uppercase tracking-wider text-slate-400">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {recentOrders.map(order => (
                  <tr key={order.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors">
                    <td className="px-4 py-2.5">
                      <p className="font-semibold text-slate-900 dark:text-white text-xs truncate max-w-[120px]">
                        {order.customer?.name || '—'}
                      </p>
                      <p className="text-[10px] text-slate-400">{order.id}</p>
                    </td>
                    <td className="px-4 py-2.5 text-xs text-slate-500 whitespace-nowrap">
                      {new Date(order.date).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-2.5 text-xs font-bold text-slate-900 dark:text-white whitespace-nowrap">
                      {fmtFull(order.total)}
                    </td>
                    <td className="px-4 py-2.5">
                      <span className={`text-xs font-bold ${(order.profit||0) >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-500'}`}>
                        {fmtFull(order.profit || 0)}
                      </span>
                    </td>
                    <td className="px-4 py-2.5">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide
                        ${order.status === 'delivered'
                          ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                          : 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400'}`}>
                        {order.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add Order Modal */}
      <AddOrderModal
        open={showAddModal}
        onClose={() => setShowAddModal(false)}
        onAdd={onAddOrder}
        products={products}
        ta={ta}
      />
    </div>
  );
}