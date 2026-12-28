export type EvidenceLevel =
  | 'OFFICIAL'
  | 'CURATED'
  | 'CALCULATED'
  | 'MODEL_INFERENCE'
  | 'IN_INTEGRATION';

export type VerificationTier =
  | 'Unverified'
  | 'Tier 1 Pending'
  | 'Tier 2 Pending'
  | 'Pending Verification'
  | 'Tier 1 Verified'
  | 'Tier 2 Verified'
  | 'Verified'
  | 'Enterprise Verified'
  | 'Transaction Verified';

export function isVerifiedTier(status?: string): boolean {
  if (!status) return false;
  return [
    'Tier 1 Verified',
    'Tier 2 Verified',
    'Verified',
    'Enterprise Verified',
    'Transaction Verified',
    'Registry Verified',
    'Enhanced Verified',
  ].includes(status);
}

export function getVerificationLevel(status?: string): number {
  if (!status) return 0;
  if (status === 'Transaction Verified') return 4;
  if (status === 'Tier 2 Verified' || status === 'Enterprise Verified' || status === 'Enhanced Verified') return 3;
  if (status === 'Sanctions Checked') return 2;
  if (status === 'Tier 1 Verified' || status === 'Verified' || status === 'Registry Verified') return 1;
  return 0;
}

export interface PortHub {
  id: string;
  name: string;
  country: string;
  region: 'Indonesia' | 'SEA' | 'India' | 'Gulf' | 'Africa' | 'Europe' | 'East Asia' | 'Americas';
  lat: number;
  lng: number;
  role: 'Origin Hub' | 'Strategic Corridor' | 'Destination Hub';
  primaryCommodities: string[];
  avgTransitFromJktDays: number;
}

export const PORT_HUBS: PortHub[] = [
  { id: 'jkt', name: 'Tanjung Priok (Jakarta)', country: 'Indonesia', region: 'Indonesia', lat: -6.1, lng: 106.88, role: 'Origin Hub', primaryCommodities: ['Activated Carbon', 'Caustic Soda', 'CPO / Biofuel'], avgTransitFromJktDays: 0 },
  { id: 'sub', name: 'Tanjung Perak (Surabaya)', country: 'Indonesia', region: 'Indonesia', lat: -7.2, lng: 112.73, role: 'Origin Hub', primaryCommodities: ['Industrial Salt', 'Sulphur', 'Carbon Black'], avgTransitFromJktDays: 2 },
  { id: 'sgp', name: 'Port of Singapore', country: 'Singapore', region: 'SEA', lat: 1.26, lng: 103.82, role: 'Strategic Corridor', primaryCommodities: ['Transshipment Hub', 'Energy Oil', 'Chemicals'], avgTransitFromJktDays: 3 },
  { id: 'pkg', name: 'Port Klang', country: 'Malaysia', region: 'SEA', lat: 3.0, lng: 101.39, role: 'Strategic Corridor', primaryCommodities: ['CPO / UCO', 'Rubber Inputs'], avgTransitFromJktDays: 4 },
  { id: 'mun', name: 'Mundra Port', country: 'India', region: 'India', lat: 22.74, lng: 69.7, role: 'Destination Hub', primaryCommodities: ['Sulphur', 'Thermal Coal', 'Caustic Soda'], avgTransitFromJktDays: 14 },
  { id: 'jea', name: 'Jebel Ali (Dubai)', country: 'UAE', region: 'Gulf', lat: 25.0, lng: 55.06, role: 'Strategic Corridor', primaryCommodities: ['Sulphur', 'Industrial Inputs', 'Energy'], avgTransitFromJktDays: 17 },
  { id: 'mba', name: 'Port of Mombasa', country: 'Kenya', region: 'Africa', lat: -4.04, lng: 39.67, role: 'Destination Hub', primaryCommodities: ['Activated Carbon', 'Fertilizer Inputs', 'Caustic Soda'], avgTransitFromJktDays: 21 },
  { id: 'tgt', name: 'Port of Tanga', country: 'Tanzania', region: 'Africa', lat: -5.07, lng: 39.1, role: 'Destination Hub', primaryCommodities: ['Sulphur', 'Mining Inputs', 'Industrial Salt'], avgTransitFromJktDays: 23 },
  { id: 'los', name: 'Apapa / Lagos', country: 'Nigeria', region: 'Africa', lat: 6.44, lng: 3.36, role: 'Destination Hub', primaryCommodities: ['Caustic Soda', 'Industrial Chemicals', 'CPO'], avgTransitFromJktDays: 31 },
  { id: 'rtm', name: 'Port of Rotterdam', country: 'Netherlands', region: 'Europe', lat: 51.92, lng: 4.48, role: 'Destination Hub', primaryCommodities: ['UCO / Biofuel', 'Copper Cathode', 'Activated Carbon'], avgTransitFromJktDays: 28 },
  { id: 'sha', name: 'Port of Shanghai', country: 'China', region: 'East Asia', lat: 31.23, lng: 121.47, role: 'Strategic Corridor', primaryCommodities: ['Copper Cathode', 'Carbon Black', 'Coal'], avgTransitFromJktDays: 9 },
  { id: 'pus', name: 'Port of Busan', country: 'South Korea', region: 'East Asia', lat: 35.1, lng: 129.04, role: 'Destination Hub', primaryCommodities: ['Activated Carbon', 'Energy Oil', 'Metals'], avgTransitFromJktDays: 11 },
  { id: 'hou', name: 'Port of Houston', country: 'United States', region: 'Americas', lat: 29.73, lng: -95.26, role: 'Destination Hub', primaryCommodities: ['Activated Carbon', 'Specialty Chemicals', 'Carbon Black'], avgTransitFromJktDays: 38 },
];

