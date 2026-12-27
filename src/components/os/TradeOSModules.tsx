import React, { useMemo, useState } from 'react';
import {
  Activity, AlertTriangle, ArrowRight, Bot, BrainCircuit, CheckCircle2,
  CreditCard, Database, FileCheck2, FileText, Globe, Layers, Lock,
  Scale, Send, ShieldAlert, ShieldCheck, Ship, Sliders, Sparkles,
  TrendingUp, Wallet, Check, Clock, Building2
} from 'lucide-react';
import {
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip,
  BarChart, Bar, CartesianGrid, Cell
} from 'recharts';
import { collection, addDoc, serverTimestamp, doc, updateDoc } from 'firebase/firestore';
import { db } from '../../firebase';
import { useAuth } from '../../AuthContext';
import ContainerLoad3D from '../three/ContainerLoad3D';
import {
  COMMODITY_UNIVERSE,
  INTEGRATION_PROVIDERS,
  LEGAL_DOCUMENTS,
  PORT_HUBS,
  PUBLIC_COUNTERPARTIES,
  TRADE_CORRIDORS,
  calculateLandedEconomics,
  isVerifiedTier,
  parseTradeDemand,
} from '../../data/tradevanceData';

function EvidencePill({ label }: { label: string }) {
  const color =
    label === 'LIVE'
      ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 border-emerald-500/30'
      : label === 'CALCULATED'
        ? 'bg-sky-500/15 text-sky-600 dark:text-sky-300 border-sky-500/30'
        : label === 'INFERENCE' || label === 'MODEL_INFERENCE'
          ? 'bg-amber-500/15 text-amber-600 dark:text-amber-300 border-amber-500/30'
          : 'bg-gold-400/15 text-gold-700 dark:text-gold-300 border-gold-400/30';
  return (
    <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-mono font-semibold uppercase tracking-wide ${color}`}>
      {label}
    </span>
  );
}

/* -------------------------------------------------------------------------- */
/* 1. AI DEMAND INTAKE                                                        */
/* -------------------------------------------------------------------------- */
export function AIDemandIntakeModule({ onNavigate }: { onNavigate: (v: string) => void }) {
  const { currentUser, userData } = useAuth();
  const [text, setText] = useState('500 MT Caustic Soda pearls NaOH 99% CIF Tanga Tanzania, Confirmed DLC at sight, target Q1 shipment');
  const [parsed, setParsed] = useState(() => parseTradeDemand(text));
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState('');
  const verified = isVerifiedTier(userData?.verificationStatus);

  const handleSaveAsRFQ = async () => {
    if (!currentUser || !userData) return;
    if (!verified) {
      setSavedMsg('Verification required: Complete Tier 1 (Registry Verified) to publish live RFQs.');
      return;
    }
    setSaving(true);
    setSavedMsg('');
    try {
      await addDoc(collection(db, 'rfqs'), {
        commodity: `${parsed.commodity} (HS ${parsed.hsCode})`,
        quantity: `${parsed.quantity} ${parsed.unit}`,
        destination: parsed.destination,
        incoterm: parsed.incoterm,
        targetPrice: parsed.estimatedUnitRange,
        paymentTerm: parsed.payment,
        buyerId: currentUser.uid,
        buyerCompany: userData.company,
        status: 'Published',
        source: 'AI Demand Intake',
        createdAt: serverTimestamp(),
      });
      setSavedMsg('Structured RFQ published to Firestore successfully.');
    } catch (err: any) {
      setSavedMsg(`Unable to publish RFQ: ${err.message}`);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 tv-enter">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-gold-500 dark:text-gold-400">
            <Sparkles size={13} /> AI Demand Intake <EvidencePill label="MODEL_INFERENCE" />
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold mt-1">Turn natural language into structured trade demand</h1>
        </div>
        <button onClick={() => onNavigate('RFQ & Quotes')} className="rounded-xl border border-slate-300 dark:border-white/15 px-4 py-2 text-xs font-semibold hover:border-gold-400/50 transition">
          Open RFQ Workspace →
        </button>
      </div>

      <div className="tv-card p-5 space-y-4">
        <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
          Describe your requirement (product, grade, quantity, Incoterm, discharge port, payment term)
        </label>
        <textarea
          rows={3}
          value={text}
          onChange={(e) => setText(e.target.value)}
          className="w-full rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#070d18] p-3.5 text-sm focus:border-gold-400 focus:outline-none"
        />
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={() => { setParsed(parseTradeDemand(text)); setSavedMsg(''); }}
            className="tv-gold-btn rounded-xl px-5 py-2.5 text-xs inline-flex items-center gap-1.5"
          >
            <BrainCircuit size={14} /> Structure & Match Suppliers
          </button>
          <button
            disabled={saving}
            onClick={handleSaveAsRFQ}
            className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 px-5 py-2.5 text-xs font-bold inline-flex items-center gap-1.5 hover:bg-emerald-500/20 transition disabled:opacity-50"
          >
            <ShieldCheck size={14} /> {saving ? 'Publishing…' : verified ? 'Approve & Publish RFQ' : 'Requires Tier 1 Verification'}
          </button>
          {!verified && (
            <button onClick={() => onNavigate('Verification')} className="text-xs font-semibold text-gold-500 hover:underline">
              Complete Verification →
            </button>
          )}
        </div>
        {savedMsg && (
          <div className={`rounded-lg px-3.5 py-2.5 text-xs font-medium ${savedMsg.includes('successfully') ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-300 border border-emerald-500/25' : 'bg-amber-500/10 text-amber-700 dark:text-amber-300 border border-amber-500/25'}`}>
            {savedMsg}
          </div>
        )}
      </div>

      <div className="grid lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 tv-card p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-display font-bold text-base">Structured Requirement Object</h3>
            <span className="font-mono text-xs text-emerald-500 font-bold">Confidence: {parsed.confidence}%</span>
          </div>
          <div className="grid sm:grid-cols-2 gap-3 text-xs">
            {[
              ['Commodity', parsed.commodity],
              ['HS Code', parsed.hsCode],
              ['Quantity', `${parsed.quantity.toLocaleString()} ${parsed.unit}`],
              ['Incoterm', parsed.incoterm],
              ['Destination Port', parsed.destination],
              ['Payment Instrument', parsed.payment],
              ['Indicative Price Range', parsed.estimatedUnitRange],
              ['Governance Gate', 'Human approval before outreach'],
            ].map(([k, v]) => (
              <div key={k} className="rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/[0.02] p-3">
                <div className="text-[10px] font-mono uppercase text-slate-400">{k}</div>
                <div className="mt-1 font-semibold">{v}</div>
              </div>
            ))}
          </div>
          {parsed.ambiguities.length > 0 && (
            <div className="rounded-xl border border-amber-500/25 bg-amber-500/10 p-3.5 space-y-1.5">
              <div className="flex items-center gap-1.5 text-xs font-bold text-amber-600 dark:text-amber-300">
                <AlertTriangle size={14} /> Ambiguities to confirm before issuing RFQ
              </div>
              {parsed.ambiguities.map((a) => (
                <div key={a} className="text-[11px] text-amber-700 dark:text-amber-200/90">• {a}</div>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-5 tv-card p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-display font-bold text-base">Candidate Verified Suppliers</h3>
            <EvidencePill label="CURATED" />
          </div>
          {parsed.matchedSellers.map((s) => (
            <div key={s.id} className="rounded-xl border border-slate-200 dark:border-white/10 p-3.5 hover:border-gold-400/40 transition">
              <div className="flex items-center justify-between gap-2">
                <div className="font-bold text-sm">{s.alias}</div>
                <span className="font-mono text-xs text-emerald-500 font-bold">{s.readinessScore}/100</span>
              </div>
              <div className="text-[11px] text-slate-500 mt-0.5">{s.country} · {s.tier} · {s.annualBand}</div>
              <div className="text-[11px] text-slate-600 dark:text-slate-300 mt-1.5">{s.note}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 2. QUOTE INTELLIGENCE (LANDED-COST NORMALIZER)                             */
/* -------------------------------------------------------------------------- */
export function QuoteIntelligenceModule() {
  const [qty, setQty] = useState(500);
  const [quoteA, setQuoteA] = useState({ name: 'Offer A — FOB Tanjung Priok', unit: 485, freight: 82, ins: 0.45, duty: 5, docs: 1450, fin: 0.9 });
  const [quoteB, setQuoteB] = useState({ name: 'Offer B — CIF Tanga (Jebel Ali)', unit: 548, freight: 0, ins: 0.15, duty: 5, docs: 950, fin: 1.2 });

  const resA = useMemo(() => calculateLandedEconomics({ unitPrice: quoteA.unit, quantity: qty, freightPerUnit: quoteA.freight, insurancePct: quoteA.ins, dutyPct: quoteA.duty, portDocsFlat: quoteA.docs, financePct: quoteA.fin }), [quoteA, qty]);
  const resB = useMemo(() => calculateLandedEconomics({ unitPrice: quoteB.unit, quantity: qty, freightPerUnit: quoteB.freight, insurancePct: quoteB.ins, dutyPct: quoteB.duty, portDocsFlat: quoteB.docs, financePct: quoteB.fin }), [quoteB, qty]);

  const chartData = [
    { name: 'Base Cargo', A: Math.round(resA.productValue), B: Math.round(resB.productValue) },
    { name: 'Freight', A: Math.round(resA.freightTotal), B: Math.round(resB.freightTotal) },
    { name: 'Duty & Ins.', A: Math.round(resA.dutyEstimate + resA.insuranceTotal), B: Math.round(resB.dutyEstimate + resB.insuranceTotal) },
    { name: 'Docs & Fin.', A: Math.round(resA.portAndDocs + resA.financeFee), B: Math.round(resB.portAndDocs + resB.financeFee) },
  ];

  const winner = resA.totalLanded <= resB.totalLanded ? 'Offer A' : 'Offer B';
  const savings = Math.abs(resA.totalLanded - resB.totalLanded);

  return (
    <div className="space-y-6 tv-enter">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-gold-500 dark:text-gold-400">
            <Scale size={13} /> Quote Intelligence <EvidencePill label="CALCULATED" />
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold mt-1">Normalized landed-economics comparison</h1>
        </div>
        <label className="flex items-center gap-2 text-xs">
          <span className="text-slate-500">Order Volume (MT)</span>
          <input type="number" value={qty} onChange={(e) => setQty(Math.max(1, Number(e.target.value) || 1))} className="w-24 rounded-lg border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0c1524] px-2.5 py-1.5 font-mono text-xs" />
        </label>
      </div>

      <div className="grid md:grid-cols-2 gap-5">
        {[{ state: quoteA, set: setQuoteA, res: resA, tag: 'Offer A' }, { state: quoteB, set: setQuoteB, res: resB, tag: 'Offer B' }].map(({ state, set, res, tag }) => {
          const isBest = winner === tag;
          return (
            <div key={tag} className={`tv-card p-5 space-y-4 ${isBest ? 'border-emerald-500/50 ring-1 ring-emerald-500/20' : ''}`}>
              <div className="flex items-center justify-between gap-2">
                <div className="font-display font-bold text-base">{state.name}</div>
                {isBest && <span className="rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 px-2.5 py-0.5 text-[10px] font-mono font-bold">LOWEST LANDED</span>}
              </div>
              <div className="grid grid-cols-3 gap-2.5 text-xs">
                {[
                  ['Price $/MT', 'unit'],
                  ['Freight $/MT', 'freight'],
                  ['Insurance %', 'ins'],
                  ['Duty %', 'duty'],
                  ['Docs/Port $', 'docs'],
                  ['Finance/LC %', 'fin'],
                ].map(([label, key]) => (
                  <label key={key} className="block">
                    <span className="text-[10px] font-mono text-slate-400">{label}</span>
                    <input
                      type="number"
                      step="0.1"
                      value={(state as any)[key]}
                      onChange={(e) => set({ ...state, [key]: Number(e.target.value) || 0 })}
                      className="mt-1 w-full rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#070d18] px-2 py-1.5 font-mono tabular-nums"
                    />
                  </label>
                ))}
              </div>
              <div className="pt-3 border-t border-slate-200 dark:border-white/10 flex items-end justify-between">
                <div>
                  <div className="text-[10px] font-mono uppercase text-slate-400">Normalized Total Landed</div>
                  <div className="font-display text-2xl font-bold tabular-nums">${Math.round(res.totalLanded).toLocaleString()}</div>
                </div>
                <div className="text-right">
                  <div className="text-[10px] font-mono uppercase text-slate-400">All-in / MT</div>
                  <div className="font-mono text-lg font-bold text-gold-500 dark:text-gold-300 tabular-nums">${res.landedPerUnit.toFixed(2)}</div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="tv-card p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <h3 className="font-display font-bold text-base">Cost Component Breakdown (USD)</h3>
          <span className="text-xs font-mono text-emerald-500 font-semibold">
            {winner} saves ${Math.round(savings).toLocaleString()} landed
          </span>
        </div>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
              <XAxis dataKey="name" stroke="#8b9bb4" fontSize={11} />
              <YAxis stroke="#8b9bb4" fontSize={11} />
              <Tooltip contentStyle={{ background: '#0a1220', border: '1px solid rgba(216,182,92,0.35)', borderRadius: 12, fontSize: 12 }} />
              <Bar dataKey="A" name="Offer A" fill="#d8b65c" radius={[6, 6, 0, 0]} />
              <Bar dataKey="B" name="Offer B" fill="#38bdf8" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 3. DECISION MESH                                                           */
/* -------------------------------------------------------------------------- */
export function DecisionMeshModule() {
  const [weights, setWeights] = useState({ price: 35, trust: 30, speed: 20, finance: 15 });
  const [approvedId, setApprovedId] = useState<string | null>(null);

  const candidates = [
    { id: 'c1', name: 'Nusantara Carbon Processing (ID)', price: 82, trust: 94, speed: 88, finance: 90, note: 'Tier 3 Enhanced Verified · Tanjung Priok' },
    { id: 'c2', name: 'Meridian Alkali Industries (UAE)', price: 76, trust: 92, speed: 92, finance: 86, note: 'Tier 3 Enhanced Verified · Jebel Ali' },
    { id: 'c3', name: 'Gujarat Chlor-Chem Exports (IN)', price: 93, trust: 81, speed: 78, finance: 74, note: 'Tier 2 Sanctions Checked · Mundra FOB' },
  ];

  const totalW = weights.price + weights.trust + weights.speed + weights.finance || 1;
  const ranked = candidates
    .map((c) => ({
      ...c,
      score: ((c.price * weights.price + c.trust * weights.trust + c.speed * weights.speed + c.finance * weights.finance) / totalW),
    }))
    .sort((a, b) => b.score - a.score);

  return (
    <div className="space-y-6 tv-enter">
      <div>
        <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-gold-500 dark:text-gold-400">
          <Sliders size={13} /> Decision Mesh <EvidencePill label="MODEL_INFERENCE" />
        </div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold mt-1">Weighted trade-off analysis & human award gate</h1>
      </div>

      <div className="grid lg:grid-cols-12 gap-5">
        <div className="lg:col-span-4 tv-card p-5 space-y-4">
          <h3 className="font-display font-bold text-sm">Executive Priority Weights</h3>
          {(['price', 'trust', 'speed', 'finance'] as const).map((k) => (
            <div key={k}>
              <div className="flex justify-between text-xs mb-1">
                <span className="capitalize">{k === 'trust' ? 'Verification & Trust' : k === 'speed' ? 'Lead Time / Transit' : k === 'finance' ? 'Payment Safety (LC)' : 'Landed Price'}</span>
                <span className="font-mono text-gold-500">{weights[k]}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={60}
                value={weights[k]}
                onChange={(e) => setWeights({ ...weights, [k]: Number(e.target.value) })}
                className="w-full accent-[#d8b65c]"
              />
            </div>
          ))}
        </div>

        <div className="lg:col-span-8 space-y-3">
          {ranked.map((c, idx) => (
            <div key={c.id} className={`tv-card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${idx === 0 ? 'border-gold-400/50' : ''}`}>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs px-2 py-0.5 rounded bg-gold-400/15 text-gold-600 dark:text-gold-300 font-bold">#{idx + 1}</span>
                  <h3 className="font-display font-bold text-base">{c.name}</h3>
                </div>
                <div className="text-xs text-slate-500 mt-1">{c.note}</div>
                <div className="mt-2.5 flex flex-wrap gap-3 text-[11px] font-mono text-slate-400">
                  <span>Price: <strong className="text-slate-900 dark:text-white">{c.price}</strong></span>
                  <span>Trust: <strong className="text-emerald-500">{c.trust}</strong></span>
                  <span>Speed: <strong className="text-sky-400">{c.speed}</strong></span>
                  <span>Payment: <strong className="text-gold-400">{c.finance}</strong></span>
                </div>
              </div>
              <div className="flex items-center gap-4 shrink-0">
                <div className="text-right">
                  <div className="text-[10px] font-mono text-slate-400">Composite</div>
                  <div className="font-display text-2xl font-bold tabular-nums">{c.score.toFixed(1)}</div>
                </div>
                <button
                  onClick={() => setApprovedId(c.id)}
                  className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
                    approvedId === c.id ? 'bg-emerald-500 text-obsidian-950' : 'tv-gold-btn'
                  }`}
                >
                  {approvedId === c.id ? 'Approved ✓' : 'Human Approve'}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 4. MARKET INTELLIGENCE                                                     */
/* -------------------------------------------------------------------------- */
const PRICE_SERIES = [
  { m: 'Jul', carbon: 1580, caustic: 495, sulphur: 162 },
  { m: 'Aug', carbon: 1610, caustic: 510, sulphur: 169 },
  { m: 'Sep', carbon: 1645, caustic: 502, sulphur: 175 },
  { m: 'Oct', carbon: 1690, caustic: 528, sulphur: 181 },
  { m: 'Nov', carbon: 1725, caustic: 540, sulphur: 186 },
  { m: 'Dec', carbon: 1710, caustic: 534, sulphur: 182 },
];

export function MarketIntelligenceModule() {
  const [series, setSeries] = useState<'carbon' | 'caustic' | 'sulphur'>('carbon');
  const labels = { carbon: 'Activated Carbon (USD/MT)', caustic: 'Caustic Soda Pearls (USD/MT)', sulphur: 'Granular Sulphur (USD/MT)' };

  return (
    <div className="space-y-6 tv-enter">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-gold-500 dark:text-gold-400">
            <Activity size={13} /> Market Intelligence <EvidencePill label="CURATED" />
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold mt-1">Industrial commodity & corridor telemetry</h1>
          <p className="text-xs text-slate-500 mt-1">Indicative reference trends. Connect licensed customs/B&L feed for live shipment indexing.</p>
        </div>
        <div className="flex gap-1.5">
          {(['carbon', 'caustic', 'sulphur'] as const).map((s) => (
            <button
              key={s}
              onClick={() => setSeries(s)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize border transition ${
                series === s ? 'bg-gold-400 text-obsidian-950 border-gold-400' : 'border-slate-200 dark:border-white/10 text-slate-500'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      <div className="tv-card p-5">
        <h3 className="font-display font-bold text-base mb-4">{labels[series]} — 6M Indicative Band</h3>
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={PRICE_SERIES}>
              <defs>
                <linearGradient id="goldFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#d8b65c" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="#d8b65c" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.1)" />
              <XAxis dataKey="m" stroke="#8b9bb4" fontSize={11} />
              <YAxis stroke="#8b9bb4" fontSize={11} />
              <Tooltip contentStyle={{ background: '#0a1220', border: '1px solid rgba(216,182,92,0.35)', borderRadius: 12, fontSize: 12 }} />
              <Area type="monotone" dataKey={series} stroke="#d8b65c" strokeWidth={2.5} fill="url(#goldFill)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {COMMODITY_UNIVERSE.slice(0, 4).map((c) => (
          <div key={c.id} className="tv-card p-4">
            <div className="text-[10px] font-mono text-gold-500">HS {c.hsCode}</div>
            <div className="font-bold text-sm mt-0.5">{c.name.split(' (')[0]}</div>
            <div className="font-mono text-base font-bold mt-2">{c.indicativeRangeUsd}</div>
            <div className="text-[11px] text-slate-500 mt-1">Risk: {c.riskTag} · {c.incoterms.join('/')}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 5. LOGISTICS & 3D LOAD CENTER                                              */
/* -------------------------------------------------------------------------- */
export function LogisticsCenterModule() {
  return (
    <div className="space-y-6 tv-enter">
      <div>
        <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-gold-500 dark:text-gold-400">
          <Ship size={13} /> Logistics & 3D Stowage <EvidencePill label="CALCULATED" />
        </div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold mt-1">3D Container Load Optimizer & Maritime Corridors</h1>
      </div>

      <ContainerLoad3D compact={false} />

      <div className="tv-card overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 dark:border-white/10 flex items-center justify-between">
          <h3 className="font-display font-bold text-base">Active Maritime Corridor Benchmarks</h3>
          <EvidencePill label="INTEGRATION_READY" />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 dark:bg-white/[0.03] font-mono uppercase text-slate-500 border-b border-slate-200 dark:border-white/10">
              <tr>
                <th className="px-5 py-3">Corridor</th>
                <th className="px-5 py-3">Route</th>
                <th className="px-5 py-3">Primary Cargo</th>
                <th className="px-5 py-3 text-right">Transit</th>
                <th className="px-5 py-3 text-right">Est. Freight / MT</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-white/[0.06]">
              {TRADE_CORRIDORS.map((c) => {
                const a = PORT_HUBS.find((h) => h.id === c.from);
                const b = PORT_HUBS.find((h) => h.id === c.to);
                return (
                  <tr key={c.label}>
                    <td className="px-5 py-3 font-mono font-bold text-gold-500">{c.label}</td>
                    <td className="px-5 py-3">{a?.name.split(' (')[0]} → {b?.name.split(' (')[0]}</td>
                    <td className="px-5 py-3 text-slate-500">{c.commodity}</td>
                    <td className="px-5 py-3 text-right font-mono">{c.transitDays}d</td>
                    <td className="px-5 py-3 text-right font-mono">${c.estFreightPerMT}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 6. TRADE FINANCE & PAYMENT READINESS                                       */
/* -------------------------------------------------------------------------- */
export function TradeFinanceModule() {
  const { userData } = useAuth();
  const verified = isVerifiedTier(userData?.verificationStatus);

  return (
    <div className="space-y-6 tv-enter">
      <div>
        <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-gold-500 dark:text-gold-400">
          <Wallet size={13} /> Trade Finance & Payments <EvidencePill label="INTEGRATION_READY" />
        </div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold mt-1">Payment readiness & risk-gated settlement</h1>
      </div>

      <div className="grid md:grid-cols-2 gap-5">
        <div className="tv-card p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-display font-bold text-base flex items-center gap-2"><CreditCard size={16} className="text-gold-400" /> Xendit (Primary Gateway — ID / SEA)</h3>
            <EvidencePill label="INTEGRATION_READY" />
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Default entity: PT Tradevance Global Resources (IDR / multi-currency roadmap). Settlement webhooks are idempotent and blocked until verification + risk gate pass.
          </p>
          <div className="rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-white/10 p-3 text-xs flex justify-between">
            <span>Fallback Provider</span><span className="font-mono">Midtrans (ID) · INTEGRATION_READY</span>
          </div>
        </div>

        <div className="tv-card p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-display font-bold text-base flex items-center gap-2"><ShieldCheck size={16} className="text-emerald-400" /> Transaction Risk Gate Status</h3>
            <EvidencePill label={verified ? 'ELIGIBLE' : 'LOCKED'} />
          </div>
          <ul className="space-y-2 text-xs">
            {[
              { label: 'Account Authenticated', ok: true },
              { label: 'Entity Registry Verified (Tier 1+)', ok: verified },
              { label: 'Sanctions Screening Fresh (<90d)', ok: verified },
              { label: 'Production Payment Provider Live', ok: false },
            ].map((item) => (
              <li key={item.label} className="flex items-center gap-2">
                {item.ok ? <CheckCircle2 size={14} className="text-emerald-500" /> : <Clock size={14} className="text-amber-500" />}
                <span className={item.ok ? '' : 'text-slate-500'}>{item.label}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="tv-card p-5">
        <h3 className="font-display font-bold text-base mb-4">Cross-Border Instrument Options</h3>
        <div className="grid sm:grid-cols-3 gap-4 text-xs">
          {[
            { title: 'Confirmed DLC at Sight', fit: 'High-value bulk (> $100K)', desc: 'Recommended for Copper, Coal, Sulphur, and first-time corridors.' },
            { title: 'Irrevocable LC (30/60d)', fit: 'Repeat verified corridors', desc: 'Balances working capital with documentary presentation controls.' },
            { title: 'Milestone T/T (30/70)', fit: 'Trusted Tier 3–4 partners', desc: '30% deposit, 70% against scanned Bill of Lading & SGS COA.' },
          ].map((x) => (
            <div key={x.title} className="rounded-xl border border-slate-200 dark:border-white/10 p-4 bg-slate-50 dark:bg-white/[0.02]">
              <div className="font-bold text-sm">{x.title}</div>
              <div className="text-[10px] font-mono text-gold-500 mt-0.5">{x.fit}</div>
              <p className="mt-2 text-slate-500 dark:text-slate-400">{x.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 7. DOCUMENTS VAULT                                                         */
/* -------------------------------------------------------------------------- */
export function DocumentsVaultModule() {
  const [docs, setDocs] = useState([
    { id: 'd1', name: 'Sales & Purchase Agreement (SPA)', stage: 'Contract', version: 'v1.2', status: 'Pending Review' },
    { id: 'd2', name: 'Proforma / Commercial Invoice', stage: 'Finance', version: 'v1.0', status: 'Draft' },
    { id: 'd3', name: 'Certificate of Analysis (SGS / Intertek)', stage: 'Quality', version: '—', status: 'Required' },
    { id: 'd4', name: 'Certificate of Origin (COO / Form D)', stage: 'Customs', version: '—', status: 'Required' },
    { id: 'd5', name: 'Bill of Lading (Original / Telex)', stage: 'Logistics', version: '—', status: 'Awaiting Shipment' },
    { id: 'd6', name: 'Packing List & Stowage Sheet (3D)', stage: 'Logistics', version: 'v1.0', status: 'Ready' },
  ]);

  const cycleStatus = (id: string) => {
    const order = ['Required', 'Draft', 'Pending Review', 'Ready'];
    setDocs((prev) => prev.map((d) => {
      if (d.id !== id) return d;
      const next = order[(order.indexOf(d.status) + 1) % order.length];
      return { ...d, status: next };
    }));
  };

  return (
    <div className="space-y-6 tv-enter">
      <div>
        <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-gold-500 dark:text-gold-400">
          <FileText size={13} /> Commercial Documents Vault
        </div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold mt-1">Export/import document checklist & version governance</h1>
      </div>

      <div className="tv-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 dark:bg-white/[0.03] font-mono uppercase text-slate-500 border-b border-slate-200 dark:border-white/10">
              <tr>
                <th className="px-5 py-3">Document Type</th>
                <th className="px-5 py-3">Lifecycle Stage</th>
                <th className="px-5 py-3">Version</th>
                <th className="px-5 py-3">Status (click to cycle)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-white/[0.06]">
              {docs.map((d) => (
                <tr key={d.id} className="hover:bg-slate-50 dark:hover:bg-white/[0.02]">
                  <td className="px-5 py-3.5 font-semibold flex items-center gap-2"><FileCheck2 size={14} className="text-gold-400" /> {d.name}</td>
                  <td className="px-5 py-3.5 text-slate-500">{d.stage}</td>
                  <td className="px-5 py-3.5 font-mono">{d.version}</td>
                  <td className="px-5 py-3.5">
                    <button onClick={() => cycleStatus(d.id)} className={`rounded-full px-2.5 py-1 text-[10px] font-mono font-bold transition ${
                      d.status === 'Ready' ? 'bg-emerald-500/15 text-emerald-500' :
                      d.status === 'Pending Review' ? 'bg-amber-500/15 text-amber-500' :
                      'bg-slate-200 dark:bg-white/10 text-slate-600 dark:text-slate-300'
                    }`}>
                      {d.status}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 8. COMMERCIAL GUARDRAILS & PREDICTIVE ALERTS                               */
/* -------------------------------------------------------------------------- */
export function GuardrailsAlertsModule() {
  const [maxAutoValue, setMaxAutoValue] = useState(50000);
  const [minTier, setMinTier] = useState('Tier 1 Verified');
  const [requireSanctions, setRequireSanctions] = useState(true);
  const [alerts, setAlerts] = useState([
    { id: 'a1', severity: 'High', title: 'Sanctions screening renewal reminder', body: 'All cross-border counterparties require periodic screening before LC issuance.', done: false },
    { id: 'a2', severity: 'Medium', title: 'Freight volatility on ID → East Africa corridor', body: '20\'/40\' container rates show ±11% quarterly variance; lock quotes with validity window.', done: false },
    { id: 'a3', severity: 'Info', title: 'Document completeness nudge', body: 'ISCC certificate check recommended for UCO shipments heading to Rotterdam.', done: false },
  ]);

  return (
    <div className="space-y-6 tv-enter">
      <div>
        <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-gold-500 dark:text-gold-400">
          <ShieldAlert size={13} /> Guardrails & Predictive Alerts
        </div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold mt-1">Policy limits and proactive risk signals</h1>
      </div>

      <div className="grid lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5 tv-card p-5 space-y-4">
          <h3 className="font-display font-bold text-base">Commercial Guardrails</h3>
          <label className="block text-xs">
            <span className="text-slate-500">Dual-Approval Threshold (USD)</span>
            <input type="number" value={maxAutoValue} onChange={(e) => setMaxAutoValue(Number(e.target.value) || 0)} className="mt-1 w-full rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#070d18] px-3 py-2 font-mono" />
          </label>
          <label className="block text-xs">
            <span className="text-slate-500">Minimum Counterparty Verification</span>
            <select value={minTier} onChange={(e) => setMinTier(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#070d18] px-3 py-2">
              <option>Tier 1 Verified</option>
              <option>Sanctions Checked</option>
              <option>Enhanced Verified</option>
              <option>Transaction Verified</option>
            </select>
          </label>
          <label className="flex items-center justify-between text-xs pt-2">
            <span>Block un-screened cross-border deals</span>
            <input type="checkbox" checked={requireSanctions} onChange={(e) => setRequireSanctions(e.target.checked)} className="accent-[#d8b65c] w-4 h-4" />
          </label>
        </div>

        <div className="lg:col-span-7 space-y-3">
          {alerts.map((a) => (
            <div key={a.id} className={`tv-card p-4 flex items-start justify-between gap-4 ${a.done ? 'opacity-55' : ''}`}>
              <div>
                <div className="flex items-center gap-2">
                  <span className={`rounded px-2 py-0.5 text-[10px] font-mono uppercase font-bold ${
                    a.severity === 'High' ? 'bg-rose-500/15 text-rose-500' :
                    a.severity === 'Medium' ? 'bg-amber-500/15 text-amber-500' :
                    'bg-sky-500/15 text-sky-400'
                  }`}>{a.severity}</span>
                  <span className="font-bold text-sm">{a.title}</span>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5">{a.body}</p>
              </div>
              <button
                onClick={() => setAlerts((prev) => prev.map((x) => x.id === a.id ? { ...x, done: !x.done } : x))}
                className="shrink-0 rounded-lg border border-slate-200 dark:border-white/10 px-3 py-1.5 text-[11px] font-semibold hover:border-gold-400/50"
              >
                {a.done ? 'Reviewed ✓' : 'Acknowledge'}
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 9. TRADE MEMORY, DATA FABRIC & ENTITIES                                    */
/* -------------------------------------------------------------------------- */
export function TradeMemoryFabricModule() {
  return (
    <div className="space-y-6 tv-enter">
      <div>
        <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-gold-500 dark:text-gold-400">
          <Database size={13} /> Data Fabric & Trade Memory
        </div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold mt-1">Evidence hierarchy & entity relationship graph</h1>
      </div>

      <div className="grid md:grid-cols-3 gap-4">
        {[
          { rank: 'Level 1', title: 'Official / Authoritative', desc: 'Government registries (AHU/NIB), official customs notices, sanctions lists.' },
          { rank: 'Level 2', title: 'Verified Provider Evidence', desc: 'Connected KYB/UBO APIs, bank/payment settlement webhooks (Xendit/Midtrans).' },
          { rank: 'Level 3', title: 'Licensed Commercial Data', desc: 'Bill of Lading feeds, AIS schedules, commodity pricing benchmarks.' },
          { rank: 'Level 4', title: 'Customer Documentation', desc: 'Uploaded certificates, COA, COO, packing lists, signed SPAs.' },
          { rank: 'Level 5', title: 'Derived / AI Inference', desc: 'Match scores, parsed demand objects, risk weights (always labeled).' },
          { rank: 'Level 6', title: 'Unverified Claims', desc: 'Self-declared capacities or user bios — never promoted as verified.' },
        ].map((l) => (
          <div key={l.rank} className="tv-card p-4">
            <div className="font-mono text-[10px] uppercase text-gold-500 font-bold">{l.rank}</div>
            <div className="font-bold text-sm mt-1">{l.title}</div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5">{l.desc}</p>
          </div>
        ))}
      </div>

      <div className="tv-card p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-display font-bold text-base">Global Entities Directory (Public-Safe Curated)</h3>
          <EvidencePill label="CURATED" />
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-3">
          {PUBLIC_COUNTERPARTIES.map((cp) => (
            <div key={cp.id} className="rounded-xl border border-slate-200 dark:border-white/10 p-3.5 text-xs">
              <div className="flex justify-between gap-2">
                <span className="font-bold">{cp.alias}</span>
                <span className="font-mono text-emerald-500">{cp.readinessScore}</span>
              </div>
              <div className="text-[11px] text-slate-500 mt-0.5">{cp.role} · {cp.country} · {cp.tier}</div>
              <div className="mt-2 flex flex-wrap gap-1">
                {cp.focus.map((f) => <span key={f} className="rounded bg-slate-100 dark:bg-white/[0.06] px-1.5 py-0.5 text-[10px]">{f}</span>)}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 10. INTERACTIVE AI TRADE COPILOT                                           */
/* -------------------------------------------------------------------------- */
interface ChatMsg { role: 'ai' | 'user'; text: string; tag?: string; }

export function AITradeCopilotModule({ onNavigate }: { onNavigate: (v: string) => void }) {
  const { userData } = useAuth();
  const [input, setInput] = useState('');
  const [msgs, setMsgs] = useState<ChatMsg[]>([
    {
      role: 'ai',
      tag: 'BOUNDED AI',
      text: `Hello ${userData?.name?.split(' ')[0] || 'Trader'}. I am your Tradevance AI Copilot (${userData?.role || 'Buyer'} scope). Paste any procurement demand, ask about Incoterms, DLC vs LC, HS codes, or 3D container stowage. I never execute material transactions without your explicit approval.`,
    },
  ]);

  const reply = (q: string): ChatMsg => {
    const low = q.toLowerCase();
    if (low.includes('mt') || low.includes('ton') || low.includes('cif') || low.includes('fob') || low.includes('buy') || low.includes('source')) {
      const p = parseTradeDemand(q);
      return {
        role: 'ai',
        tag: 'MODEL_INFERENCE',
        text: `Structured Requirement Detected:\n• Commodity: ${p.commodity} (HS ${p.hsCode})\n• Quantity: ${p.quantity} ${p.unit} | Incoterm: ${p.incoterm}\n• Destination: ${p.destination}\n• Suggested Payment: ${p.payment}\n• Confidence: ${p.confidence}%\n\nOpen "AI Demand Intake" to review ambiguities and publish an RFQ with human approval.`,
      };
    }
    if (low.includes('lc') || low.includes('dlc') || low.includes('payment')) {
      return {
        role: 'ai',
        tag: 'EVIDENCE GUIDANCE',
        text: `Payment Risk Guidance: For first-time cross-border corridors above $100K, Confirmed DLC at Sight minimizes non-payment and non-delivery risk. Pair with SGS inspection at load port before release. Visit "Trade Finance" to review risk gate readiness.`,
      };
    }
    if (low.includes('container') || low.includes('3d') || low.includes('load') || low.includes('cbm')) {
      return {
        role: 'ai',
        tag: 'TOOL LINK',
        text: `Our interactive 3D Container Load Optimizer simulates 20' GP (33.2 CBM), 40' GP (67.7 CBM), and 40' HC (76.4 CBM) with payload vs volume constraints and CO₂/MT. Open "Logistics & 3D Load" to simulate your exact cargo dimensions.`,
      };
    }
    if (low.includes('verify') || low.includes('kyb') || low.includes('sanction')) {
      return {
        role: 'ai',
        tag: 'TRUST LADDER',
        text: `Tradevance uses a 4-tier Evidence Ladder:\n1. Registry Verified (NIB/AHU/official registry)\n2. Sanctions Checked (time-bounded screening)\n3. Enhanced Verified (KYB/UBO — provider-gated)\n4. Transaction Verified (risk gate + controls)\n\nCurrent org status: ${userData?.verificationStatus || 'Unverified'}.`,
      };
    }
    return {
      role: 'ai',
      tag: 'ASSISTANT',
      text: `I can help you parse demands (e.g., "500 MT Sulphur CIF Mombasa DLC"), normalize FOB vs CIF quotes, simulate 3D container loads, or guide verification steps. Remember: all material actions require explicit human authorization.`,
    };
  };

  const send = (custom?: string) => {
    const q = (custom ?? input).trim();
    if (!q) return;
    setMsgs((prev) => [...prev, { role: 'user', text: q }, reply(q)]);
    if (!custom) setInput('');
  };

  return (
    <div className="space-y-4 tv-enter h-full flex flex-col">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-gold-500 dark:text-gold-400">
            <Bot size={13} /> Tradevance AI Copilot <EvidencePill label="BOUNDED AI" />
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold mt-1">Governed trade intelligence assistant</h1>
        </div>
        <div className="flex gap-2">
          <button onClick={() => onNavigate('AI Demand Intake')} className="rounded-lg border border-slate-200 dark:border-white/10 px-3 py-1.5 text-xs font-semibold hover:border-gold-400/50">AI Demand Intake</button>
          <button onClick={() => onNavigate('Quote Intelligence')} className="rounded-lg border border-slate-200 dark:border-white/10 px-3 py-1.5 text-xs font-semibold hover:border-gold-400/50">Quote Normalizer</button>
        </div>
      </div>

      <div className="tv-card flex-1 min-h-[420px] flex flex-col overflow-hidden">
        <div className="flex-1 overflow-y-auto custom-scrollbar p-5 space-y-4">
          {msgs.map((m, i) => (
            <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-xl rounded-2xl px-4 py-3 text-sm whitespace-pre-line leading-relaxed ${
                m.role === 'user'
                  ? 'bg-gold-400 text-obsidian-950 font-medium'
                  : 'bg-slate-100 dark:bg-white/[0.05] border border-slate-200 dark:border-white/10 text-slate-800 dark:text-slate-100'
              }`}>
                {m.tag && <div className="mb-1 text-[10px] font-mono uppercase tracking-wider text-gold-600 dark:text-gold-300 font-bold">{m.tag}</div>}
                {m.text}
              </div>
            </div>
          ))}
        </div>

        <div className="border-t border-slate-200 dark:border-white/10 p-4 space-y-2.5 bg-slate-50/70 dark:bg-[#070d18]">
          <div className="flex flex-wrap gap-1.5">
            {['Parse 500 MT Sulphur CIF Mombasa DLC', 'When should I use Confirmed DLC?', 'Explain the 4-tier verification ladder', 'Simulate 3D container load'].map((p) => (
              <button key={p} onClick={() => send(p)} className="rounded-lg border border-slate-200 dark:border-white/10 bg-white dark:bg-white/[0.03] px-2.5 py-1 text-[11px] text-slate-600 dark:text-slate-300 hover:border-gold-400/50 transition">
                {p}
              </button>
            ))}
          </div>
          <div className="flex gap-2">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && send()}
              placeholder="Ask about sourcing, Incoterms, HS codes, DLC, or paste a demand..."
              className="flex-1 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0b1424] px-4 py-2.5 text-sm focus:border-gold-400 focus:outline-none"
            />
            <button onClick={() => send()} className="tv-gold-btn rounded-xl px-5 py-2.5 text-sm inline-flex items-center gap-1.5">
              <Send size={15} /> Send
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 11. LEGAL, PROFILE & INTEGRATIONS                                          */
/* -------------------------------------------------------------------------- */
export function LegalProfileModule() {
  const { currentUser, userData, refreshUserData } = useAuth();
  const [company, setCompany] = useState(userData?.company || '');
  const [country, setCountry] = useState(userData?.country || 'Indonesia');
  const [saved, setSaved] = useState('');

  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;
    try {
      await updateDoc(doc(db, 'users', currentUser.uid), { company, country });
      if (userData?.organizationId) {
        await updateDoc(doc(db, 'organizations', userData.organizationId), { name: company, country });
      }
      await refreshUserData();
      setSaved('Profile saved to Firestore.');
    } catch (err: any) {
      setSaved(`Save note: ${err.message}`);
    }
  };

  return (
    <div className="space-y-6 tv-enter">
      <div>
        <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-gold-500 dark:text-gold-400">
          <Building2 size={13} /> Organization, Legal & Integrations
        </div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold mt-1">Company profile, provider status & legal lifecycle</h1>
      </div>

      <div className="grid lg:grid-cols-12 gap-5">
        <form onSubmit={saveProfile} className="lg:col-span-5 tv-card p-5 space-y-4">
          <h3 className="font-display font-bold text-base">Organization Profile</h3>
          <label className="block text-xs">
            <span className="text-slate-500">Legal Entity Name</span>
            <input value={company} onChange={(e) => setCompany(e.target.value)} className="mt-1 w-full rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#070d18] px-3 py-2 text-sm" />
          </label>
          <label className="block text-xs">
            <span className="text-slate-500">Country / Jurisdiction</span>
            <input value={country} onChange={(e) => setCountry(e.target.value)} className="mt-1 w-full rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#070d18] px-3 py-2 text-sm" />
          </label>
          <div className="rounded-xl bg-slate-50 dark:bg-white/[0.03] p-3 text-xs flex justify-between">
            <span>Role Authority</span><span className="font-mono font-bold text-gold-500">{userData?.role}</span>
          </div>
          <div className="rounded-xl bg-slate-50 dark:bg-white/[0.03] p-3 text-xs flex justify-between">
            <span>Verification</span><span className="font-mono font-bold">{userData?.verificationStatus || 'Unverified'}</span>
          </div>
          <button type="submit" className="tv-gold-btn w-full rounded-xl py-2.5 text-xs">Save Changes</button>
          {saved && <div className="text-xs text-emerald-500 flex items-center gap-1.5"><Check size={13} /> {saved}</div>}
        </form>

        <div className="lg:col-span-7 tv-card p-5 space-y-3">
          <h3 className="font-display font-bold text-base">Legal & Compliance Center</h3>
          <div className="grid sm:grid-cols-2 gap-2.5">
            {LEGAL_DOCUMENTS.map((d) => (
              <div key={d.id} className="rounded-xl border border-slate-200 dark:border-white/10 p-3 text-xs">
                <div className="font-bold">{d.title}</div>
                <div className="text-[10px] font-mono text-gold-500 mt-0.5">{d.version} · {d.status}</div>
                <div className="text-[11px] text-slate-500 mt-1">{d.ref}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="tv-card p-5">
        <h3 className="font-display font-bold text-base mb-4">Connected Integrations & Provider Boundaries</h3>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {INTEGRATION_PROVIDERS.map((p) => (
            <div key={p.id} className="rounded-xl border border-slate-200 dark:border-white/10 p-3.5 text-xs flex flex-col justify-between gap-2">
              <div>
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="font-mono text-[10px] uppercase text-slate-400">{p.layer}</span>
                  <EvidencePill label={p.status} />
                </div>
                <div className="font-bold">{p.name}</div>
                <p className="text-[11px] text-slate-500 mt-1">{p.detail}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
