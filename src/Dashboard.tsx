import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Activity, ArrowRight, Bell, Bot, BrainCircuit, Briefcase, Building2, CheckCircle2,
  Database, FileText, Globe, LayoutDashboard, LogOut, Menu, Package,
  Scale, Search, ShieldAlert, ShieldCheck, Ship, Sliders, Sparkles,
  Wallet, X
} from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip } from 'recharts';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { db } from './firebase';
import { useAuth } from './AuthContext';
import VerificationCenter from './components/VerificationCenter';
import RFQManager from './components/RFQManager';
import TradeRoom from './components/TradeRoom';
import LanguageSwitcher from './LanguageSwitcher';
import ThemeSwitcher from './ThemeSwitcher';
import {
  AIDemandIntakeModule,
  AITradeCopilotModule,
  DecisionMeshModule,
  DocumentsVaultModule,
  GuardrailsAlertsModule,
  LegalProfileModule,
  LogisticsCenterModule,
  MarketIntelligenceModule,
  QuoteIntelligenceModule,
  TradeFinanceModule,
  TradeMemoryFabricModule,
} from './components/os/TradeOSModules';
import { getVerificationLevel, isVerifiedTier, LIFECYCLE_STAGES } from './data/tradevanceData';

const MINI_CHART = [
  { m: 'Jul', idx: 62 },
  { m: 'Aug', idx: 68 },
  { m: 'Sep', idx: 71 },
  { m: 'Oct', idx: 79 },
  { m: 'Nov', idx: 84 },
  { m: 'Dec', idx: 88 },
];