export interface TradeCorridor {
  from: string;
  to: string;
  label: string;
  commodity: string;
  transitDays: number;
  estFreightPerMT: number;
  priority: 'Core' | 'Expansion' | 'Global';
}

export const TRADE_CORRIDORS: TradeCorridor[] = [
  { from: 'jkt', to: 'sgp', label: 'ID → SG', commodity: 'Chemicals & Energy', transitDays: 3, estFreightPerMT: 28, priority: 'Core' },
  { from: 'jkt', to: 'mun', label: 'ID → IN', commodity: 'Coal & Caustic Soda', transitDays: 14, estFreightPerMT: 42, priority: 'Core' },
  { from: 'jkt', to: 'jea', label: 'ID → UAE', commodity: 'Activated Carbon & Oil', transitDays: 17, estFreightPerMT: 54, priority: 'Core' },
  { from: 'sub', to: 'mba', label: 'ID → KE', commodity: 'Industrial Inputs', transitDays: 21, estFreightPerMT: 76, priority: 'Expansion' },
  { from: 'sub', to: 'tgt', label: 'ID → TZ', commodity: 'Sulphur & Mining Support', transitDays: 23, estFreightPerMT: 82, priority: 'Expansion' },
  { from: 'jkt', to: 'los', label: 'ID → NG', commodity: 'Caustic Soda & CPO', transitDays: 31, estFreightPerMT: 112, priority: 'Expansion' },
  { from: 'jkt', to: 'rtm', label: 'ID → EU', commodity: 'UCO & Biofuel Feedstock', transitDays: 28, estFreightPerMT: 94, priority: 'Global' },
  { from: 'jkt', to: 'sha', label: 'ID → CN', commodity: 'Copper & Minerals', transitDays: 9, estFreightPerMT: 36, priority: 'Core' },
  { from: 'jkt', to: 'pus', label: 'ID → KR', commodity: 'Activated Carbon', transitDays: 11, estFreightPerMT: 41, priority: 'Global' },
  { from: 'jkt', to: 'hou', label: 'ID → US', commodity: 'Specialty Inputs', transitDays: 38, estFreightPerMT: 138, priority: 'Global' },
];

export interface CommodityItem {
  id: string;
  name: string;
  hsCode: string;
  sector: 'Chemicals & Process' | 'Energy & Biofuel' | 'Metals & Minerals' | 'Rubber & Carbon' | 'Fertilizer Inputs';
  grade: string;
  indicativeRangeUsd: string;
  moq: string;
  incoterms: string[];
  originFocus: string[];
  image: string;
  evidence: EvidenceLevel;
  summary: string;
  riskTag: 'Low' | 'Moderate' | 'Controlled';
}

