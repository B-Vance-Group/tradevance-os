import React, { useEffect, useState } from 'react';
import {
  Activity, AlertCircle, Bot, Check, CheckCircle2, Database, FileText,
  LogOut, ShieldAlert, ShieldCheck, X, ArrowLeft
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from './AuthContext';
import { db } from './firebase';
import { collection, query, where, getDocs, updateDoc, doc } from 'firebase/firestore';
import { INTEGRATION_PROVIDERS } from './data/tradevanceData';
import ThemeSwitcher from './ThemeSwitcher';

export default function AdminDashboard() {
  const navigate = useNavigate();
  const { currentUser, userData, loading, logout } = useAuth();
  const [tab, setTab] = useState<'kyc' | 'rfqs' | 'ai' | 'providers'>('kyc');

  useEffect(() => {
    if (!loading) {
      if (!currentUser) navigate('/admin');
      else if (userData?.role !== 'Operator') navigate('/dashboard');
    }
  }, [currentUser, userData, loading, navigate]);

  if (loading || !userData || userData.role !== 'Operator') {
    return (
      <div className="min-h-screen bg-[#05080f] text-white flex items-center justify-center font-mono text-xs">
        Verifying Operator Authority…
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-[#f6f7f9] dark:bg-[#05080f] text-slate-900 dark:text-white font-sans">
      <aside className="w-64 bg-white dark:bg-[#080e19] border-r border-slate-200 dark:border-white/[0.08] hidden md:flex flex-col shrink-0">
        <div className="h-16 px-5 flex items-center gap-2.5 border-b border-slate-200 dark:border-white/[0.08]">
          <ShieldAlert className="text-gold-400" size={20} />
          <div>
            <div className="font-display font-bold text-sm leading-none">OPERATOR OS</div>
            <div className="text-[9px] font-mono uppercase tracking-widest text-slate-400 mt-0.5">Control Plane</div>
          </div>
        </div>
        <div className="p-3 flex-1 space-y-1">
          {[
            { id: 'kyc' as const, label: 'KYC / KYB Approvals', icon: ShieldCheck },
            { id: 'rfqs' as const, label: 'Network RFQ Oversight', icon: FileText },
            { id: 'ai' as const, label: 'AI Governance', icon: Bot },
            { id: 'providers' as const, label: 'Provider Health', icon: Database },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setTab(item.id)}
              className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold transition ${
                tab === item.id
                  ? 'bg-gold-400/15 text-gold-600 dark:text-gold-200 border border-gold-400/30'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/[0.04]'
              }`}
            >
              <item.icon size={15} /> {item.label}
            </button>
          ))}
        </div>
        <div className="p-4 border-t border-slate-200 dark:border-white/[0.08] space-y-2.5">
          <div className="text-xs">
            <div className="font-bold">{userData.name}</div>
            <div className="text-[10px] font-mono text-gold-400">{userData.email}</div>
          </div>
          <button onClick={() => navigate('/dashboard')} className="w-full py-2 rounded-lg border border-slate-200 dark:border-white/10 text-xs font-semibold flex items-center justify-center gap-1.5 hover:border-gold-400/40">
            <ArrowLeft size={13} /> User View
          </button>
          <button onClick={async () => { await logout(); navigate('/admin'); }} className="w-full py-2 rounded-lg bg-rose-500/10 border border-rose-500/25 text-rose-500 text-xs font-bold flex items-center justify-center gap-1.5 hover:bg-rose-500/20">
            <LogOut size={13} /> Sign Out
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 tv-glass border-b border-slate-200 dark:border-white/[0.08] px-6 flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-mono text-gold-500 uppercase tracking-wider">
            <Activity size={14} /> Tradevance Internal Control Plane
          </div>
          <ThemeSwitcher />
        </header>

        <main className="flex-1 p-6 lg:p-8 overflow-y-auto max-w-6xl w-full mx-auto">
          {tab === 'kyc' && <AdminKYCManager />}
          {tab === 'rfqs' && <AdminRFQOversight />}
          {tab === 'ai' && (
            <div className="space-y-5 tv-enter">
              <h1 className="font-display text-2xl font-bold">AI Agent Governance</h1>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {[
                  { name: 'Procurement Agent', mode: 'Prepare + Recommend', gate: 'Human Approval Required' },
                  { name: 'Compliance / Sanctions Agent', mode: 'Queue Exceptions', gate: 'Risk Officer Review' },
                  { name: 'Logistics / 3D Stowage Agent', mode: 'Calculate & Optimize', gate: 'Operator Booking Gate' },
                  { name: 'Finance / Payment Agent', mode: 'Readiness Check', gate: 'Dual Sign-Off Gate' },
                  { name: 'Negotiation Copilot', mode: 'Quote Normalization', gate: 'No Auto-Commit' },
                  { name: 'Trade Memory Graph', mode: 'Consented Learn', gate: 'Audit Logged' },
                ].map((a) => (
                  <div key={a.name} className="tv-card p-5">
                    <div className="text-sm font-bold">{a.name}</div>
                    <div className="text-xs text-slate-500 mt-1">Mode: {a.mode}</div>
                    <div className="mt-3 inline-block rounded-full bg-gold-400/15 text-gold-600 dark:text-gold-300 px-2.5 py-0.5 text-[10px] font-mono font-bold">
                      {a.gate}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
          {tab === 'providers' && (
            <div className="space-y-5 tv-enter">
              <h1 className="font-display text-2xl font-bold">External Provider Health</h1>
              <div className="grid sm:grid-cols-2 gap-4">
                {INTEGRATION_PROVIDERS.map((p) => (
                  <div key={p.id} className="tv-card p-5 flex items-start justify-between gap-4">
                    <div>
                      <div className="text-[10px] font-mono uppercase text-slate-400">{p.layer}</div>
                      <div className="font-bold text-sm mt-0.5">{p.name}</div>
                      <p className="text-xs text-slate-500 mt-1">{p.detail}</p>
                    </div>
                    <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-mono font-bold ${
                      p.status === 'LIVE' ? 'bg-emerald-500/15 text-emerald-500' : 'bg-amber-500/15 text-amber-500'
                    }`}>{p.status}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

function AdminKYCManager() {
  const [pendingOrgs, setPendingOrgs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [rejectingId, setRejectingId] = useState('');
  const [reason, setReason] = useState('');
  const [processing, setProcessing] = useState(false);

  const fetchPending = async () => {
    setLoading(true);
    try {
      const orgsRef = collection(db, 'organizations');
      const [s1, s2, s3] = await Promise.all([
        getDocs(query(orgsRef, where('verificationStatus', '==', 'Tier 1 Pending'))),
        getDocs(query(orgsRef, where('verificationStatus', '==', 'Tier 2 Pending'))),
        getDocs(query(orgsRef, where('verificationStatus', '==', 'Pending Verification'))),
      ]);
      setPendingOrgs([
        ...s1.docs.map((d) => ({ id: d.id, ...d.data() })),
        ...s2.docs.map((d) => ({ id: d.id, ...d.data() })),
        ...s3.docs.map((d) => ({ id: d.id, ...d.data() })),
      ]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchPending(); }, []);

  const handleApprove = async (org: any) => {
    setProcessing(true);
    try {
      const newStatus = org.verificationStatus === 'Tier 2 Pending' ? 'Tier 2 Verified' : 'Tier 1 Verified';
      await updateDoc(doc(db, 'organizations', org.id), { verificationStatus: newStatus, rejectionReason: '' });
      await fetchPending();
    } finally {
      setProcessing(false);
    }
  };

  const handleReject = async (orgId: string) => {
    if (!reason.trim()) return;
    setProcessing(true);
    try {
      await updateDoc(doc(db, 'organizations', orgId), { verificationStatus: 'Rejected', rejectionReason: reason });
      setRejectingId('');
      setReason('');
      await fetchPending();
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="space-y-5 tv-enter">
      <div>
        <h1 className="font-display text-2xl font-bold">KYC / KYB Verification Queue</h1>
        <p className="text-xs text-slate-500 mt-1">Review official entity evidence before promoting organization verification tiers.</p>
      </div>
      {loading ? (
        <div className="tv-card p-8 text-center text-xs text-slate-500">Loading verification queue…</div>
      ) : pendingOrgs.length === 0 ? (
        <div className="tv-card p-8 text-center text-xs text-slate-500 flex flex-col items-center gap-2">
          <CheckCircle2 size={28} className="text-emerald-500" />
          <span>Queue clear — no pending verification submissions.</span>
        </div>
      ) : (
        <div className="space-y-3">
          {pendingOrgs.map((org) => (
            <div key={org.id} className="tv-card p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="font-bold text-base">{org.name}</div>
                  <div className="text-xs text-slate-500">{org.type} · {org.country || '—'} · <span className="font-mono text-gold-500">{org.verificationStatus}</span></div>
                </div>
                <div className="flex gap-2">
                  <button disabled={processing} onClick={() => handleApprove(org)} className="rounded-xl bg-emerald-500 hover:bg-emerald-400 text-obsidian-950 font-bold px-4 py-2 text-xs inline-flex items-center gap-1">
                    <Check size={14} /> Approve
                  </button>
                  <button disabled={processing} onClick={() => setRejectingId(org.id)} className="rounded-xl border border-rose-500/35 text-rose-500 px-4 py-2 text-xs font-bold inline-flex items-center gap-1">
                    <X size={14} /> Reject
                  </button>
                </div>
              </div>
              {rejectingId === org.id && (
                <div className="flex gap-2 pt-2 border-t border-slate-200 dark:border-white/10">
                  <input value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Rejection reason..." className="flex-1 rounded-lg border border-slate-200 dark:border-white/10 bg-transparent px-3 py-1.5 text-xs" />
                  <button onClick={() => handleReject(org.id)} className="rounded-lg bg-rose-500 text-white px-3 py-1.5 text-xs font-bold">Confirm Reject</button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function AdminRFQOversight() {
  const [rfqs, setRfqs] = useState<any[]>([]);
  useEffect(() => {
    getDocs(collection(db, 'rfqs')).then((snap) => setRfqs(snap.docs.map((d) => ({ id: d.id, ...d.data() }))));
  }, []);
  return (
    <div className="space-y-5 tv-enter">
      <h1 className="font-display text-2xl font-bold">Network RFQ Oversight</h1>
      <div className="tv-card overflow-hidden">
        {rfqs.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-500 flex flex-col items-center gap-2"><AlertCircle size={22} /><span>No live RFQs in Firestore yet.</span></div>
        ) : (
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 dark:bg-white/[0.03] font-mono uppercase text-slate-500 border-b border-slate-200 dark:border-white/10">
              <tr><th className="px-5 py-3">Commodity</th><th className="px-5 py-3">Buyer Org</th><th className="px-5 py-3">Qty</th><th className="px-5 py-3">Destination</th><th className="px-5 py-3">Status</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-white/[0.06]">
              {rfqs.map((r) => (
                <tr key={r.id}><td className="px-5 py-3 font-semibold">{r.commodity}</td><td className="px-5 py-3">{r.buyerCompany}</td><td className="px-5 py-3 font-mono">{r.quantity}</td><td className="px-5 py-3">{r.destination}</td><td className="px-5 py-3"><span className="rounded-full bg-emerald-500/15 text-emerald-500 px-2 py-0.5 font-mono text-[10px]">{r.status}</span></td></tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