export default function Dashboard() {
  const { currentUser, userData, logout } = useAuth();
  const navigate = useNavigate();
  const [activeView, setActiveView] = useState('Command Center');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [stats, setStats] = useState({ rfqCount: 0, quoteCount: 0, roomCount: 0 });
  const [recentRfqs, setRecentRfqs] = useState<any[]>([]);

  const isSeller = userData?.role === 'Seller';
  const isOperator = userData?.role === 'Operator';
  const verified = isVerifiedTier(userData?.verificationStatus);
  const tierLevel = getVerificationLevel(userData?.verificationStatus);

  useEffect(() => {
    async function hydrateStats() {
      if (!currentUser || !userData) return;
      try {
        const rfqQuery = isSeller
          ? query(collection(db, 'rfqs'), where('status', '==', 'Published'))
          : isOperator
            ? query(collection(db, 'rfqs'))
            : query(collection(db, 'rfqs'), where('buyerId', '==', currentUser.uid));

        const rfqSnap = await getDocs(rfqQuery);
        const rfqs = rfqSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
        setRecentRfqs(rfqs.slice(0, 5));

        let roomCount = 0;
        try {
          const roomSnap = await getDocs(
            isOperator
              ? query(collection(db, 'trade_rooms'))
              : query(collection(db, 'trade_rooms'), where(isSeller ? 'sellerId' : 'buyerId', '==', currentUser.uid))
          );
          roomCount = roomSnap.size;
        } catch {
          roomCount = 0;
        }

        let quoteCount = 0;
        if (isSeller) {
          try {
            const qSnap = await getDocs(query(collection(db, 'quotes'), where('sellerId', '==', currentUser.uid)));
            quoteCount = qSnap.size;
          } catch {
            quoteCount = 0;
          }
        }

        setStats({ rfqCount: rfqs.length, quoteCount, roomCount });
      } catch (err) {
        console.warn('Dashboard telemetry load:', err);
      }
    }
    hydrateStats();
  }, [currentUser, userData, isSeller, isOperator, activeView]);

  const navGroups = [
    {
      title: 'Command',
      items: [
        { id: 'Command Center', label: 'Command Center', icon: LayoutDashboard },
        { id: 'AI Demand Intake', label: isSeller ? 'Eligible Demand AI' : 'AI Demand Intake', icon: Sparkles },
        { id: 'AI Trade Copilot', label: 'AI Trade Copilot', icon: Bot },
      ],
    },
    {
      title: 'Origination & Deals',
      items: [
        { id: 'RFQ & Quotes', label: isSeller ? 'RFQ Responses' : 'RFQ & Quotes', icon: FileText },
        { id: 'Quote Intelligence', label: 'Quote Intelligence', icon: Scale },
        { id: 'Decision Mesh', label: 'Decision Mesh', icon: Sliders },
        { id: 'Trade Room', label: 'Trade Room', icon: Briefcase },
      ],
    },
    {
      title: 'Execution & Logistics',
      items: [
        { id: 'Logistics & 3D Load', label: 'Logistics & 3D Load', icon: Ship },
        { id: 'Trade Finance', label: 'Trade Finance', icon: Wallet },
        { id: 'Documents Vault', label: 'Documents Vault', icon: Package },
      ],
    },
    {
      title: 'Intelligence & Trust',
      items: [
        { id: 'Market Intelligence', label: 'Market Intelligence', icon: Activity },
        { id: 'Guardrails & Alerts', label: 'Guardrails & Alerts', icon: ShieldAlert },
        { id: 'Data Fabric & Memory', label: 'Data Fabric & Memory', icon: Database },
      ],
    },
    {
      title: 'Organization',
      items: [
        { id: 'Verification', label: 'Trust & Verification', icon: ShieldCheck },
        { id: 'Profile & Legal', label: 'Profile & Legal', icon: Building2 },
      ],
    },
  ];

  const handleGlobalSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.toLowerCase().trim();
    if (!q) return;
    if (q.includes('rfq') || q.includes('tender')) setActiveView('RFQ & Quotes');
    else if (q.includes('quote') || q.includes('landed') || q.includes('cost')) setActiveView('Quote Intelligence');
    else if (q.includes('3d') || q.includes('container') || q.includes('freight') || q.includes('ship')) setActiveView('Logistics & 3D Load');
    else if (q.includes('verif') || q.includes('kyb') || q.includes('kyc')) setActiveView('Verification');
    else if (q.includes('room') || q.includes('contract')) setActiveView('Trade Room');
    else if (q.includes('finance') || q.includes('xendit') || q.includes('lc') || q.includes('dlc')) setActiveView('Trade Finance');
    else if (q.includes('doc') || q.includes('bill') || q.includes('coa')) setActiveView('Documents Vault');
    else if (q.includes('market') || q.includes('price')) setActiveView('Market Intelligence');
    else if (q.includes('decision')) setActiveView('Decision Mesh');
    else setActiveView('AI Trade Copilot');
    setSearchQuery('');
  };

  const go = (view: string) => {
    setActiveView(view);
    setMobileMenuOpen(false);
  };

  return (
    <div className="flex min-h-screen bg-[#f6f7f9] dark:bg-[#05080f] text-slate-900 dark:text-[#eef2f6] font-sans">
      {/* SIDEBAR */}
      <aside className={`fixed inset-y-0 left-0 z-50 w-68 lg:w-72 bg-white dark:bg-[#080e19] border-r border-slate-200 dark:border-white/[0.08] flex flex-col transform transition-transform duration-300 lg:translate-x-0 lg:sticky lg:top-0 lg:h-screen shrink-0 ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="px-5 h-16 flex items-center justify-between border-b border-slate-200 dark:border-white/[0.08] shrink-0">
          <button onClick={() => go('Command Center')} className="flex items-center gap-3 text-left">
            <img src="/logo.png" alt="Tradevance" className="w-9 h-9 object-contain" />
            <div>
              <div className="font-display font-bold text-base tracking-wide leading-none">TRADEVANCE</div>
              <div className="text-[9px] font-mono uppercase tracking-[0.2em] text-gold-500 dark:text-gold-400 mt-0.5">
                {userData?.role || 'Buyer'} Trade OS
              </div>
            </div>
          </button>
          <button onClick={() => setMobileMenuOpen(false)} className="lg:hidden text-slate-400 hover:text-white">
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto custom-scrollbar p-3 space-y-5">
          {navGroups.map((group) => (
            <div key={group.title}>
              <div className="text-[10px] font-mono font-semibold uppercase tracking-[0.16em] text-slate-400 px-3 mb-1.5">
                {group.title}
              </div>
              <div className="space-y-0.5">
                {group.items.map((item) => {
                  const active = activeView === item.id;
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      onClick={() => go(item.id)}
                      className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium transition-all ${
                        active
                          ? 'bg-gold-400/15 text-gold-700 dark:text-gold-200 font-semibold border border-gold-400/30'
                          : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/[0.04] hover:text-slate-900 dark:hover:text-white border border-transparent'
                      }`}
                    >
                      <Icon size={15} className={active ? 'text-gold-500 dark:text-gold-300' : 'text-slate-400'} />
                      <span className="truncate">{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}

          {isOperator && (
            <button
              onClick={() => navigate('/admin/dashboard')}
              className="w-full flex items-center justify-center gap-2 rounded-xl border border-rose-500/35 bg-rose-500/10 py-2.5 text-xs font-bold text-rose-500 hover:bg-rose-500/20 transition"
            >
              <ShieldAlert size={14} /> Open Operator Console
            </button>
          )}
        </div>

        {/* Verification Tier Footer Card */}
        <div className="p-3 border-t border-slate-200 dark:border-white/[0.08] shrink-0">
          <button
            onClick={() => go('Verification')}
            className="w-full text-left rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/[0.03] p-3 hover:border-gold-400/40 transition"
          >
            <div className="flex items-center justify-between text-[10px] font-mono uppercase text-slate-400">
              <span>Trust Ladder</span>
              <span className={verified ? 'text-emerald-500 font-bold' : 'text-amber-500 font-bold'}>
                {tierLevel}/4
              </span>
            </div>
            <div className="text-xs font-bold mt-1 flex items-center gap-1.5">
              <ShieldCheck size={14} className={verified ? 'text-emerald-500' : 'text-gold-400'} />
              {userData?.verificationStatus || 'Unverified'}
            </div>
            <div className="mt-2 h-1 rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden">
              <div className="h-full bg-gold-400 rounded-full transition-all" style={{ width: `${Math.max(10, tierLevel * 25)}%` }} />
            </div>
          </button>
        </div>
      </aside>

      {mobileMenuOpen && (
        <div className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden" onClick={() => setMobileMenuOpen(false)} />
      )}

      {/* MAIN AREA */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* TOP BAR */}
        <header className="sticky top-0 z-30 h-16 tv-glass border-b border-slate-200 dark:border-white/[0.08] px-4 md:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <button onClick={() => setMobileMenuOpen(true)} className="lg:hidden p-2 rounded-lg border border-slate-200 dark:border-white/10">
              <Menu size={18} />
            </button>
            <form onSubmit={handleGlobalSearch} className="hidden sm:flex items-center flex-1 max-w-md rounded-xl border border-slate-200 dark:border-white/10 bg-white/70 dark:bg-[#0c1524] px-3 py-2 focus-within:border-gold-400/60 transition">
              <Search size={15} className="text-slate-400 mr-2 shrink-0" />
              <input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Jump to RFQ, 3D Load, Quote, LC, KYB..."
                className="bg-transparent border-none outline-none w-full text-xs text-slate-900 dark:text-white placeholder:text-slate-400"
              />
            </form>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-4 shrink-0">
            <ThemeSwitcher />
            <LanguageSwitcher />
            <button
              onClick={() => go('Guardrails & Alerts')}
              className="relative p-2 rounded-lg border border-slate-200 dark:border-white/10 text-slate-500 hover:text-gold-400 transition"
              title="Predictive Alerts"
            >
              <Bell size={16} />
              <span className="absolute top-1.5 right-1.5 h-1.5 w-1.5 rounded-full bg-gold-400" />
            </button>
            <div className="flex items-center gap-2.5 pl-3 border-l border-slate-200 dark:border-white/10">
              <div className="text-right hidden md:block">
                <div className="text-xs font-bold leading-none">{userData?.name || 'User'}</div>
                <div className="text-[10px] text-slate-500 truncate max-w-[140px] mt-0.5">{userData?.company}</div>
              </div>
              <div className="w-8 h-8 rounded-full bg-gold-400/20 border border-gold-400/40 flex items-center justify-center text-xs font-mono font-bold text-gold-600 dark:text-gold-200 uppercase">
                {userData?.name?.slice(0, 2) || 'TV'}
              </div>
              <button
                onClick={async () => { await logout(); navigate('/'); }}
                className="p-2 text-slate-400 hover:text-rose-500 transition"
                title="Sign out"
              >
                <LogOut size={16} />
              </button>
            </div>
          </div>
        </header>

        {/* WORKSPACE BODY */}
        <main className="flex-1 p-4 md:p-6 lg:p-8 max-w-[1600px] w-full mx-auto">
          {activeView === 'Command Center' && (
            <div className="space-y-6 tv-enter">
              {/* Greeting Banner */}
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div>
                  <div className="inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-[0.2em] text-gold-500 dark:text-gold-400 mb-1">
                    <Globe size={12} /> {userData?.role} Command Center · {userData?.country || 'Global'}
                  </div>
                  <h1 className="font-display text-2xl sm:text-3xl font-bold">
                    Welcome back, {userData?.name?.split(' ')[0] || 'Trader'}.
                  </h1>
                  <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
                    {isSeller
                      ? 'Monitor eligible buyer demand, respond with server-verified quotes, and govern Trade Room execution.'
                      : 'Structure industrial demand with AI, normalize landed-cost quotes, and orchestrate verified suppliers.'}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button onClick={() => go('AI Demand Intake')} className="tv-gold-btn rounded-xl px-4 py-2.5 text-xs inline-flex items-center gap-1.5">
                    <Sparkles size={14} /> {isSeller ? 'Discover Demand' : 'New AI Demand'}
                  </button>
                  <button onClick={() => go('Logistics & 3D Load')} className="rounded-xl border border-slate-300 dark:border-white/15 px-4 py-2.5 text-xs font-semibold hover:border-gold-400/50 transition inline-flex items-center gap-1.5">
                    <Ship size={14} /> 3D Load Optimizer
                  </button>
                </div>
              </div>

              {/* Onboarding / Verification nudge if unverified */}
              {!verified && (
                <div className="rounded-2xl border border-gold-400/35 bg-gradient-to-r from-gold-400/12 via-gold-400/5 to-transparent p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <div className="rounded-xl bg-gold-400/20 p-2 text-gold-500 dark:text-gold-300 shrink-0"><ShieldCheck size={18} /></div>
                    <div>
                      <div className="text-sm font-bold">Unlock live RFQ & Quote execution</div>
                      <div className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                        Your organization is currently <strong>{userData?.verificationStatus || 'Unverified'}</strong>. Complete Tier 1 (Registry Verified) to publish RFQs, submit quotes, and enter governed Trade Rooms.
                      </div>
                    </div>
                  </div>
                  <button onClick={() => go('Verification')} className="tv-gold-btn rounded-xl px-4 py-2 text-xs shrink-0">
                    Complete Verification →
                  </button>
                </div>
              )}

              {/* KPI Strip (Live Firestore counts + transparent status) */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  { label: isSeller ? 'Eligible Open RFQs' : 'My Active RFQs', value: String(stats.rfqCount), sub: 'Synced from Firestore', icon: FileText, color: 'text-gold-500 dark:text-gold-300' },
                  { label: isSeller ? 'Submitted Quotes' : 'Trade Rooms', value: String(isSeller ? stats.quoteCount : stats.roomCount), sub: 'Protected records', icon: Briefcase, color: 'text-sky-500 dark:text-sky-300' },
                  { label: 'Trust Tier Status', value: `Tier ${tierLevel} / 4`, sub: userData?.verificationStatus || 'Unverified', icon: ShieldCheck, color: verified ? 'text-emerald-500' : 'text-amber-500' },
                  { label: 'AI Readiness Index', value: '94 / 100', sub: 'Bounded human-gated AI', icon: BrainCircuit, color: 'text-emerald-500 dark:text-emerald-300' },
                ].map((k) => (
                  <div key={k.label} className="tv-card tv-card-hover p-5">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-mono uppercase tracking-wider text-slate-500">{k.label}</span>
                      <k.icon size={17} className={k.color} />
                    </div>
                    <div className="font-display text-2xl sm:text-3xl font-bold mt-2 tabular-nums">{k.value}</div>
                    <div className="text-[11px] text-slate-500 mt-1">{k.sub}</div>
                  </div>
                ))}
              </div>

              {/* Analytics + Quick Copilot Rail */}
              <div className="grid lg:grid-cols-12 gap-5">
                <div className="lg:col-span-8 tv-card p-5 flex flex-col">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h3 className="font-display font-bold text-base">Regional Corridor Demand Index</h3>
                      <p className="text-[11px] text-slate-500">Curated reference momentum · ID → SEA / India / Gulf / East Africa</p>
                    </div>
                    <button onClick={() => go('Market Intelligence')} className="text-xs font-semibold text-gold-500 hover:underline">
                      Full Intelligence →
                    </button>
                  </div>
                  <div className="h-56 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={MINI_CHART}>
                        <defs>
                          <linearGradient id="dashGold" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#d8b65c" stopOpacity={0.35} />
                            <stop offset="95%" stopColor="#d8b65c" stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <XAxis dataKey="m" stroke="#8b9bb4" fontSize={11} />
                        <YAxis stroke="#8b9bb4" fontSize={11} />
                        <Tooltip contentStyle={{ background: '#0a1220', border: '1px solid rgba(216,182,92,0.35)', borderRadius: 12, fontSize: 12 }} />
                        <Area type="monotone" dataKey="idx" stroke="#d8b65c" strokeWidth={2.5} fill="url(#dashGold)" />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="lg:col-span-4 tv-card p-5 flex flex-col justify-between border-gold-400/30">
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="flex items-center gap-2 font-display font-bold text-sm"><Bot size={16} className="text-gold-400" /> AI Trade Copilot</span>
                      <span className="text-[10px] font-mono text-emerald-500 bg-emerald-500/10 px-2 py-0.5 rounded-full">READY</span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-white/10 rounded-xl p-3.5">
                      Ready to parse your next commodity demand, compare FOB vs CIF landed economics, simulate 3D container loads, or guide verification steps.
                    </p>
                  </div>
                  <div className="mt-4 space-y-2">
                    {[
                      { label: 'Structure a new demand with AI', view: 'AI Demand Intake' },
                      { label: 'Normalize & compare supplier quotes', view: 'Quote Intelligence' },
                      { label: 'Optimize 20\'/40\' container load (3D)', view: 'Logistics & 3D Load' },
                      { label: 'Chat with AI Trade Copilot', view: 'AI Trade Copilot' },
                    ].map((a) => (
                      <button
                        key={a.label}
                        onClick={() => go(a.view)}
                        className="w-full flex items-center justify-between rounded-xl border border-slate-200 dark:border-white/10 px-3 py-2 text-xs font-medium hover:border-gold-400/50 hover:text-gold-600 dark:hover:text-gold-200 transition"
                      >
                        <span>{a.label}</span>
                        <ArrowRight size={13} />
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Recent Firestore RFQs + 15-Stage Quick Strip */}
              <div className="tv-card overflow-hidden">
                <div className="px-5 py-4 border-b border-slate-200 dark:border-white/10 flex items-center justify-between">
                  <h3 className="font-display font-bold text-base">{isSeller ? 'Open Published RFQs' : 'Your Recent RFQs'}</h3>
                  <button onClick={() => go('RFQ & Quotes')} className="text-xs font-semibold text-gold-500 hover:underline">Manage All →</button>
                </div>
                {recentRfqs.length === 0 ? (
                  <div className="p-8 text-center">
                    <p className="text-sm text-slate-500 mb-3">
                      {isSeller ? 'No published RFQs match yet. Ensure your profile & verification are complete.' : 'No RFQs created yet. Start with AI Demand Intake or create a structured RFQ.'}
                    </p>
                    <button onClick={() => go(isSeller ? 'Verification' : 'AI Demand Intake')} className="tv-gold-btn rounded-xl px-4 py-2 text-xs">
                      {isSeller ? 'Review Verification' : 'Launch AI Demand Intake'}
                    </button>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs text-left">
                      <thead className="bg-slate-50 dark:bg-white/[0.03] font-mono uppercase text-slate-500 border-b border-slate-200 dark:border-white/10">
                        <tr>
                          <th className="px-5 py-3">Commodity</th>
                          <th className="px-5 py-3">Quantity</th>
                          <th className="px-5 py-3">Incoterm</th>
                          <th className="px-5 py-3">Destination</th>
                          <th className="px-5 py-3">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200 dark:divide-white/[0.06]">
                        {recentRfqs.map((r) => (
                          <tr key={r.id} className="hover:bg-slate-50 dark:hover:bg-white/[0.02] cursor-pointer" onClick={() => go('RFQ & Quotes')}>
                            <td className="px-5 py-3 font-semibold">{r.commodity || 'Commodity'}</td>
                            <td className="px-5 py-3 font-mono">{r.quantity || '—'}</td>
                            <td className="px-5 py-3 font-mono text-gold-500">{r.incoterm || 'CIF'}</td>
                            <td className="px-5 py-3">{r.destination || '—'}</td>
                            <td className="px-5 py-3"><span className="rounded-full bg-emerald-500/15 text-emerald-500 px-2.5 py-0.5 text-[10px] font-mono font-bold">{r.status || 'Published'}</span></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              {/* Compact 15-Stage Pipeline Ribbon */}
              <div className="tv-card p-4">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-[11px] font-mono uppercase tracking-wider text-slate-500">15-Stage Governed Trade Lifecycle</span>
                  <span className="text-[11px] text-emerald-500 flex items-center gap-1"><CheckCircle2 size={12} /> Human approval gates active</span>
                </div>
                <div className="flex gap-1.5 overflow-x-auto custom-scrollbar pb-1">
                  {LIFECYCLE_STAGES.map((st, idx) => (
                    <div key={st.id} className={`shrink-0 rounded-lg border px-2.5 py-1.5 text-[10px] ${idx < 3 ? 'border-gold-400/40 bg-gold-400/10 text-gold-700 dark:text-gold-200' : 'border-slate-200 dark:border-white/10 text-slate-500'}`}>
                      <span className="font-mono font-bold mr-1">{st.id}</span>{st.name}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeView === 'AI Demand Intake' && <AIDemandIntakeModule onNavigate={go} />}
          {activeView === 'AI Trade Copilot' && <AITradeCopilotModule onNavigate={go} />}
          {activeView === 'RFQ & Quotes' && <RFQManager />}
          {activeView === 'Quote Intelligence' && <QuoteIntelligenceModule />}
          {activeView === 'Decision Mesh' && <DecisionMeshModule />}
          {activeView === 'Trade Room' && <TradeRoom />}
          {activeView === 'Logistics & 3D Load' && <LogisticsCenterModule />}
          {activeView === 'Trade Finance' && <TradeFinanceModule />}
          {activeView === 'Documents Vault' && <DocumentsVaultModule />}
          {activeView === 'Market Intelligence' && <MarketIntelligenceModule />}
          {activeView === 'Guardrails & Alerts' && <GuardrailsAlertsModule />}
          {activeView === 'Data Fabric & Memory' && <TradeMemoryFabricModule />}
          {activeView === 'Verification' && <VerificationCenter />}
          {activeView === 'Profile & Legal' && <LegalProfileModule />}
        </main>
      </div>
    </div>
  );
}