export const COMMODITY_UNIVERSE: CommodityItem[] = [
  {
    id: 'activated-carbon',
    name: 'Activated Carbon (Coconut Shell)',
    hsCode: '3802.10',
    sector: 'Chemicals & Process',
    grade: 'Iodine 900–1100 mg/g · Mesh 8×30 / 12×40',
    indicativeRangeUsd: '$1,450 – $1,890 / MT',
    moq: '20 MT (1×40\' HC)',
    incoterms: ['FOB', 'CFR', 'CIF'],
    originFocus: ['Indonesia', 'Philippines', 'Sri Lanka'],
    image: '/assets/commodity-chem.webp',
    evidence: 'CURATED',
    summary: 'High-demand gold recovery, water treatment, and air purification media exported from Indonesian coconut hubs.',
    riskTag: 'Low',
  },
  {
    id: 'caustic-soda',
    name: 'Caustic Soda (Pearls / Flakes)',
    hsCode: '2815.11',
    sector: 'Chemicals & Process',
    grade: 'NaOH 99% Min Industrial Grade',
    indicativeRangeUsd: '$460 – $585 / MT',
    moq: '25 MT (1×20\' GP)',
    incoterms: ['FOB', 'CIF', 'DAP'],
    originFocus: ['Indonesia', 'China', 'Saudi Arabia', 'India'],
    image: '/assets/commodity-chem.webp',
    evidence: 'CURATED',
    summary: 'Essential process alkali for alumina refining, pulp & paper, textile, and water neutralization plants.',
    riskTag: 'Moderate',
  },
  {
    id: 'sulphur',
    name: 'Sulphur (Granular / Lumps)',
    hsCode: '2503.00',
    sector: 'Fertilizer Inputs',
    grade: 'Purity 99.5% Min · Bright Yellow',
    indicativeRangeUsd: '$148 – $210 / MT',
    moq: '500 MT – 10,000 MT',
    incoterms: ['FOB', 'CFR', 'CIF'],
    originFocus: ['UAE', 'Qatar', 'Oman', 'Indonesia'],
    image: '/assets/commodity-chem.webp',
    evidence: 'CURATED',
    summary: 'Core industrial feedstock for sulphuric acid, phosphate fertilizers, and nickel HPAL leaching operations.',
    riskTag: 'Moderate',
  },
  {
    id: 'carbon-black',
    name: 'Carbon Black (N220 / N330 / N550)',
    hsCode: '2803.00',
    sector: 'Rubber & Carbon',
    grade: 'ASTM D1765 Tyre & Rubber Grade',
    indicativeRangeUsd: '$1,080 – $1,340 / MT',
    moq: '20 MT Jumbo Bags',
    incoterms: ['FOB', 'CIF', 'DDP'],
    originFocus: ['Indonesia', 'India', 'Thailand', 'China'],
    image: '/assets/commodity-metals.webp',
    evidence: 'CURATED',
    summary: 'Reinforcing industrial filler for automotive tyres, conveyor belts, seals, and technical elastomers.',
    riskTag: 'Low',
  },
  {
    id: 'copper-cathode',
    name: 'Copper Cathode (Grade A)',
    hsCode: '7403.11',
    sector: 'Metals & Minerals',
    grade: 'Cu 99.9935% Min · LME-aligned spec',
    indicativeRangeUsd: 'Benchmark-indexed',
    moq: '100 MT – 1,000 MT',
    incoterms: ['CIF', 'FOB', 'EXW'],
    originFocus: ['Indonesia', 'DRC / Zambia', 'Chile'],
    image: '/assets/commodity-metals.webp',
    evidence: 'IN_INTEGRATION',
    summary: 'High-value electrolytic copper requiring enhanced KYB, sanctions screening, and confirmed DLC settlement.',
    riskTag: 'Controlled',
  },
  {
    id: 'cpo-uco',
    name: 'CPO / Used Cooking Oil (UCO)',
    hsCode: '1511.10 / 1518.00',
    sector: 'Energy & Biofuel',
    grade: 'ISCC-eligible · FFA < 5% (UCO)',
    indicativeRangeUsd: '$890 – $1,120 / MT',
    moq: '100 MT Flexitank / Bulk',
    incoterms: ['FOB', 'CIF'],
    originFocus: ['Indonesia', 'Malaysia'],
    image: '/assets/commodity-oil.webp',
    evidence: 'CURATED',
    summary: 'Traceable bio-energy and SAF feedstock moving along Southeast Asia → Rotterdam & East Asia corridors.',
    riskTag: 'Moderate',
  },
  {
    id: 'thermal-coal',
    name: 'Thermal Coal (GAR 4200–5800)',
    hsCode: '2701.12',
    sector: 'Energy & Biofuel',
    grade: 'Indonesian Steam Coal · Low Sulphur',
    indicativeRangeUsd: 'Index-linked (ICI / Newcastle)',
    moq: '5,000 MT – 50,000 MT',
    incoterms: ['FOB', 'CFR', 'CIF'],
    originFocus: ['Indonesia (Kalimantan / Sumatra)'],
    image: '/assets/commodity-metals.webp',
    evidence: 'IN_INTEGRATION',
    summary: 'Power generation and cement kiln energy supply with structured survey and laytime governance.',
    riskTag: 'Controlled',
  },
  {
    id: 'industrial-salt',
    name: 'Industrial Salt (Washed Coarse)',
    hsCode: '2501.00',
    sector: 'Chemicals & Process',
    grade: 'NaCl 97.5–99.2% · Low Mg/Ca',
    indicativeRangeUsd: '$48 – $78 / MT',
    moq: '1,000 MT Bulk / Jumbo Bag',
    incoterms: ['FOB', 'CFR', 'CIF'],
    originFocus: ['India', 'Australia', 'Indonesia'],
    image: '/assets/commodity-oil.webp',
    evidence: 'CURATED',
    summary: 'Chlor-alkali, textile dyeing, leather processing, and water softening bulk raw material.',
    riskTag: 'Low',
  },
];

