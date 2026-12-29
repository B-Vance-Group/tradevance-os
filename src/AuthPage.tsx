import React, { useState, useEffect } from 'react';
import {
  ArrowRight, ArrowLeft, Lock, Mail, LockKeyhole, Eye, EyeOff,
  Building2, Globe, ShieldCheck, CheckCircle2, Sparkles, Package,
  Briefcase, KeyRound
} from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import { auth, db } from './firebase';
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  sendPasswordResetEmail,
} from 'firebase/auth';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { useAuth } from './AuthContext';
import { COMMODITY_UNIVERSE } from './data/tradevanceData';
import ThemeSwitcher from './ThemeSwitcher';
import LanguageSwitcher from './LanguageSwitcher';
import { trackAuthEvent } from './utils/analytics';

const COUNTRIES = [
  'Indonesia', 'Singapore', 'Malaysia', 'India', 'United Arab Emirates',
  'Saudi Arabia', 'Kenya', 'Tanzania', 'Nigeria', 'China', 'South Korea',
  'Japan', 'Netherlands', 'Germany', 'United Kingdom', 'United States',
];

export default function AuthPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { currentUser, userData, refreshUserData } = useAuth();

  const [isSignUp, setIsSignUp] = useState(false);
  const [step, setStep] = useState<1 | 2>(1);
  const [role, setRole] = useState<'Buyer' | 'Seller'>('Buyer');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [companyName, setCompanyName] = useState('');
  const [country, setCountry] = useState('Indonesia');
  const [selectedCommodities, setSelectedCommodities] = useState<string[]>(['Activated Carbon (Coconut Shell)']);
  const [intent, setIntent] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [loading, setLoading] = useState(false);
  const [resetMode, setResetMode] = useState(false);

  useEffect(() => {
    if (currentUser && userData) {
      navigate(userData.role === 'Operator' ? '/admin/dashboard' : '/dashboard');
    }
  }, [currentUser, userData, navigate]);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    if (params.get('mode') === 'signup') setIsSignUp(true);
    const r = params.get('role');
    if (r === 'Buyer' || r === 'Seller') setRole(r);
    const portParam = params.get('port');
    const divParam = params.get('division');
    if (portParam) {
      const prefix = r === 'Seller' ? 'Supply / Export from' : 'Sourcing / RFQ to';
      const divLabel = divParam && divParam !== 'all' ? ` (${divParam})` : '';
      setIntent(`${prefix} ${portParam}${divLabel}`);
    }
  }, [location.search]);

  const toggleCommodity = (name: string) => {
    setSelectedCommodities((prev) =>
      prev.includes(name) ? prev.filter((c) => c !== name) : [...prev, name].slice(0, 4)
    );
  };

  const handlePasswordReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setNotice('');
    if (!email.trim()) {
      setError('Please enter your email address first.');
      return;
    }
    setLoading(true);
    try {
      await sendPasswordResetEmail(auth, email.trim());
      setNotice('Password reset instructions sent. Please check your inbox.');
    } catch (err: any) {
      setError(err.message || 'Unable to send reset email.');
    } finally {
      setLoading(false);
    }
  };

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setNotice('');

    if (isSignUp && step === 1) {
      if (!email.trim() || !password) {
        setError('Please enter email and password.');
        return;
      }
      if (password.length < 6) {
        setError('Password must be at least 6 characters.');
        return;
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match.');
        return;
      }
      setStep(2);
      return;
    }

    setLoading(true);
    try {
      if (isSignUp) {
        if (!companyName.trim()) {
          throw new Error('Legal company / organization name is required.');
        }
        const userCred = await createUserWithEmailAndPassword(auth, email.trim(), password);
        const orgId = `org_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
        const now = new Date().toISOString();

        await setDoc(doc(db, 'organizations', orgId), {
          name: companyName.trim(),
          type: role,
          ownerId: userCred.user.uid,
          memberIds: [userCred.user.uid],
          country,
          commodities: selectedCommodities,
          commercialIntent: intent.trim(),
          verificationStatus: 'Unverified',
          isPublic: false,
          createdAt: now,
        });

        await setDoc(doc(db, 'users', userCred.user.uid), {
          email: email.trim(),
          role, // Strictly 'Buyer' or 'Seller' — Operator is never assignable client-side
          name: email.split('@')[0],
          company: companyName.trim(),
          country,
          commodities: selectedCommodities,
          commercialIntent: intent.trim(),
          organizationId: orgId,
          onboardingComplete: true,
          rfqQuota: 5,
          createdAt: now,
        });

        trackAuthEvent('sign_up', role, 'email');
        await refreshUserData();
        navigate('/dashboard');
      } else {
        await signInWithEmailAndPassword(auth, email.trim(), password);
        trackAuthEvent('login', role, 'email');
        await refreshUserData();
      }
    } catch (err: any) {
      if (err.code === 'auth/invalid-credential') {
        setError('Invalid email or password. Please verify your credentials.');
      } else if (err.code === 'auth/email-already-in-use') {
        setError('An account with this email already exists. Try signing in.');
      } else if (err.code === 'auth/weak-password') {
        setError('Password must be at least 6 characters.');
      } else {
        setError(err.message || 'Authentication failed. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleAuth = async () => {
    setError('');
    setNotice('');
    setLoading(true);
    try {
      const provider = new GoogleAuthProvider();
      const userCred = await signInWithPopup(auth, provider);
      const docRef = doc(db, 'users', userCred.user.uid);
      const docSnap = await getDoc(docRef);

      if (!docSnap.exists()) {
        const orgId = `org_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
        const orgName = companyName.trim() || `${userCred.user.displayName || 'Tradevance'} Organization`;
        const now = new Date().toISOString();

        await setDoc(doc(db, 'organizations', orgId), {
          name: orgName,
          type: role,
          ownerId: userCred.user.uid,
          memberIds: [userCred.user.uid],
          country,
          commodities: selectedCommodities,
          verificationStatus: 'Unverified',
          isPublic: false,
          createdAt: now,
        });

        await setDoc(docRef, {
          email: userCred.user.email,
          role,
          name: userCred.user.displayName || userCred.user.email?.split('@')[0] || 'User',
          company: orgName,
          country,
          commodities: selectedCommodities,
          organizationId: orgId,
          onboardingComplete: true,
          rfqQuota: 5,
          createdAt: now,
        });
        trackAuthEvent('sign_up', role, 'google');
        setNotice(`Workspace created as ${role}. Entering your ${role} Trade OS…`);
      } else {
        const existingRole = (docSnap.data()?.role || role) as 'Buyer' | 'Seller' | 'Operator';
        trackAuthEvent('login', existingRole, 'google');
        if (existingRole && existingRole !== role && existingRole !== 'Operator') {
          setNotice(`This Google account is already registered as ${existingRole}. Entering your ${existingRole} Trade OS…`);
        }
      }
      await refreshUserData();
    } catch (err: any) {
      if (err.code === 'auth/popup-closed-by-user') {
        setError('Google sign-in was cancelled.');
      } else {
        setError(err.message || 'Google sign-in failed.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-12 bg-[#f6f7f9] dark:bg-[#05080f] text-slate-900 dark:text-white font-sans">
      {/* Left Luxury Editorial Panel */}
      <div className="hidden lg:flex lg:col-span-6 relative overflow-hidden flex-col justify-between p-12 border-r border-white/10">
        <img
          src="/assets/auth-boardroom.webp"
          alt="Tradevance Executive Trade Room"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#05080f] via-[#05080f]/75 to-[#05080f]/55" />

        <div className="relative z-10 flex items-center justify-between">
          <button onClick={() => navigate('/')} className="flex items-center gap-3 text-left group">
            <img src="/logo.png" alt="Tradevance" className="w-12 h-12 object-contain drop-shadow-lg" />
            <div>
              <div className="font-display font-bold text-xl tracking-wide text-white">TRADEVANCE</div>
              <div className="text-[10px] tracking-[0.22em] uppercase text-gold-300/90">AI Global Trade OS</div>
            </div>
          </button>
          <span className="rounded-full border border-white/15 bg-white/5 backdrop-blur-md px-3 py-1 text-[11px] font-mono text-slate-200">
            PT Tradevance Global Resources
          </span>
        </div>

        <div className="relative z-10 max-w-lg space-y-6">
          <h1 className="font-display text-4xl xl:text-5xl font-bold leading-[1.1] text-white">
            Institutional trust for cross-border trade.
          </h1>
          <p className="text-slate-300 text-base leading-relaxed">
            Move from natural-language demand to 4-tier verified counterparties, normalized landed-cost quotes, 3D container load plans, and governed Trade Rooms.
          </p>

          <div className="grid grid-cols-1 gap-3 pt-4 border-t border-white/15">
            {[
              { icon: ShieldCheck, title: 'Evidence-First Verification Ladder', desc: 'Registry Verified → Sanctions Checked → Enhanced KYB → Transaction Verified.' },
              { icon: Sparkles, title: 'Bounded AI Orchestration', desc: 'AI prepares, ranks & normalizes. Humans approve every material commercial action.' },
              { icon: Lock, title: 'Tenant-Isolated Architecture', desc: 'Role-scoped RFQs, quotes, documents & immutable audit trails.' },
            ].map((item) => (
              <div key={item.title} className="flex items-start gap-3">
                <div className="mt-0.5 rounded-lg bg-gold-400/15 border border-gold-400/30 p-2 text-gold-300 shrink-0">
                  <item.icon size={16} />
                </div>
                <div>
                  <div className="text-sm font-semibold text-white">{item.title}</div>
                  <div className="text-xs text-slate-400">{item.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="relative z-10 flex items-center justify-between text-xs text-slate-400">
          <span>Public discovery stays open. Protected trades require authentication.</span>
          <span className="font-mono text-gold-300/80">os.tradevanceglobal.com</span>
        </div>
      </div>

      {/* Right Auth Form Panel */}
      <div className="lg:col-span-6 flex flex-col min-h-screen">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-white/10">
          <button
            onClick={() => navigate('/')}
            className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-gold-500 transition"
          >
            <ArrowLeft size={14} /> Back to Discovery
          </button>
          <div className="flex items-center gap-2">
            <ThemeSwitcher />
            <LanguageSwitcher />
          </div>
        </div>

        <div className="flex-1 flex items-center justify-center p-6 sm:p-10">
          <div className="w-full max-w-md tv-enter">
            <div className="lg:hidden flex items-center justify-center gap-3 mb-6">
              <img src="/logo.png" alt="Tradevance" className="w-12 h-12 object-contain" />
              <div className="font-display font-bold text-2xl tracking-wide">TRADEVANCE</div>
            </div>

            <div className="mb-6">
              <div className="text-[11px] font-mono font-semibold uppercase tracking-[0.2em] text-gold-500 dark:text-gold-400 mb-2">
                {resetMode ? 'ACCOUNT RECOVERY' : isSignUp ? `CREATE ACCOUNT · STEP ${step} OF 2` : 'SECURE WORKSPACE ACCESS'}
              </div>
              <h2 className="font-display text-3xl font-bold text-slate-900 dark:text-white">
                {resetMode
                  ? 'Reset your password'
                  : isSignUp
                    ? step === 1 ? 'Start trading with evidence' : 'Configure your Trade OS'
                    : 'Welcome back'}
              </h2>
              <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
                {resetMode
                  ? 'Enter your registered email to receive recovery instructions.'
                  : isSignUp
                    ? 'Choose your commercial role and establish your organization workspace.'
                    : 'Sign in neutrally. Authorized roles route automatically to their workspace.'}
              </p>
            </div>

            {isSignUp && !resetMode && (
              <div className="mb-6 flex items-center gap-2">
                <div className={`h-1 flex-1 rounded-full transition-colors ${step >= 1 ? 'bg-gold-400' : 'bg-slate-200 dark:bg-white/10'}`} />
                <div className={`h-1 flex-1 rounded-full transition-colors ${step >= 2 ? 'bg-gold-400' : 'bg-slate-200 dark:bg-white/10'}`} />
              </div>
            )}

            {error && (
              <div role="alert" className="mb-4 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs font-medium text-rose-600 dark:text-rose-300">
                {error}
              </div>
            )}
            {notice && (
              <div className="mb-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs font-medium text-emerald-700 dark:text-emerald-300 flex items-center gap-2">
                <CheckCircle2 size={14} /> {notice}
              </div>
            )}

            {resetMode ? (
              <form onSubmit={handlePasswordReset} className="space-y-4">
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={17} />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Work email address"
                    className="w-full rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0c1524] py-3 pl-11 pr-4 text-sm focus:border-gold-400 focus:outline-none"
                  />
                </div>
                <button disabled={loading} type="submit" className="tv-gold-btn w-full rounded-xl py-3.5 text-sm flex items-center justify-center gap-2 disabled:opacity-50">
                  <KeyRound size={16} /> Send Recovery Email
                </button>
                <button
                  type="button"
                  onClick={() => { setResetMode(false); setError(''); setNotice(''); }}
                  className="w-full text-xs font-semibold text-slate-500 hover:text-gold-400 py-2"
                >
                  Return to Sign In
                </button>
              </form>
            ) : (
              <form onSubmit={handleAuth} className="space-y-4">
                {/* Role selection visible on Sign In AND Sign Up Step 1 (Operator stays hidden & auto-routed) */}
                {(!isSignUp || step === 1) && (
                  <div className="space-y-2 mb-2">
                    <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      <span>Select Workspace Role</span>
                      <span className={role === 'Buyer' ? 'text-gold-600 dark:text-gold-300 font-bold' : 'text-sky-600 dark:text-sky-300 font-bold'}>
                        Active: {role === 'Seller' ? 'Seller / Supplier' : 'Buyer'}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      {[
                        { id: 'Buyer' as const, icon: Briefcase, title: 'Buyer', desc: 'Source & procure globally', accent: 'border-gold-400 bg-gold-400/12 text-gold-500 dark:text-gold-300' },
                        { id: 'Seller' as const, icon: Package, title: 'Seller / Supplier', desc: 'Supply qualified demand', accent: 'border-sky-400 bg-sky-500/12 text-sky-500 dark:text-sky-300' },
                      ].map((r) => (
                        <button
                          type="button"
                          key={r.id}
                          onClick={() => setRole(r.id)}
                          className={`text-left rounded-xl border p-3.5 transition-all ${
                            role === r.id
                              ? `${r.accent} shadow-sm`
                              : 'border-slate-200 dark:border-white/10 bg-white dark:bg-[#0c1524] hover:border-slate-300 dark:hover:border-white/25'
                          }`}
                        >
                          <div className="flex items-center justify-between mb-1">
                            <r.icon size={16} className={role === r.id ? '' : 'text-slate-400'} />
                            {role === r.id && <CheckCircle2 size={14} />}
                          </div>
                          <div className="text-sm font-bold text-slate-900 dark:text-white">{r.title}</div>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400">{r.desc}</div>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {(!isSignUp || step === 1) && (
                  <>
                    <div className="relative">
                      <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={17} />
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="Corporate email address"
                        className="w-full rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0c1524] py-3 pl-11 pr-4 text-sm focus:border-gold-400 focus:outline-none transition"
                      />
                    </div>
                    <div className="relative">
                      <LockKeyhole className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={17} />
                      <input
                        type={showPassword ? 'text' : 'password'}
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Password"
                        className="w-full rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0c1524] py-3 pl-11 pr-11 text-sm focus:border-gold-400 focus:outline-none transition"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200"
                      >
                        {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                      </button>
                    </div>
                    {isSignUp && (
                      <div className="relative">
                        <LockKeyhole className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={17} />
                        <input
                          type={showPassword ? 'text' : 'password'}
                          required
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          placeholder="Confirm password"
                          className="w-full rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0c1524] py-3 pl-11 pr-4 text-sm focus:border-gold-400 focus:outline-none transition"
                        />
                      </div>
                    )}
                    {!isSignUp && (
                      <div className="flex items-center justify-between text-xs">
                        <label className="flex items-center gap-2 text-slate-500 dark:text-slate-400 cursor-pointer">
                          <input type="checkbox" className="rounded border-slate-300 dark:border-white/20 text-gold-400" />
                          Keep session secure
                        </label>
                        <button type="button" onClick={() => setResetMode(true)} className="text-gold-500 dark:text-gold-400 font-semibold hover:underline">
                          Forgot password?
                        </button>
                      </div>
                    )}
                  </>
                )}

                {isSignUp && step === 2 && (
                  <div className="space-y-4">
                    <div>
                      <label className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        Legal Company Name
                      </label>
                      <div className="relative mt-1">
                        <Building2 className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={17} />
                        <input
                          type="text"
                          required
                          value={companyName}
                          onChange={(e) => setCompanyName(e.target.value)}
                          placeholder="e.g., PT Nusantara Industrial Trading"
                          className="w-full rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0c1524] py-3 pl-11 pr-4 text-sm focus:border-gold-400 focus:outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        Headquarters / Country
                      </label>
                      <div className="relative mt-1">
                        <Globe className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={17} />
                        <select
                          value={country}
                          onChange={(e) => setCountry(e.target.value)}
                          className="w-full rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0c1524] py-3 pl-11 pr-4 text-sm focus:border-gold-400 focus:outline-none"
                        >
                          {COUNTRIES.map((c) => <option key={c} value={c}>{c}</option>)}
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        Primary Commodities (up to 4)
                      </label>
                      <div className="mt-1.5 flex flex-wrap gap-1.5">
                        {COMMODITY_UNIVERSE.slice(0, 6).map((c) => {
                          const active = selectedCommodities.includes(c.name);
                          return (
                            <button
                              type="button"
                              key={c.id}
                              onClick={() => toggleCommodity(c.name)}
                              className={`rounded-lg border px-2.5 py-1.5 text-[11px] font-medium transition ${
                                active
                                  ? 'border-gold-400 bg-gold-400/15 text-gold-600 dark:text-gold-200'
                                  : 'border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-400 hover:border-slate-400/40'
                              }`}
                            >
                              {c.name.split(' (')[0]}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div>
                      <label className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        Immediate Commercial Intent (optional)
                      </label>
                      <input
                        type="text"
                        value={intent}
                        onChange={(e) => setIntent(e.target.value)}
                        placeholder={role === 'Buyer' ? 'e.g., Source 500 MT Caustic Soda CIF Tanga' : 'e.g., Export 200 MT/mo Activated Carbon'}
                        className="mt-1 w-full rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0c1524] py-2.5 px-3.5 text-sm focus:border-gold-400 focus:outline-none"
                      />
                    </div>
                  </div>
                )}

                <div className="flex gap-2.5 pt-1">
                  {isSignUp && step === 2 && (
                    <button
                      type="button"
                      onClick={() => setStep(1)}
                      className="rounded-xl border border-slate-200 dark:border-white/10 px-4 py-3 text-sm font-semibold text-slate-600 dark:text-slate-300 hover:border-gold-400/40"
                    >
                      Back
                    </button>
                  )}
                  <button
                    disabled={loading}
                    type="submit"
                    className="tv-gold-btn flex-1 rounded-xl py-3.5 text-sm flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    <Lock size={15} />
                    {loading
                      ? 'Authenticating…'
                      : isSignUp
                        ? step === 1 ? 'Continue to Organization' : `Launch ${role} Trade OS`
                        : 'Sign in securely'}
                    <ArrowRight size={15} />
                  </button>
                </div>
              </form>
            )}

            {!resetMode && (!isSignUp || step === 1) && (
              <>
                <div className="flex items-center gap-4 my-6">
                  <div className="h-px bg-slate-200 dark:bg-white/10 flex-1" />
                  <span className="text-[10px] font-mono uppercase tracking-widest text-slate-400">or continue with</span>
                  <div className="h-px bg-slate-200 dark:bg-white/10 flex-1" />
                </div>
                <div className={`mb-3 rounded-lg border px-3 py-2 text-[11px] flex items-center justify-between ${
                  role === 'Buyer'
                    ? 'border-gold-400/35 bg-gold-400/10 text-gold-700 dark:text-gold-200'
                    : 'border-sky-400/35 bg-sky-500/10 text-sky-700 dark:text-sky-200'
                }`}>
                  <span>
                    {isSignUp ? 'Registering' : 'Continuing'} with Google as <strong>{role === 'Seller' ? 'Seller / Supplier' : 'Buyer'}</strong>
                  </span>
                  <span className="font-mono text-[10px] opacity-80">Change above ↑</span>
                </div>
                <button
                  onClick={handleGoogleAuth}
                  disabled={loading}
                  type="button"
                  className="w-full rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-[#0c1524] hover:border-gold-400/40 py-3 text-sm font-semibold flex items-center justify-center gap-3 transition disabled:opacity-50"
                >
                  <img src="https://www.svgrepo.com/show/475656/google-color.svg" alt="Google" className="w-4 h-4" />
                  Continue with Google as {role === 'Seller' ? 'Seller / Supplier' : 'Buyer'}
                </button>
                <p className="mt-2 text-center text-[10px] text-slate-400">
                  Existing accounts automatically enter their registered workspace role.
                </p>
              </>
            )}

            <div className="mt-7 text-center text-xs text-slate-500 dark:text-slate-400">
              {isSignUp ? 'Already have a Tradevance account? ' : 'New to Tradevance OS? '}
              <button
                onClick={() => {
                  setIsSignUp(!isSignUp);
                  setStep(1);
                  setResetMode(false);
                  setError('');
                  setNotice('');
                }}
                className="font-bold text-gold-500 dark:text-gold-400 hover:underline"
              >
                {isSignUp ? 'Sign in' : 'Create account'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
