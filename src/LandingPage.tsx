import React, { useEffect, useState, Suspense, lazy } from 'react';
import {
  ArrowRight, BrainCircuit, CheckCircle2, ChevronDown, Globe, Layers,
  Lock, Menu, Package, Scale, ShieldCheck, Ship, Sparkles, X,
  Building2, FileText, Cpu, Eye, Compass, AlertTriangle
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from './AuthContext';
import TradeGlobe3D from './components/three/TradeGlobe3D';
const ContainerLoad3D = lazy(() => import('./components/three/ContainerLoad3D'));
import LanguageSwitcher from './LanguageSwitcher';
import ThemeSwitcher from './ThemeSwitcher';
import {
  COMMODITY_UNIVERSE,
  COMPETITOR_MATRIX,
  LEGAL_DOCUMENTS,
  LIFECYCLE_STAGES,
  PORT_HUBS,
  PRICING_TIERS,
  PUBLIC_COUNTERPARTIES,
  TRADE_CORRIDORS,
  VERIFICATION_LADDER,
  parseTradeDemand,
  ParsedDemand,
  PortHub,
} from './data/tradevanceData';

const QUICK_PROMPTS = [
  '500 MT Caustic Soda pearls CIF Tanga Tanzania DLC',
  '200 MT Activated Carbon coconut shell FOB Tanjung Priok',
  '1000 MT Granular Sulphur 99.5% CFR Mombasa Kenya LC',
  '300 MT Used Cooking Oil ISCC CIF Rotterdam',
];

export default function LandingPage() {
  const navigate = useNavigate();
  const { currentUser, userData } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [demandInput, setDemandInput] = useState(QUICK_PROMPTS[0]);
  const [parsed, setParsed] = useState<ParsedDemand>(() => parseTradeDemand(QUICK_PROMPTS[0]));
  const [discoveryTab, setDiscoveryTab] = useState<'commodities' | 'network' | 'corridors'>('commodities');
  const [activeStage, setActiveStage] = useState(0);
  const [selectedHub, setSelectedHub] = useState<PortHub | null>(PORT_HUBS[0]);
  const [networkFilter, setNetworkFilter] = useState<'All' | 'Buyer' | 'Seller'>('All');

  useEffect(() => {
    if (currentUser && userData) {
      navigate(userData.role === 'Operator' ? '/admin/dashboard' : '/dashboard');
    }
  }, [currentUser, userData, navigate]);

  const handleParse = (text?: string) => {
    const query = text ?? demandInput;
    if (text) setDemandInput(text);
    setParsed(parseTradeDemand(query));
  };

  const scrollTo = (id: string) => {
    setMobileMenuOpen(false);
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="min-h-screen bg-[#f6f7f9] dark:bg-[#05080f] text-slate-900 dark:text-[#eef2f6] font-sans overflow-x-clip">
      {/* STICKY GLASS HEADER */}
      <header className="sticky top-0 z-40 tv-glass border-b border-slate-200/70 dark:border-white/[0.08]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 py-3 flex items-center justify-between gap-4">
          <button onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} className="flex items-center gap-3 shrink-0 group">
            <img src="/logo.png" alt="Tradevance Logo" className="w-11 h-11 md:w-12 md:h-12 object-contain drop-shadow-md transition-transform group-hover:scale-105" />
            <div className="text-left">
              <div className="font-display font-bold text-lg md:text-xl tracking-wide leading-none text-slate-900 dark:text-white">TRADEVANCE</div>
              <div className="text-[9px] font-mono tracking-[0.2em] uppercase text-gold-600 dark:text-gold-400 mt-0.5 hidden sm:block">Global Trade OS</div>
            </div>
          </button>

          <nav className="hidden lg:flex items-center gap-7 text-sm font-medium text-slate-600 dark:text-slate-300">
            <div className="relative group">
              <button className="flex items-center gap-1 py-2 hover:text-gold-500 dark:hover:text-gold-300 transition">
                Platform <ChevronDown size={14} className="transition-transform group-hover:rotate-180" />
              </button>
              <div className="absolute top-full left-0 mt-1 w-56 tv-glass rounded-xl shadow-2xl border border-slate-200 dark:border-white/10 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all p-2">
                <button onClick={() => scrollTo('discovery')} className="w-full text-left px-3 py-2 rounded-lg text-xs hover:bg-gold-400/10 hover:text-gold-500 dark:hover:text-gold-300">Public Discovery Layer</button>
                <button onClick={() => scrollTo('workflow')} className="w-full text-left px-3 py-2 rounded-lg text-xs hover:bg-gold-400/10 hover:text-gold-500 dark:hover:text-gold-300">15-Stage Trade Workflow</button>
                <button onClick={() => scrollTo('load3d')} className="w-full text-left px-3 py-2 rounded-lg text-xs hover:bg-gold-400/10 hover:text-gold-500 dark:hover:text-gold-300">3D Container Optimizer</button>
                <button onClick={() => navigate('/solutions/buyers')} className="w-full text-left px-3 py-2 rounded-lg text-xs hover:bg-gold-400/10 hover:text-gold-500 dark:hover:text-gold-300">Buyer Trade OS</button>
                <button onClick={() => navigate('/solutions/sellers')} className="w-full text-left px-3 py-2 rounded-lg text-xs hover:bg-gold-400/10 hover:text-gold-500 dark:hover:text-gold-300">Seller Trade OS</button>
              </div>
            </div>
            <button onClick={() => scrollTo('discovery')} className="hover:text-gold-500 dark:hover:text-gold-300 transition">Discovery</button>
            <button onClick={() => scrollTo('trust')} className="hover:text-gold-500 dark:hover:text-gold-300 transition">Trust & AI</button>
            <button onClick={() => scrollTo('compare')} className="hover:text-gold-500 dark:hover:text-gold-300 transition">Compare</button>
            <button onClick={() => scrollTo('pricing')} className="hover:text-gold-500 dark:hover:text-gold-300 transition">Pricing</button>
          </nav>

          <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
            <div className="hidden md:flex items-center gap-2">
              <ThemeSwitcher />
              <LanguageSwitcher />
            </div>
            <button
              onClick={() => navigate('/login')}
              className="hidden sm:inline-flex text-sm font-semibold text-slate-700 dark:text-slate-200 hover:text-gold-500 dark:hover:text-gold-300 px-3 py-2 transition"
            >
              Sign in
            </button>
            <button
              onClick={() => navigate('/login?mode=signup')}
              className="tv-gold-btn rounded-xl px-4 py-2.5 text-xs sm:text-sm inline-flex items-center gap-1.5"
            >
              <Lock size={13} /> Launch OS
            </button>
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden rounded-lg border border-slate-200 dark:border-white/15 p-2"
              aria-label="Open menu"
            >
              <Menu size={20} />
            </button>
          </div>
        </div>
      </header>

      {/* MOBILE DRAWER */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm lg:hidden flex justify-end">
          <div className="w-80 max-w-[85vw] h-full bg-white dark:bg-[#080e19] p-6 flex flex-col border-l border-slate-200 dark:border-white/10">
            <div className="flex items-center justify-between mb-6">
              <span className="font-display font-bold text-lg">TRADEVANCE</span>
              <button onClick={() => setMobileMenuOpen(false)} aria-label="Close menu"><X size={22} /></button>
            </div>
            <div className="flex flex-col gap-3 text-sm font-medium">
              <button onClick={() => scrollTo('discovery')} className="text-left py-2 border-b border-slate-100 dark:border-white/5">Public Discovery</button>
              <button onClick={() => scrollTo('workflow')} className="text-left py-2 border-b border-slate-100 dark:border-white/5">15-Stage Workflow</button>
              <button onClick={() => scrollTo('load3d')} className="text-left py-2 border-b border-slate-100 dark:border-white/5">3D Container Optimizer</button>
              <button onClick={() => scrollTo('compare')} className="text-left py-2 border-b border-slate-100 dark:border-white/5">Competitive Edge</button>
              <button onClick={() => scrollTo('trust')} className="text-left py-2 border-b border-slate-100 dark:border-white/5">Trust & AI Governance</button>
              <button onClick={() => scrollTo('pricing')} className="text-left py-2 border-b border-slate-100 dark:border-white/5">Pricing</button>
            </div>
            <div className="mt-6 flex items-center justify-between">
              <ThemeSwitcher />
              <LanguageSwitcher />
            </div>
            <div className="mt-auto space-y-2.5">
              <button onClick={() => navigate('/login')} className="w-full py-3 rounded-xl border border-slate-300 dark:border-white/15 font-semibold text-sm">Sign in</button>
              <button onClick={() => navigate('/login?mode=signup')} className="tv-gold-btn w-full py-3 rounded-xl text-sm">Create Account</button>
            </div>
          </div>
        </div>
      )}

      {/* HERO SECTION WITH CINEMATIC PORT BACKDROP & 3D INTERACTIVE GLOBE */}
      <section className="relative overflow-hidden border-b border-slate-200 dark:border-white/[0.08]">
        <img
          src="/assets/hero-port.webp"
          alt="Global deep-sea container port"
          className="absolute inset-0 w-full h-full object-cover opacity-15 dark:opacity-28 pointer-events-none"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#f6f7f9]/85 via-[#f6f7f9]/92 to-[#f6f7f9] dark:from-[#05080f]/80 dark:via-[#05080f]/85 dark:to-[#05080f] pointer-events-none" />
        <div className="absolute inset-0 tv-subtle-glow pointer-events-none" />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-14 lg:pt-14 lg:pb-20">
          <div className="grid lg:grid-cols-12 gap-10 lg:gap-8 items-center">
            {/* Left Copy + Live AI Demand Bar */}
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-gold-400/30 bg-gold-400/10 px-3.5 py-1.5 text-[11px] font-mono font-semibold uppercase tracking-wider text-gold-700 dark:text-gold-300">
                <BrainCircuit size={13} /> AI-Native Global Trade Operating System
              </div>

              <h1 className="font-display text-4xl sm:text-5xl xl:text-6xl font-bold leading-[1.06] tracking-[-0.03em] text-slate-900 dark:text-white">
                Global trade, intelligently orchestrated.
              </h1>

              <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 max-w-2xl leading-relaxed">
                Unify public discovery, 4-tier counterparty verification, AI demand structuring, landed-cost quote normalization, 3D container load optimization, and governed Trade Rooms — in one sovereign-grade OS.
              </p>

              {/* LIVE AI DEMAND INTAKE SANDBOX */}
              <div className="tv-card p-3 sm:p-4 shadow-xl border-gold-400/25 max-w-2xl">
                <div className="flex items-center justify-between text-[11px] font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                  <span className="flex items-center gap-1.5 text-gold-600 dark:text-gold-300 font-semibold">
                    <Sparkles size={13} /> Try AI Demand Intake (Read-Only Preview)
                  </span>
                  <span className="text-[10px]">Evidence-labeled output</span>
                </div>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={demandInput}
                    onChange={(e) => setDemandInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleParse()}
                    placeholder="Describe commodity, tonnage, Incoterm, port, payment..."
                    className="flex-1 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#070d18] px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:border-gold-400 focus:outline-none"
                  />
                  <button onClick={() => handleParse()} className="tv-gold-btn rounded-xl px-5 py-2.5 text-sm inline-flex items-center justify-center gap-1.5 shrink-0">
                    Parse & Match <ArrowRight size={14} />
                  </button>
                </div>
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {QUICK_PROMPTS.map((q) => (
                    <button
                      key={q}
                      onClick={() => handleParse(q)}
                      className="rounded-md border border-slate-200 dark:border-white/10 px-2 py-1 text-[10px] text-slate-600 dark:text-slate-400 hover:border-gold-400/40 hover:text-gold-600 dark:hover:text-gold-200 transition truncate max-w-[240px]"
                    >
                      {q}
                    </button>
                  ))}
                </div>

                {/* Live Parsed Output Card */}
                <div className="mt-3 pt-3 border-t border-slate-200 dark:border-white/10 grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                  <div className="rounded-lg bg-slate-50 dark:bg-white/[0.03] p-2">
                    <div className="text-[10px] font-mono text-slate-400">HS / COMMODITY</div>
                    <div className="font-semibold truncate mt-0.5">{parsed.commodity.split(' (')[0]}</div>
                    <div className="text-[10px] font-mono text-gold-500">HS {parsed.hsCode}</div>
                  </div>
                  <div className="rounded-lg bg-slate-50 dark:bg-white/[0.03] p-2">
                    <div className="text-[10px] font-mono text-slate-400">VOLUME / TERM</div>
                    <div className="font-semibold tabular-nums mt-0.5">{parsed.quantity.toLocaleString()} {parsed.unit}</div>
                    <div className="text-[10px] font-mono text-sky-400">{parsed.incoterm}</div>
                  </div>
                  <div className="rounded-lg bg-slate-50 dark:bg-white/[0.03] p-2">
                    <div className="text-[10px] font-mono text-slate-400">PORT / PAYMENT</div>
                    <div className="font-semibold truncate mt-0.5">{parsed.destination.split(',')[0]}</div>
                    <div className="text-[10px] text-slate-400 truncate">{parsed.payment}</div>
                  </div>
                  <div className="rounded-lg bg-slate-50 dark:bg-white/[0.03] p-2 flex flex-col justify-between">
                    <div className="text-[10px] font-mono text-slate-400">AI CONFIDENCE</div>
                    <div className="font-mono text-sm font-bold text-emerald-500 dark:text-emerald-400">{parsed.confidence}% · INFERENCE</div>
                    <button onClick={() => navigate('/login?mode=signup&role=Buyer')} className="text-[10px] font-semibold text-gold-600 dark:text-gold-300 text-left hover:underline whitespace-nowrap">
                      Launch RFQ →
                    </button>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  onClick={() => navigate('/login?mode=signup&role=Buyer')}
                  className="tv-gold-btn rounded-xl px-6 py-3.5 text-sm inline-flex items-center gap-2"
                >
                  Start as Buyer <ArrowRight size={16} />
                </button>
                <button
                  onClick={() => navigate('/login?mode=signup&role=Seller')}
                  className="rounded-xl border border-slate-300 dark:border-white/20 hover:border-gold-400/60 bg-white/60 dark:bg-white/5 px-6 py-3.5 text-sm font-semibold transition inline-flex items-center gap-2"
                >
                  Join as Seller
                </button>
                <button
                  onClick={() => scrollTo('discovery')}
                  className="text-sm font-semibold text-slate-600 dark:text-slate-300 hover:text-gold-500 px-3 py-2"
                >
                  Explore public layer ↓
                </button>
              </div>
            </div>

            {/* Right Interactive 3D Globe */}
            <div className="lg:col-span-5 flex flex-col items-center">
              <div className="relative w-full aspect-square max-w-[490px]">
                <TradeGlobe3D
                  className="w-full h-full"
                  onSelectHub={(hub) => setSelectedHub(hub)}
                />
                {selectedHub && (
                  <div className="absolute bottom-2 left-2 right-2 tv-glass rounded-xl p-3 flex items-center justify-between gap-3 border border-gold-400/25">
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-wider text-gold-500 dark:text-gold-300">
                        <Globe size={11} /> Selected Corridor Hub · {selectedHub.role}
                      </div>
                      <div className="text-xs sm:text-sm font-bold truncate">{selectedHub.name}</div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                        {selectedHub.primaryCommodities.join(' · ')}
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="text-[10px] font-mono text-slate-400">Est. Transit</div>
                      <div className="font-mono text-sm font-bold text-slate-900 dark:text-white tabular-nums">
                        {selectedHub.avgTransitFromJktDays === 0 ? 'Origin' : `${selectedHub.avgTransitFromJktDays}d`}
                      </div>
                    </div>
                  </div>
                )}
              </div>
              <div className="mt-2 flex items-center gap-4 text-[10px] font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400">
                <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-gold-400" /> Core Origin</span>
                <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-sky-400" /> Expansion Corridor</span>
                <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-emerald-400" /> Global Hub</span>
              </div>
            </div>
          </div>

          {/* Evidence-Led Capability Strip (Masterplan-compliant — no inflated partner/volume vanity numbers) */}
          <div className="mt-12 grid grid-cols-2 lg:grid-cols-4 gap-4 border-t border-slate-200 dark:border-white/10 pt-8">
            {[
              { label: 'Verification Architecture', value: '4-Tier Ladder', sub: 'Registry → Sanctions → KYB → Tx Gate' },
              { label: 'Transaction Model', value: '15 Stages', sub: 'Discovery through Trade Memory' },
              { label: 'Active Launch Wedge', value: 'ID → SEA → Global', sub: 'Chemicals, Energy, Metals & Inputs' },
              { label: 'Global Localization', value: '10+ Locales', sub: 'Incl. Bahasa Indonesia & Arabic RTL' },
            ].map((item) => (
              <div key={item.label} className="space-y-1">
                <div className="text-[10px] font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400">{item.label}</div>
                <div className="font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">{item.value}</div>
                <div className="text-xs text-slate-500 dark:text-slate-400">{item.sub}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PUBLIC DISCOVERY LAYER */}
      <section id="discovery" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <div className="text-xs font-mono uppercase tracking-[0.2em] text-gold-500 dark:text-gold-400 mb-2">Public Discovery Layer · Read-Only</div>
            <h2 className="font-display text-3xl sm:text-4xl font-bold">Explore real industrial trade context before signing up.</h2>
            <p className="mt-2 text-slate-600 dark:text-slate-400 text-sm sm:text-base">
              Curated public-safe profiles, commodity taxonomy, and corridor economics. Private contacts, pricing negotiations, and transactions stay protected inside the Trade OS.
            </p>
          </div>
          <div className="inline-flex rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0a1220] p-1 shrink-0">
            {[
              { id: 'commodities' as const, label: 'Commodities', icon: Package },
              { id: 'network' as const, label: 'Network Preview', icon: Building2 },
              { id: 'corridors' as const, label: 'Trade Corridors', icon: Compass },
            ].map((t) => (
              <button
                key={t.id}
                onClick={() => setDiscoveryTab(t.id)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
                  discoveryTab === t.id
                    ? 'bg-gold-400 text-obsidian-950'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <t.icon size={13} /> {t.label}
              </button>
            ))}
          </div>
        </div>

        {discoveryTab === 'commodities' && (
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {COMMODITY_UNIVERSE.map((c) => (
              <article key={c.id} className="tv-card tv-card-hover overflow-hidden flex flex-col">
                <div className="relative h-36 overflow-hidden">
                  <img src={c.image} loading="lazy" decoding="async" alt={c.name} className="w-full h-full object-cover transition-transform duration-500 hover:scale-105" />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#05080f]/85 via-transparent to-transparent" />
                  <span className="absolute top-2.5 left-2.5 rounded-md bg-black/60 backdrop-blur-md px-2 py-0.5 text-[10px] font-mono text-gold-300">
                    HS {c.hsCode}
                  </span>
                  <span className="absolute bottom-2.5 right-2.5 rounded-md bg-white/15 backdrop-blur-md px-2 py-0.5 text-[10px] font-mono text-white">
                    {c.evidence === 'IN_INTEGRATION' ? 'In Integration' : c.evidence}
                  </span>
                </div>
                <div className="p-4 flex-1 flex flex-col">
                  <div className="text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400">{c.sector}</div>
                  <h3 className="mt-1 font-display font-bold text-sm leading-snug">{c.name}</h3>
                  <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400 line-clamp-2">{c.summary}</p>
                  <div className="mt-3 pt-3 border-t border-slate-200 dark:border-white/10 space-y-1 text-[11px] font-mono">
                    <div className="flex justify-between gap-2"><span className="text-slate-400">Indicative</span><span className="text-gold-600 dark:text-gold-300 font-semibold">{c.indicativeRangeUsd}</span></div>
                    <div className="flex justify-between gap-2"><span className="text-slate-400">MOQ</span><span>{c.moq}</span></div>
                  </div>
                  <button
                    onClick={() => navigate('/login?mode=signup')}
                    className="mt-4 w-full rounded-lg border border-slate-200 dark:border-white/10 py-2 text-xs font-semibold hover:border-gold-400/50 hover:text-gold-500 dark:hover:text-gold-300 transition"
                  >
                    Authenticate to RFQ →
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}

        {discoveryTab === 'network' && (
          <div>
            <div className="flex items-center justify-between flex-wrap gap-3 mb-5">
              <div className="flex gap-2">
                {(['All', 'Buyer', 'Seller'] as const).map((f) => (
                  <button
                    key={f}
                    onClick={() => setNetworkFilter(f)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition ${
                      networkFilter === f ? 'border-gold-400 bg-gold-400/15 text-gold-600 dark:text-gold-200' : 'border-slate-200 dark:border-white/10 text-slate-500'
                    }`}
                  >
                    {f === 'All' ? 'All' : `${f}s`}
                  </button>
                ))}
              </div>
              <span className="text-[11px] font-mono text-slate-500">CURATED PUBLIC-SAFE SAMPLES · NO PRIVATE CONTACTS</span>
            </div>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {PUBLIC_COUNTERPARTIES.filter((cp) => networkFilter === 'All' || cp.role === networkFilter).map((cp) => (
                <div key={cp.id} className="tv-card tv-card-hover p-5 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span className={`rounded-md px-2 py-0.5 text-[10px] font-mono font-semibold uppercase ${cp.role === 'Buyer' ? 'bg-sky-500/15 text-sky-600 dark:text-sky-300' : 'bg-gold-400/15 text-gold-700 dark:text-gold-300'}`}>
                        {cp.role}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[10px] font-mono text-emerald-600 dark:text-emerald-400">
                        <ShieldCheck size={12} /> {cp.tier}
                      </span>
                    </div>
                    <h3 className="font-display font-bold text-base">{cp.alias}</h3>
                    <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{cp.country} · {cp.region} · Band {cp.annualBand}</div>
                    <p className="mt-2.5 text-xs text-slate-600 dark:text-slate-300">{cp.note}</p>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {cp.focus.map((f) => (
                        <span key={f} className="rounded bg-slate-100 dark:bg-white/[0.06] px-2 py-0.5 text-[10px]">{f}</span>
                      ))}
                    </div>
                  </div>
                  <div className="mt-4 pt-3 border-t border-slate-200 dark:border-white/10 flex items-center justify-between">
                    <span className="text-[11px] font-mono text-slate-500">Readiness: <strong className="text-slate-900 dark:text-white">{cp.readinessScore}/100</strong></span>
                    <button onClick={() => navigate('/login?mode=signup')} className="text-xs font-semibold text-gold-600 dark:text-gold-300 hover:underline flex items-center gap-1">
                      <Lock size={11} /> Request Intro
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {discoveryTab === 'corridors' && (
          <div className="tv-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 dark:bg-white/[0.03] text-[11px] font-mono uppercase tracking-wider text-slate-500 border-b border-slate-200 dark:border-white/10">
                  <tr>
                    <th className="px-5 py-3.5">Corridor</th>
                    <th className="px-5 py-3.5">Origin → Destination</th>
                    <th className="px-5 py-3.5">Primary Flow</th>
                    <th className="px-5 py-3.5 text-right">Est. Transit</th>
                    <th className="px-5 py-3.5 text-right">Indicative Freight</th>
                    <th className="px-5 py-3.5">Phase</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-white/[0.06]">
                  {TRADE_CORRIDORS.map((c) => {
                    const from = PORT_HUBS.find((h) => h.id === c.from);
                    const to = PORT_HUBS.find((h) => h.id === c.to);
                    return (
                      <tr key={c.label} className="hover:bg-slate-50 dark:hover:bg-white/[0.02] transition">
                        <td className="px-5 py-3.5 font-mono font-semibold text-gold-600 dark:text-gold-300">{c.label}</td>
                        <td className="px-5 py-3.5">{from?.name.split(' (')[0]} → {to?.name.split(' (')[0]}</td>
                        <td className="px-5 py-3.5 text-slate-500 dark:text-slate-400">{c.commodity}</td>
                        <td className="px-5 py-3.5 text-right font-mono tabular-nums">{c.transitDays} days</td>
                        <td className="px-5 py-3.5 text-right font-mono tabular-nums">${c.estFreightPerMT}/MT</td>
                        <td className="px-5 py-3.5">
                          <span className={`rounded-md px-2 py-0.5 text-[10px] font-mono uppercase ${
                            c.priority === 'Core' ? 'bg-gold-400/15 text-gold-600 dark:text-gold-300' :
                            c.priority === 'Expansion' ? 'bg-sky-500/15 text-sky-600 dark:text-sky-300' :
                            'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300'
                          }`}>{c.priority}</span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <div className="px-5 py-3 text-[11px] text-slate-500 dark:text-slate-400 border-t border-slate-200 dark:border-white/10">
              Indicative planning figures (CURATED / CALCULATED). Connect AIS & carrier rate providers for live slot quotes.
            </div>
          </div>
        )}
      </section>

      <div className="tv-divider-gold max-w-5xl mx-auto opacity-60" />

      {/* 15-STAGE END-TO-END WORKFLOW */}
      <section id="workflow" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="max-w-2xl mb-10">
          <div className="text-xs font-mono uppercase tracking-[0.2em] text-gold-500 dark:text-gold-400 mb-2">Transaction Operating Model</div>
          <h2 className="font-display text-3xl sm:text-4xl font-bold">One governed spine from discovery to Trade Memory.</h2>
        </div>

        <div className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-5 gap-2.5 mb-6">
          {LIFECYCLE_STAGES.map((st, idx) => (
            <button
              key={st.id}
              onClick={() => setActiveStage(idx)}
              className={`text-left rounded-xl border p-3 transition-all ${
                activeStage === idx
                  ? 'border-gold-400 bg-gold-400/12 shadow-lg'
                  : 'border-slate-200 dark:border-white/10 bg-white dark:bg-[#0a1220] hover:border-gold-400/35'
              }`}
            >
              <div className="flex items-center justify-between text-[10px] font-mono">
                <span className={activeStage === idx ? 'text-gold-600 dark:text-gold-300 font-bold' : 'text-slate-400'}>{st.id}</span>
                <span className="text-slate-400 truncate max-w-[90px]">{st.layer}</span>
              </div>
              <div className="mt-1 text-xs font-bold truncate">{st.name}</div>
            </button>
          ))}
        </div>

        <div className="tv-card p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-gold-400/30">
          <div>
            <div className="text-[11px] font-mono uppercase tracking-wider text-gold-500 dark:text-gold-300">
              Stage {LIFECYCLE_STAGES[activeStage].id} · {LIFECYCLE_STAGES[activeStage].layer} Layer
            </div>
            <h3 className="font-display text-2xl font-bold mt-1">{LIFECYCLE_STAGES[activeStage].name}</h3>
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-1 max-w-2xl">{LIFECYCLE_STAGES[activeStage].desc}</p>
          </div>
          <button onClick={() => navigate('/login?mode=signup')} className="tv-gold-btn rounded-xl px-5 py-2.5 text-sm shrink-0">
            Enter Trade OS →
          </button>
        </div>
      </section>

      {/* 3D CONTAINER LOAD OPTIMIZER SHOWCASE (GLOBY-BEATER) */}
      <section id="load3d" className="relative py-20 border-y border-slate-200 dark:border-white/[0.08] bg-slate-100/60 dark:bg-[#060b14]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-12 gap-8 items-end mb-8">
            <div className="lg:col-span-7">
              <div className="text-xs font-mono uppercase tracking-[0.2em] text-gold-500 dark:text-gold-400 mb-2">Interactive 3D Logistics Engineering</div>
              <h2 className="font-display text-3xl sm:text-4xl font-bold">Outperforming legacy calculators with live 3D stowage.</h2>
              <p className="mt-2 text-sm sm:text-base text-slate-600 dark:text-slate-400">
                Simulate 20' GP, 40' GP, and 40' High Cube container packing directly against your commodity dimensions, payload limits, indicative freight per MT, and carbon footprint — wired straight into Quote Intelligence inside the OS.
              </p>
            </div>
            <div className="lg:col-span-5 hidden lg:block">
              <div className="rounded-2xl overflow-hidden border border-white/10 h-32 relative">
                <img src="/assets/logistics-ship.webp" loading="lazy" decoding="async" alt="Maritime container vessel" className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-r from-[#05080f]/80 via-[#05080f]/30 to-transparent flex items-center px-5">
                  <div className="text-xs text-white"><Ship size={16} className="text-gold-300 mb-1" /><div className="font-semibold">Maritime Execution Ready</div><div className="text-slate-300 text-[11px]">Linked directly to Trade Room milestones</div></div>
                </div>
              </div>
            </div>
          </div>
          <Suspense fallback={<div className="tv-card h-[360px] flex items-center justify-center text-xs font-mono text-slate-400">Loading 3D Load Optimizer…</div>}>
            <ContainerLoad3D />
          </Suspense>
        </div>
      </section>

      {/* TRUST & BOUNDED AI GOVERNANCE */}
      <section id="trust" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="grid lg:grid-cols-12 gap-10">
          <div className="lg:col-span-7">
            <div className="text-xs font-mono uppercase tracking-[0.2em] text-gold-500 dark:text-gold-400 mb-2">Evidence-Based Trust Layer</div>
            <h2 className="font-display text-3xl sm:text-4xl font-bold mb-6">Verification without inflated guarantees.</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              {VERIFICATION_LADDER.map((tier, idx) => (
                <div key={tier.level} className="tv-card p-5">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-mono text-xs font-bold text-gold-500 dark:text-gold-300">{tier.level} · {tier.name}</span>
                    <span className="rounded-full bg-slate-100 dark:bg-white/[0.06] px-2 py-0.5 text-[10px] font-mono">{idx + 1}/4</span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{tier.scope}</p>
                  <div className="mt-3 pt-2.5 border-t border-slate-200 dark:border-white/10 text-[10px] text-amber-600 dark:text-amber-300/90 flex items-start gap-1.5">
                    <AlertTriangle size={12} className="shrink-0 mt-0.5" />
                    <span>{tier.caveat}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="text-xs font-mono uppercase tracking-[0.2em] text-gold-500 dark:text-gold-400 mb-2">Bounded AI Operating Model</div>
            <h2 className="font-display text-3xl font-bold mb-6">AI assistance, not silent authority.</h2>
            <div className="tv-card p-5 space-y-3">
              {[
                { step: '01 · Prepare', desc: 'Drafts RFQs, structures demands, summarizes documents.', icon: FileText, gate: 'Auto' },
                { step: '02 · Recommend', desc: 'Ranks matches, normalizes quotes & flags risk trade-offs.', icon: Eye, gate: 'Human Review' },
                { step: '03 · Queue', desc: 'Creates exception or compliance review tasks.', icon: Layers, gate: 'Human Approval' },
                { step: '04 · Execute', desc: 'Sends RFQ, advances deal room or triggers payment readiness.', icon: ShieldCheck, gate: 'Policy Gate' },
                { step: '05 · Learn', desc: 'Stores consented outcomes inside private Trade Memory.', icon: Cpu, gate: 'Auditable' },
              ].map((a) => (
                <div key={a.step} className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-white/[0.07] bg-slate-50 dark:bg-white/[0.02] p-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="rounded-lg bg-gold-400/15 p-2 text-gold-500 dark:text-gold-300 shrink-0"><a.icon size={15} /></div>
                    <div className="min-w-0">
                      <div className="text-xs font-bold">{a.step}</div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">{a.desc}</div>
                    </div>
                  </div>
                  <span className="shrink-0 rounded-md bg-white dark:bg-[#0d1729] border border-slate-200 dark:border-white/10 px-2 py-0.5 text-[10px] font-mono text-slate-600 dark:text-slate-300">
                    {a.gate}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* COMPETITIVE BENCHMARK MATRIX */}
      <section id="compare" className="py-20 border-t border-slate-200 dark:border-white/[0.08] bg-slate-100/50 dark:bg-[#060b14]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10">
            <div className="text-xs font-mono uppercase tracking-[0.2em] text-gold-500 dark:text-gold-400 mb-2">Competitive Landscape Benchmark</div>
            <h2 className="font-display text-3xl sm:text-4xl font-bold">Why fragmented platforms cannot match a unified Trade OS.</h2>
          </div>

          <div className="tv-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-50 dark:bg-white/[0.03] font-mono uppercase tracking-wider text-slate-500 border-b border-slate-200 dark:border-white/10">
                  <tr>
                    <th className="px-4 py-3.5">Platform</th>
                    <th className="px-4 py-3.5">Intelligence</th>
                    <th className="px-4 py-3.5">Trust / KYB</th>
                    <th className="px-4 py-3.5">3D Load</th>
                    <th className="px-4 py-3.5">Quote Norm.</th>
                    <th className="px-4 py-3.5">Trade Room</th>
                    <th className="px-4 py-3.5">Key Difference</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-white/[0.06]">
                  {COMPETITOR_MATRIX.map((row) => (
                    <tr
                      key={row.name}
                      className={row.highlight ? 'bg-gold-400/[0.09] font-medium' : 'hover:bg-slate-50 dark:hover:bg-white/[0.02]'}
                    >
                      <td className="px-4 py-3.5">
                        <div className={`font-bold ${row.highlight ? 'text-gold-600 dark:text-gold-300' : ''}`}>{row.name}</div>
                        <div className="text-[10px] text-slate-500">{row.category}</div>
                      </td>
                      <td className="px-4 py-3.5">{row.intelligence}</td>
                      <td className="px-4 py-3.5">{row.trust}</td>
                      <td className="px-4 py-3.5">{row.load3d}</td>
                      <td className="px-4 py-3.5">{row.quoteNorm}</td>
                      <td className="px-4 py-3.5">{row.tradeRoom}</td>
                      <td className="px-4 py-3.5 text-slate-600 dark:text-slate-300 max-w-xs">{row.gap}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      {/* PRICING */}
      <section id="pricing" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <div className="text-xs font-mono uppercase tracking-[0.2em] text-gold-500 dark:text-gold-400 mb-2">Commercial Packaging</div>
          <h2 className="font-display text-3xl sm:text-4xl font-bold">Start open. Scale into governed global execution.</h2>
        </div>

        <div className="grid md:grid-cols-2 xl:grid-cols-4 gap-5">
          {PRICING_TIERS.map((tier) => (
            <div
              key={tier.id}
              className={`tv-card p-6 flex flex-col ${tier.featured ? 'border-gold-400 shadow-2xl shadow-gold-400/10 ring-1 ring-gold-400/30' : ''}`}
            >
              <div className="text-[11px] font-mono uppercase tracking-wider text-gold-500 dark:text-gold-300">{tier.audience}</div>
              <h3 className="font-display text-xl font-bold mt-1">{tier.name}</h3>
              <div className="mt-4 flex items-baseline gap-1.5">
                <span className="font-display text-3xl font-bold tabular-nums">{tier.price}</span>
                <span className="text-xs text-slate-500">{tier.cadence}</span>
              </div>
              <p className="mt-3 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">{tier.desc}</p>
              <ul className="mt-5 space-y-2.5 flex-1">
                {tier.features.map((f) => (
                  <li key={f} className="flex items-start gap-2 text-xs text-slate-700 dark:text-slate-300">
                    <CheckCircle2 size={14} className="text-gold-500 dark:text-gold-400 shrink-0 mt-0.5" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
              <button
                onClick={() => navigate('/login?mode=signup')}
                className={`mt-6 w-full rounded-xl py-3 text-xs font-bold transition ${
                  tier.featured ? 'tv-gold-btn' : 'border border-slate-300 dark:border-white/15 hover:border-gold-400/60'
                }`}
              >
                {tier.cta}
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* LEGAL & COMPLIANCE FOOTER */}
      <footer className="border-t border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#04070d]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <div className="grid md:grid-cols-12 gap-10 pb-10 border-b border-slate-200 dark:border-white/[0.08]">
            <div className="md:col-span-4 space-y-3">
              <div className="flex items-center gap-3">
                <img src="/logo.png" alt="Tradevance" className="w-10 h-10 object-contain" />
                <div>
                  <div className="font-display font-bold text-lg tracking-wide">TRADEVANCE</div>
                  <div className="text-[10px] font-mono uppercase tracking-[0.2em] text-gold-500 dark:text-gold-400">PT Tradevance Global Resources</div>
                </div>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed max-w-sm">
                Indonesia → Southeast Asia → Global. Built for evidence-led industrial procurement, counterparty qualification, and governed cross-border execution.
              </p>
            </div>

            <div className="md:col-span-2 space-y-2 text-xs">
              <div className="font-mono uppercase tracking-wider text-slate-400 mb-3">Platform</div>
              <button onClick={() => scrollTo('discovery')} className="block hover:text-gold-400">Public Discovery</button>
              <button onClick={() => scrollTo('workflow')} className="block hover:text-gold-400">15-Stage Workflow</button>
              <button onClick={() => scrollTo('load3d')} className="block hover:text-gold-400">3D Load Optimizer</button>
              <button onClick={() => scrollTo('pricing')} className="block hover:text-gold-400">Pricing</button>
            </div>

            <div className="md:col-span-2 space-y-2 text-xs">
              <div className="font-mono uppercase tracking-wider text-slate-400 mb-3">Access</div>
              <button onClick={() => navigate('/login')} className="block hover:text-gold-400">Sign In</button>
              <button onClick={() => navigate('/login?mode=signup&role=Buyer')} className="block hover:text-gold-400">Buyer Onboarding</button>
              <button onClick={() => navigate('/login?mode=signup&role=Seller')} className="block hover:text-gold-400">Seller Onboarding</button>
              <button onClick={() => navigate('/company/about')} className="block hover:text-gold-400">Company</button>
            </div>

            <div className="md:col-span-4 space-y-2 text-xs">
              <div className="font-mono uppercase tracking-wider text-slate-400 mb-3">Legal & Compliance Framework</div>
              <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                {LEGAL_DOCUMENTS.slice(0, 6).map((d) => (
                  <div key={d.id} className="leading-snug" title={`${d.title} — ${d.ref}`}>• {d.title}</div>
                ))}
              </div>
              <p className="pt-2 text-[10px] text-slate-400 leading-relaxed">
                Indonesia: UU PDP 27/2022 · PP 71/2019 · PP 80/2019 · Permenkominfo 5/2020 · UU ITE (UU 1/2024) · Permendag 19/2026. International: Incoterms® 2020 · UCP 600 · CISG · GDPR · SG PDPA · OFAC/UN/EU Sanctions. Machine translations are non-authoritative.
              </p>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-slate-500 dark:text-slate-400">
            <span>© {new Date().getFullYear()} PT Tradevance Global Resources. All rights reserved.</span>
            <span className="font-mono flex items-center gap-2"><Scale size={12} className="text-gold-400" /> Evidence before assertion · Human approval for material actions</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