export interface PublicCounterparty {
  id: string;
  alias: string;
  role: 'Buyer' | 'Seller';
  region: string;
  country: string;
  focus: string[];
  tier: 'Registry Verified' | 'Sanctions Checked' | 'Enhanced Verified' | 'Transaction Verified';
  annualBand: string;
  readinessScore: number;
  note: string;
}

export const PUBLIC_COUNTERPARTIES: PublicCounterparty[] = [
  { id: 'cp-01', alias: 'Nusantara Carbon Processing', role: 'Seller', region: 'Indonesia', country: 'Indonesia', focus: ['Activated Carbon', 'Coconut Shell'], tier: 'Enhanced Verified', annualBand: '$5M–$15M', readinessScore: 94, note: 'Export-ready capacity · Tanjung Priok & Bitung dispatch' },
  { id: 'cp-02', alias: 'East Africa Mineral Inputs Ltd.', role: 'Buyer', region: 'East Africa', country: 'Tanzania', focus: ['Sulphur', 'Caustic Soda', 'Activated Carbon'], tier: 'Transaction Verified', annualBand: '$10M–$25M', readinessScore: 96, note: 'Recurring industrial demand · Tanga & Dar es Salaam ports' },
  { id: 'cp-03', alias: 'Meridian Alkali Industries', role: 'Seller', region: 'Gulf', country: 'UAE', focus: ['Sulphur', 'Caustic Soda'], tier: 'Enhanced Verified', annualBand: '$25M+', readinessScore: 92, note: 'Bulk granular sulphur · Jebel Ali loading terminal' },
  { id: 'cp-04', alias: 'Jawa Elastomer Supply Group', role: 'Buyer', region: 'Indonesia', country: 'Indonesia', focus: ['Carbon Black', 'Process Oils'], tier: 'Registry Verified', annualBand: '$5M–$15M', readinessScore: 88, note: 'Quarterly contract sourcing · Surabaya / Cikarang' },
  { id: 'cp-05', alias: 'Gujarat Chlor-Chem Exports', role: 'Seller', region: 'India', country: 'India', focus: ['Industrial Salt', 'Caustic Soda'], tier: 'Sanctions Checked', annualBand: '$10M–$25M', readinessScore: 86, note: 'Mundra FOB dispatch · SGS inspection ready' },
  { id: 'cp-06', alias: 'Rotterdam Bio-Feedstock Desk', role: 'Buyer', region: 'Europe', country: 'Netherlands', focus: ['CPO / UCO', 'Biofuel Inputs'], tier: 'Transaction Verified', annualBand: '$50M+', readinessScore: 97, note: 'ISCC documentation mandatory · CIF Rotterdam' },
];

export const LIFECYCLE_STAGES = [
  { id: '01', name: 'Discover & Demand', layer: 'Public / AI', desc: 'Explore public-safe network or submit natural-language demand.' },
  { id: '02', name: 'Qualify', layer: 'Trust', desc: 'Verify entity registries, documents, and initial compliance signals.' },
  { id: '03', name: 'Match', layer: 'AI Layer', desc: 'Demand-to-supply ranking with transparent fit & evidence reasons.' },
  { id: '04', name: 'Introduction', layer: 'Control', desc: 'Scope-controlled counterparty reveal preventing leakage & spam.' },
  { id: '05', name: 'RFQ & Tenders', layer: 'Transaction', desc: 'Structured specification broadcast only to eligible verified sellers.' },
  { id: '06', name: 'Quotes', layer: 'Transaction', desc: 'Server-derived seller identity with standardized commercial fields.' },
  { id: '07', name: 'Negotiation', layer: 'Intelligence', desc: 'Quote Intelligence normalizes price, freight, Incoterms & payment.' },
  { id: '08', name: 'Commercial Decision', layer: 'Human Gate', desc: 'Decision Mesh surfaces trade-offs; humans approve award.' },
  { id: '09', name: 'Trade Room', layer: 'Transaction', desc: 'Governed deal room with milestones, messages & versioned docs.' },
  { id: '10', name: 'Contract & Docs', layer: 'Compliance', desc: 'SPA, PO, COA, COO, B/L, LC draft verification checklist.' },
  { id: '11', name: 'Finance / Payment', layer: 'Provider Gate', desc: 'Xendit/Midtrans readiness & DLC/escrow risk-gated workflow.' },
  { id: '12', name: 'Logistics', layer: '3D & Freight', desc: '3D container load optimization, freight bench & routing.' },
  { id: '13', name: 'Execution', layer: 'Operations', desc: 'Production, SGS inspection, vessel booking & bill of lading.' },
  { id: '14', name: 'Settlement / Close', layer: 'Reconcile', desc: 'Provider-confirmed settlement state & auditable closure.' },
  { id: '15', name: 'Trade Memory', layer: 'Moat', desc: 'Consented post-trade evidence compounds future intelligence.' },
];

export const VERIFICATION_LADDER = [
  {
    level: 'Tier 1',
    name: 'Registry Verified',
    badge: 'Identity Evidence',
    scope: 'Official business registration (NIB / AHU / corporate registry) matched to legal entity.',
    caveat: 'Confirms legal existence; not a performance or credit guarantee.',
    unlocks: ['Create structured RFQs', 'Submit seller profiles', 'View eligible demand summaries'],
  },
  {
    level: 'Tier 2',
    name: 'Sanctions Checked',
    badge: 'Time-Bounded Screening',
    scope: 'Pre-screening against restricted-party and export-control reference lists.',
    caveat: 'Point-in-time screening signal; not legal clearance.',
    unlocks: ['Controlled introductions', 'RFQ response & quoting', 'Cross-border corridor alerts'],
  },
  {
    level: 'Tier 3',
    name: 'Enhanced Verified',
    badge: 'KYB / UBO (Provider-Gated)',
    scope: 'Beneficial ownership (UBO), director verification, and trade history corroboration via KYB partner.',
    caveat: 'Provider-dependent status marked live only when KYB API is connected.',
    unlocks: ['Priority AI matching', 'Multi-million RFQ access', 'Verified trust dossier'],
  },
  {
    level: 'Tier 4',
    name: 'Transaction Verified',
    badge: 'Execution-Ready',
    scope: 'Full verification + active transaction risk gate + commercial guardrail compliance.',
    caveat: 'Governs settlement readiness; requires human approval on material steps.',
    unlocks: ['Governed Trade Room execution', 'Payment readiness gate', 'Trade Finance routing'],
  },
];

export const COMPETITOR_MATRIX = [
  {
    name: 'Alibaba / Accio AI',
    category: 'B2B Catalog & AI Search',
    intelligence: 'Limited',
    trust: 'Badge-based',
    load3d: 'No',
    quoteNorm: 'Partial',
    tradeRoom: 'Marketplace only',
    governance: 'Low',
    gap: 'China-centric, high trader/broker noise, weak bulk industrial DLC workflows.',
  },
  {
    name: 'TradeInt',
    category: 'Customs Data Platform',
    intelligence: 'Strong (B/L)',
    trust: 'No KYB',
    load3d: 'No',
    quoteNorm: 'No',
    tradeRoom: 'No',
    governance: 'No',
    gap: 'Read-only data ($999–$12.9k/yr). Cannot run RFQ, verify counterparties, or execute deals.',
  },
  {
    name: 'Volza',
    category: 'Import/Export Data',
    intelligence: 'Strong (B/L)',
    trust: 'Unverified disclaimer',
    load3d: 'No',
    quoteNorm: 'No',
    tradeRoom: 'No',
    governance: 'No',
    gap: 'Data-only without transaction layer or compliance enforcement.',
  },
  {
    name: 'ITC Trade Map 3.0',
    category: 'Macro Statistics',
    intelligence: 'Official HS-6',
    trust: 'No',
    load3d: 'No',
    quoteNorm: 'No',
    tradeRoom: 'No',
    governance: 'No',
    gap: 'Months of reporting lag, mirror data gaps, minimal company contacts.',
  },
  {
    name: 'Globy',
    category: 'B2B + Freight Tools',
    intelligence: 'Minimal',
    trust: 'Basic',
    load3d: 'Yes (3D Load)',
    quoteNorm: 'Freight only',
    tradeRoom: 'No',
    governance: 'No',
    gap: 'Useful calculators, but zero customs intelligence, AI agents, or governed Trade Room.',
  },
  {
    name: 'Freshdi / go4World / GBO',
    category: 'Buy-Request Directories',
    intelligence: 'Low',
    trust: 'Minimal',
    load3d: 'No',
    quoteNorm: 'No',
    tradeRoom: 'No',
    governance: 'No',
    gap: 'High lead noise, legacy UX, no end-to-end execution or auditability.',
  },
  {
    name: 'Tradevance AI OS',
    category: 'AI-Native Global Trade OS',
    intelligence: 'Unified + Evidence-Tagged',
    trust: '4-Tier Evidence Ladder',
    load3d: 'Built-in 3D Optimizer',
    quoteNorm: 'Full Landed Economics',
    tradeRoom: '15-Stage Governed Room',
    governance: 'Human-Approved AI',
    gap: 'End-to-end Operating System combining discovery, trust, 3D logistics, AI & execution.',
    highlight: true,
  },
];

export const PRICING_TIERS = [
  {
    id: 'public',
    name: 'Public Discovery',
    price: '$0',
    cadence: 'Forever free',
    audience: 'Visitors, Researchers & Market Scouts',
    desc: 'Explore curated public-safe networks, commodity taxonomy, 3D corridor map, and methodology.',
    features: [
      'Public Buyer / Seller directory preview',
      'Industrial commodity universe & HS codes',
      'Interactive 3D Global Trade Corridor Globe',
      'Trust ladder & 15-stage workflow guide',
      'Read-only access (no private data exposure)',
    ],
    cta: 'Explore Free',
  },
  {
    id: 'professional',
    name: 'Professional Trade OS',
    price: '$149',
    cadence: '/ month · billed annually',
    audience: 'Active Importers, Exporters & Traders',
    desc: 'Full Buyer or Seller Trade OS with AI Demand Intake, RFQ engine, Quote Intelligence, and 3D Load Optimizer.',
    features: [
      'AI Demand Intake & natural-language parsing',
      'Verified RFQ & Quote Normalization engine',
      '3D Container Load & Landed-Cost Optimizer',
      'Governed Trade Room & document vault',
      'Commercial Guardrails & Predictive Alerts',
      'Standard Tradevance AI Copilot (bounded)',
    ],
    cta: 'Start Professional',
    featured: true,
  },
  {
    id: 'enterprise',
    name: 'Enterprise OS',
    price: 'Custom',
    cadence: 'Multi-seat & API economics',
    audience: 'Industrial Manufacturers & Trading Houses',
    desc: 'Multi-team governance, RBAC, Decision Mesh, Trade Memory, licensed data connectors, and ERP/TMS APIs.',
    features: [
      'Multi-seat RBAC & custom approval policies',
      'Full AI Agent Suite (Procurement, Risk, Finance)',
      'Licensed customs/KYB/sanctions connector slots',
      'Private Trade Memory & deal benchmarking',
      'Priority support & Enterprise DPA',
    ],
    cta: 'Request Enterprise Access',
  },
  {
    id: 'managed',
    name: 'Managed Network',
    price: 'Retainer + Fee',
    cadence: 'Transaction-aligned',
    audience: 'Cross-Border Complex Commodity Deals',
    desc: 'Human-assisted sourcing, site/document verification, negotiation coordination, and end-to-end execution desk.',
    features: [
      'Dedicated Tradevance trade desk operator',
      'Assisted supplier due diligence & inspections',
      'LC / DLC documentation coordination',
      'Freight booking & port discharge oversight',
    ],
    cta: 'Talk to Trade Desk',
  },
];

export const LEGAL_DOCUMENTS = [
  { id: 'tos', title: 'Terms of Service', version: 'v1.1', status: 'Compliance Reviewed', jurisdiction: 'Indonesia / Global', ref: 'PP 71/2019 · UU ITE (UU 1/2024)' },
  { id: 'privacy', title: 'Privacy Policy & PDP Notice', version: 'v1.1', status: 'Compliance Reviewed', jurisdiction: 'ID · EU · SG', ref: 'UU PDP 27/2022 · GDPR · SG PDPA' },
  { id: 'commerce', title: 'Buyer & Seller Participation Terms', version: 'v1.1', status: 'Effective Baseline', jurisdiction: 'Cross-Border B2B', ref: 'Permendag 19/2026 · PP 80/2019 · CISG' },
  { id: 'ai-data', title: 'AI, Data, Trust & Verification Policy', version: 'v1.1', status: 'Published Baseline', jurisdiction: 'Global OS', ref: 'Permendag 19/2026 (Ps. 16 & AI) · Bounded AI' },
  { id: 'cookies', title: 'Cookie & Consent Policy', version: 'v1.1', status: 'Compliance Reviewed', jurisdiction: 'Global', ref: 'UU PDP 27/2022 · ePrivacy / Explicit Consent' },
  { id: 'dpa', title: 'Enterprise Data Processing Addendum', version: 'v1.1', status: 'Available on Request', jurisdiction: 'Enterprise', ref: 'UU PDP · GDPR Art. 28 / SCC Alignment' },
  { id: 'fees', title: 'Billing, Fees, Refunds & Disputes', version: 'v1.1', status: 'In Integration', jurisdiction: 'IDR / International', ref: 'Permendag 19/2026 (Ps. 10 & 14) · UCP 600' },
  { id: 'security', title: 'Sanctions, Export Control & Security', version: 'v1.1', status: 'Published Baseline', jurisdiction: 'Global', ref: 'OFAC · UN · EU · FATF AML/KYB' },
];

export const INTEGRATION_PROVIDERS = [
  { id: 'firebase-auth', name: 'Firebase Identity (Google / Email)', layer: 'Identity', status: 'LIVE' as const, detail: 'Active authentication & session management on tradevance-os.' },
  { id: 'firestore', name: 'Cloud Firestore System of Record', layer: 'Database', status: 'LIVE' as const, detail: 'Tenant-isolated persistence for users, orgs, RFQs, quotes & rooms.' },
  { id: 'xendit', name: 'Xendit Payments (Primary — ID/SEA)', layer: 'Payments', status: 'In Integration' as const, detail: 'Webhook & state-machine boundary built; production KYB & API key onboarding.' },
  { id: 'midtrans', name: 'Midtrans Payments (Fallback — ID)', layer: 'Payments', status: 'In Integration' as const, detail: 'Secondary IDR gateway configured behind feature flag.' },
  { id: 'kyb', name: 'Global KYB / UBO Verification Provider', layer: 'Trust', status: 'In Integration' as const, detail: 'Tier 3 Enhanced Verified activates once provider contract is live.' },
  { id: 'sanctions', name: 'OFAC / UN / EU Sanctions Screening API', layer: 'Compliance', status: 'In Integration' as const, detail: 'Time-bounded automated screening queue wired to Risk Engine.' },
  { id: 'customs', name: 'Licensed Customs & B/L Trade Feed', layer: 'Intelligence', status: 'In Integration' as const, detail: 'Data Fabric schema ready for licensed TradeInt / UN Comtrade feeds.' },
  { id: 'logistics', name: 'AIS Vessel & Container Rate Feed', layer: 'Logistics', status: 'In Integration' as const, detail: 'Real-time carrier schedules plug into 3D Load & Landed-Cost engine.' },
];

export interface ParsedDemand {
  raw: string;
  commodity: string;
  hsCode: string;
  quantity: number;
  unit: string;
  incoterm: string;
  destination: string;
  payment: string;
  confidence: number;
  ambiguities: string[];
  estimatedUnitRange: string;
  matchedSellers: PublicCounterparty[];
}

export function parseTradeDemand(input: string): ParsedDemand {
  const lower = input.toLowerCase();
  const keywordMap: Array<[string[], string]> = [
    [['used cooking oil', 'uco', 'cooking oil', 'cpo', 'palm oil', 'biofuel'], 'cpo-uco'],
    [['activated carbon', 'coconut shell carbon'], 'activated-carbon'],
    [['caustic soda', 'caustic', 'naoh'], 'caustic-soda'],
    [['sulphur', 'sulfur'], 'sulphur'],
    [['carbon black'], 'carbon-black'],
    [['copper cathode', 'copper'], 'copper-cathode'],
    [['thermal coal', 'steam coal', 'coal'], 'thermal-coal'],
    [['industrial salt', 'salt', 'nacl'], 'industrial-salt'],
  ];
  const matchedEntry = keywordMap.find(([kws]) => kws.some((kw) => lower.includes(kw)));
  const matchedCommodity =
    (matchedEntry && COMMODITY_UNIVERSE.find((c) => c.id === matchedEntry[1])) ||
    COMMODITY_UNIVERSE.find((c) => lower.includes(c.name.toLowerCase().split(' (')[0])) ||
    COMMODITY_UNIVERSE[0];

  const qtyMatch = input.match(/([\d,._]+)\s*(mt|ton|tons|tonnes|kg|container|teu|fcl)/i);
  const quantity = qtyMatch ? Number(qtyMatch[1].replace(/[,_]/g, '')) : 500;
  const unit = qtyMatch ? qtyMatch[2].toUpperCase().replace(/TONS?/, 'MT').replace('TONNES', 'MT') : 'MT';

  const incotermMatch = input.match(/\b(cif|fob|cfr|dap|ddp|exw)\b/i);
  const incoterm = incotermMatch ? incotermMatch[1].toUpperCase() : 'CIF';

  const portHit = PORT_HUBS.find((p) =>
    lower.includes(p.country.toLowerCase()) ||
    lower.includes(p.name.toLowerCase().split(' (')[0].replace('port of ', ''))
  );
  const destination = portHit
    ? `${portHit.name}, ${portHit.country}`
    : lower.includes('tanga')
      ? 'Port of Tanga, Tanzania'
      : lower.includes('mombasa')
        ? 'Port of Mombasa, Kenya'
        : lower.includes('rotterdam')
          ? 'Port of Rotterdam, Netherlands'
          : lower.includes('dubai') || lower.includes('jebel')
            ? 'Jebel Ali, UAE'
            : lower.includes('india') || lower.includes('mundra')
              ? 'Mundra Port, India'
              : lower.includes('lagos') || lower.includes('nigeria')
                ? 'Apapa / Lagos, Nigeria'
                : 'Destination port to confirm';

  const payment = /\bdlc\b/i.test(input)
    ? 'Confirmed DLC at Sight'
    : /\blc\b/i.test(input)
      ? 'Irrevocable LC at Sight'
      : /\b(t\/t|tt|telegraphic)\b/i.test(input)
        ? 'T/T (30/70 Milestone)'
        : lower.includes('escrow')
          ? 'Governed Escrow / Trade Finance'
          : 'To be negotiated (LC / TT)';

  const ambiguities: string[] = [];
  if (!qtyMatch) ambiguities.push('Quantity assumed at 500 MT — please confirm exact volume.');
  if (!incotermMatch) ambiguities.push('Incoterm defaulted to CIF — specify FOB/CFR if buyer arranges freight.');
  if (destination.includes('confirm')) ambiguities.push('Discharge port not specified — needed for landed-cost math.');
  if (payment.includes('negotiated')) ambiguities.push('Payment instrument unspecified — LC/DLC recommended for cross-border.');

  const matchedSellers = PUBLIC_COUNTERPARTIES.filter((cp) => cp.role === 'Seller').slice(0, 3);
  const confidence = Math.max(68, 98 - ambiguities.length * 7);

  return {
    raw: input,
    commodity: matchedCommodity.name,
    hsCode: matchedCommodity.hsCode,
    quantity,
    unit,
    incoterm,
    destination,
    payment,
    confidence,
    ambiguities,
    estimatedUnitRange: matchedCommodity.indicativeRangeUsd,
    matchedSellers,
  };
}

export interface LandedCostResult {
  productValue: number;
  freightTotal: number;
  insuranceTotal: number;
  portAndDocs: number;
  dutyEstimate: number;
  financeFee: number;
  totalLanded: number;
  landedPerUnit: number;
}

export function calculateLandedEconomics(params: {
  unitPrice: number;
  quantity: number;
  freightPerUnit: number;
  insurancePct: number;
  dutyPct: number;
  portDocsFlat: number;
  financePct: number;
}): LandedCostResult {
  const productValue = params.unitPrice * params.quantity;
  const freightTotal = params.freightPerUnit * params.quantity;
  const cifBase = productValue + freightTotal;
  const insuranceTotal = cifBase * (params.insurancePct / 100);
  const dutyEstimate = (cifBase + insuranceTotal) * (params.dutyPct / 100);
  const portAndDocs = params.portDocsFlat;
  const financeFee = productValue * (params.financePct / 100);
  const totalLanded = productValue + freightTotal + insuranceTotal + dutyEstimate + portAndDocs + financeFee;
  const landedPerUnit = params.quantity > 0 ? totalLanded / params.quantity : 0;
  return { productValue, freightTotal, insuranceTotal, portAndDocs, dutyEstimate, financeFee, totalLanded, landedPerUnit };
}
