import React, { useRef, useEffect, useState } from 'react';
import { Globe, Users, Package, Activity, Network, BrainCircuit, ShieldCheck, ArrowRight, CheckCircle2, Search, ChevronDown, Lock, Plus, LayoutDashboard, FileText, Bot, LineChart, Menu, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from './AuthContext';
import PublicExplorer from './PublicExplorer';
import LanguageSwitcher from './LanguageSwitcher';
import ThemeSwitcher from './ThemeSwitcher';

const DashboardMockup = () => (
    <div className="relative w-full max-w-[650px] mx-auto xl:ml-auto opacity-95 hover:opacity-100 transition-opacity duration-700 hidden lg:block">
        <div className="absolute -inset-1 bg-gradient-to-tr from-[#d8b65c]/30 via-blue-600/20 to-purple-600/20 rounded-2xl blur-2xl opacity-60"></div>
        <div className="relative dark:bg-[#0b1016] bg-gray-50 border dark:border-gray-800 border-gray-200 rounded-2xl shadow-2xl overflow-hidden flex flex-col h-[520px]">
            
            {/* Mock Header */}
            <div className="h-12 border-b dark:border-gray-800 border-gray-200 dark:bg-[#0d141c] bg-white flex items-center px-4 justify-between shrink-0">
                <div className="flex gap-2">
                    <div className="w-3 h-3 rounded-full bg-red-400"></div>
                    <div className="w-3 h-3 rounded-full bg-yellow-400"></div>
                    <div className="w-3 h-3 rounded-full bg-green-400"></div>
                </div>
                <div className="flex items-center gap-2 dark:bg-[#151e28] bg-gray-100 px-3 py-1.5 rounded-md border dark:border-gray-700 border-gray-300 w-64">
                    <Search size={12} className="text-gray-500"/>
                    <span className="text-[10px] text-gray-500">Search global network...</span>
                </div>
                <div className="flex items-center gap-3">
                    <div className="w-6 h-6 rounded-full dark:bg-gray-800 bg-gray-200 border border-[#d8b65c]"></div>
                </div>
            </div>

            <div className="flex flex-1 overflow-hidden">
                {/* Mock Sidebar */}
                <div className="w-48 border-r dark:border-gray-800 border-gray-200 dark:bg-[#0c131a] bg-white p-4 flex flex-col gap-4">
                    <div className="h-8 w-full bg-[#d8b65c]/10 rounded-md border border-[#d8b65c]/30 flex items-center px-3 gap-2">
                        <LayoutDashboard size={14} className="text-[#d8b65c]"/>
                        <span className="text-xs font-bold text-[#d8b65c]">Command Center</span>
                    </div>
                    <div className="flex flex-col gap-3 mt-2 pl-2">
                        <div className="flex items-center gap-2 text-gray-500"><FileText size={14}/><span className="text-xs">Opportunities</span></div>
                        <div className="flex items-center gap-2 text-gray-500"><Network size={14}/><span className="text-xs">Network</span></div>
                        <div className="flex items-center gap-2 text-gray-500"><ShieldCheck size={14}/><span className="text-xs">Verification</span></div>
                        <div className="flex items-center gap-2 text-gray-500"><Bot size={14}/><span className="text-xs">AI Copilot</span></div>
                    </div>
                    <div className="mt-auto dark:bg-[#151e28] bg-gray-50 border dark:border-gray-800 border-gray-200 rounded-lg p-3 text-center">
                        <span className="text-[10px] font-bold text-gray-500 uppercase block mb-2">Tier 2 Verified</span>
                        <ShieldCheck size={32} className="text-green-500 mx-auto opacity-80"/>
                    </div>
                </div>

                {/* Mock Main Content */}
                <div className="flex-1 p-6 dark:bg-[#0a0f14] bg-white flex flex-col gap-6 overflow-y-auto">
                    <div className="flex justify-between items-center">
                        <div>
                            <h2 className="text-lg font-bold dark:text-white text-gray-900 leading-tight">Global Overview</h2>
                            <p className="text-[10px] text-gray-500">Real-time data from your trade network</p>
                        </div>
                        <div className="bg-[#d8b65c] text-white text-xs font-bold px-4 py-2 rounded-md shadow-[0_0_15px_rgba(216,182,92,0.3)] flex items-center gap-1">
                            <Plus size={12}/> Demand
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="dark:bg-[#151f2b] bg-gray-50 border dark:border-gray-800 border-gray-200 rounded-xl p-4 flex flex-col">
                            <div className="flex justify-between items-center mb-2">
                                <span className="text-xs text-gray-500 font-bold uppercase">Active RFQs</span>
                                <Activity size={14} className="text-blue-500" />
                            </div>
                            <div className="text-2xl font-bold dark:text-white text-gray-900">142</div>
                            <div className="text-[10px] text-green-500 font-bold mt-1">+12% this week</div>
                        </div>
                        <div className="dark:bg-[#151f2b] bg-gray-50 border dark:border-gray-800 border-gray-200 rounded-xl p-4 flex flex-col">
                            <div className="flex justify-between items-center mb-2">
                                <span className="text-xs text-gray-500 font-bold uppercase">Trade Value</span>
                                <LineChart size={14} className="text-green-500" />
                            </div>
                            <div className="text-2xl font-bold dark:text-white text-gray-900">$8.4M</div>
                            <div className="text-[10px] text-gray-500 font-bold mt-1">Across 12 contracts</div>
                        </div>
                    </div>

                    <div className="flex-1 dark:bg-[#121a24] bg-gray-50 border dark:border-gray-800 border-gray-200 rounded-xl flex flex-col p-4 relative overflow-hidden">
                        <span className="text-xs text-gray-500 font-bold uppercase mb-4 relative z-10">Commodity Pricing Trend</span>
                        <div className="flex-1 relative z-0">
                            <div className="absolute bottom-0 left-0 w-full h-[150%] bg-gradient-to-t from-blue-500/20 to-transparent"></div>
                            <svg className="absolute inset-0 w-full h-full" preserveAspectRatio="none" viewBox="0 0 100 100">
                                <path d="M0,100 L0,60 Q25,30 50,70 T100,20 L100,100 Z" fill="rgba(59,130,246,0.15)" />
                                <path d="M0,60 Q25,30 50,70 T100,20" fill="none" stroke="#3b82f6" strokeWidth="3" />
                            </svg>
                        </div>
                    </div>
                </div>
            </div>
            
            <div className="absolute top-24 right-6 dark:bg-[#1e2936] bg-white backdrop-blur-sm border dark:border-gray-700 border-gray-200 p-3 rounded-lg shadow-2xl flex items-center gap-3 animate-pulse">
                <div className="w-8 h-8 rounded-full bg-green-500/20 flex items-center justify-center text-green-500"><CheckCircle2 size={16}/></div>
                <div>
                    <div className="text-[10px] font-bold dark:text-gray-200 text-gray-900">Verified Match Found</div>
                    <div className="text-[9px] dark:text-gray-400 text-gray-500">Seller fits your RFQ requirements</div>
                </div>
            </div>
        </div>
    </div>
);

export default function LandingPage() {
    const navigate = useNavigate();
    const { currentUser } = useAuth();
    const explorerRef = useRef<any>(null);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    useEffect(() => {
        if (currentUser) {
            navigate('/dashboard');
        }
    }, [currentUser, navigate]);

    const openExplorer = (tab: string) => {
        if (explorerRef.current) {
            explorerRef.current.openExplorer(tab);
        }
        setMobileMenuOpen(false);
    };

    return (
        <div className="flex min-h-screen dark:bg-[#000000] bg-gray-100 dark:text-white text-gray-900 font-sans overflow-hidden">
            {mobileMenuOpen && (
                <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm md:hidden flex justify-end">
                    <div className="w-3/4 max-w-sm h-full dark:bg-[#0d141c] bg-white p-6 flex flex-col shadow-2xl border-l dark:border-gray-800 border-gray-200 animate-[slide-left_0.3s_ease-out]">
                        <div className="flex justify-between items-center mb-8">
                            <span className="font-extrabold text-lg tracking-wide">Menu</span>
                            <button onClick={() => setMobileMenuOpen(false)} className="dark:text-gray-400 text-gray-600 hover:text-gray-900 dark:hover:text-white"><X size={24}/></button>
                        </div>
                        <nav className="flex flex-col gap-6 text-base font-medium dark:text-gray-300 text-gray-700">
                            <button onClick={() => openExplorer('overview')} className="dark:hover:text-white hover:text-gray-900 flex justify-between items-center w-full">Solutions <ChevronDown size={16}/></button>
                            <button onClick={() => openExplorer('intelligence')} className="dark:hover:text-white hover:text-gray-900 flex justify-start w-full">Intelligence</button>
                            <button onClick={() => openExplorer('resources')} className="dark:hover:text-white hover:text-gray-900 flex justify-start w-full">Resources</button>
                            <button onClick={() => openExplorer('overview')} className="dark:hover:text-white hover:text-gray-900 flex justify-between items-center w-full">Company <ChevronDown size={16}/></button>
                        </nav>
                        <div className="mt-8 pt-8 border-t dark:border-gray-800 border-gray-200 flex flex-col gap-6">
                            <div className="flex items-center justify-between">
                                <span className="text-sm font-medium">Theme</span>
                                <ThemeSwitcher />
                            </div>
                            <div className="flex items-center justify-between">
                                <span className="text-sm font-medium">Language</span>
                                <LanguageSwitcher />
                            </div>
                        </div>
                        <div className="mt-auto flex flex-col gap-4">
                            <button onClick={() => navigate('/login')} className="w-full py-3 text-center border dark:border-gray-700 border-gray-300 rounded-lg font-bold">Sign In</button>
                            <button onClick={() => navigate('/login?mode=signup')} className="w-full py-3 text-center bg-[#d8b65c] hover:bg-[#c9a34a] text-black rounded-lg font-bold flex items-center justify-center gap-2">
                                <Lock size={16}/> Create Account
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <div className="w-full relative flex flex-col justify-between p-4 sm:p-6 md:p-12 bg-gradient-to-br dark:from-[#0c131b] from-gray-50 dark:via-[#070b10] via-gray-100 dark:to-[#000000] to-gray-200 z-10 min-h-screen">
                <div className="absolute inset-0 pointer-events-none z-[-1] overflow-hidden">
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120%] h-[120%] bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-blue-900/10 via-transparent to-transparent opacity-40"></div>
                    <div className="absolute top-[10%] right-[10%] w-[500px] h-[500px] bg-yellow-500/10 blur-[120px] rounded-full"></div>
                </div>

                <header className="flex justify-between items-center z-10 w-full max-w-7xl mx-auto">
                    <div className="flex items-center gap-2 sm:gap-4 cursor-pointer shrink-0" onClick={() => window.scrollTo(0,0)}>
                        <img src="/logo.png" alt="Tradevance Logo" className="w-14 h-14 md:w-24 md:h-24 object-contain drop-shadow-md" />
                        <div className="flex flex-col">
                            <span className="font-extrabold text-xl md:text-2xl leading-tight tracking-wide">TRADEVANCE</span>
                            <span className="text-[9px] md:text-xs dark:text-[#75818d] text-gray-500 tracking-widest uppercase hidden sm:block">AI Global Trade Network</span>
                        </div>
                    </div>
                    <div className="flex items-center gap-3 sm:gap-4 md:gap-8 shrink-0">
                        <nav className="hidden md:flex gap-8 text-sm font-medium dark:text-gray-300 text-gray-700">
                            
                            {/* Solutions Dropdown */}
                            <div className="relative group">
                                <button className="dark:hover:text-white hover:text-gray-900 flex items-center gap-1 py-2 cursor-pointer">
                                    Solutions <ChevronDown size={14} className="transition-transform group-hover:rotate-180" />
                                </button>
                                <div className="absolute top-full left-0 mt-2 w-48 bg-white dark:bg-[#101922] border border-gray-200 dark:border-gray-800 rounded-lg shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50">
                                    <div className="flex flex-col py-2">
                                        <button onClick={() => navigate('/solutions/buyers')} className="px-4 py-2 text-left hover:bg-gray-100 dark:hover:bg-gray-800 dark:text-gray-300 dark:hover:text-white">Buyers</button>
                                        <button onClick={() => navigate('/solutions/sellers')} className="px-4 py-2 text-left hover:bg-gray-100 dark:hover:bg-gray-800 dark:text-gray-300 dark:hover:text-white">Sellers</button>
                                        <button onClick={() => navigate('/solutions/commodities')} className="px-4 py-2 text-left hover:bg-gray-100 dark:hover:bg-gray-800 dark:text-gray-300 dark:hover:text-white">Commodities</button>
                                        <button onClick={() => navigate('/solutions/rfq')} className="px-4 py-2 text-left hover:bg-gray-100 dark:hover:bg-gray-800 dark:text-gray-300 dark:hover:text-white">RFQ & Tenders</button>
                                    </div>
                                </div>
                            </div>

                            <button onClick={() => navigate('/intelligence')} className="dark:hover:text-white hover:text-gray-900 py-2">Intelligence</button>
                            <button onClick={() => navigate('/resources')} className="dark:hover:text-white hover:text-gray-900 py-2">Resources</button>

                            {/* Company Dropdown */}
                            <div className="relative group">
                                <button className="dark:hover:text-white hover:text-gray-900 flex items-center gap-1 py-2 cursor-pointer">
                                    Company <ChevronDown size={14} className="transition-transform group-hover:rotate-180" />
                                </button>
                                <div className="absolute top-full left-0 mt-2 w-48 bg-white dark:bg-[#101922] border border-gray-200 dark:border-gray-800 rounded-lg shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50">
                                    <div className="flex flex-col py-2">
                                        <button onClick={() => navigate('/company/trust')} className="px-4 py-2 text-left hover:bg-gray-100 dark:hover:bg-gray-800 dark:text-gray-300 dark:hover:text-white">Trust & Verification</button>
                                        <button onClick={() => navigate('/company/about')} className="px-4 py-2 text-left hover:bg-gray-100 dark:hover:bg-gray-800 dark:text-gray-300 dark:hover:text-white">About Us</button>
                                    </div>
                                </div>
                            </div>

                        </nav>
                        <div className="hidden md:flex items-center gap-4">
                            <ThemeSwitcher />
                            <LanguageSwitcher />
                            <button onClick={() => navigate('/login')} className="text-sm font-bold dark:hover:text-gray-300 hover:text-gray-700 whitespace-nowrap">Sign In</button>
                            <button onClick={() => navigate('/login?mode=signup')} className="bg-[#d8b65c] hover:bg-[#c9a34a] text-black font-bold px-5 py-2.5 rounded-lg text-sm transition-colors shadow-lg shadow-[#d8b65c]/20 flex items-center gap-2">
                                <Lock size={14} /> Create Account
                            </button>
                        </div>
                        <button onClick={() => setMobileMenuOpen(true)} className="md:hidden dark:text-white text-gray-900 p-2 bg-gray-200/50 dark:bg-gray-800/50 rounded-md">
                            <Menu size={24}/>
                        </button>
                    </div>
                </header>

                <div className="flex-1 flex flex-col justify-center mt-12 mb-8">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
                        
                        <div className="max-w-2xl w-full">
                            <div className="inline-flex items-center gap-2 text-[#d8b65c] text-xs font-bold tracking-widest uppercase mb-6 bg-[#d8b65c]/10 px-3 py-1.5 rounded-full border border-[#d8b65c]/20">
                                <BrainCircuit size={14} /> AI-NATIVE GLOBAL TRADE PLATFORM
                            </div>
                            <h1 className="text-5xl md:text-6xl font-extrabold tracking-tight leading-[1.1] mb-6">
                                Connect Global Trade.<br/>
                                <span className="text-[#d8b65c]">Create Real Value.</span>
                            </h1>
                            <p className="dark:text-[#a0abb6] text-gray-600 text-lg md:text-xl mb-10 max-w-xl leading-relaxed">
                                AI-powered intelligence, trusted networks and end-to-end trade execution &mdash; built to make global trade faster, safer and more profitable.
                            </p>

                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 mb-12 border-t border-b dark:border-gray-800 border-gray-200 py-6">
                                <div>
                                    <div className="flex items-center gap-2 text-[#d8b65c] font-bold text-xl mb-1"><Globe size={18}/> 190+</div>
                                    <div className="text-sm font-bold dark:text-gray-300 text-gray-700">Countries</div>
                                    <div className="text-[10px] text-gray-500">Global coverage</div>
                                </div>
                                <div>
                                    <div className="flex items-center gap-2 text-[#d8b65c] font-bold text-xl mb-1"><Users size={18}/> 1M+</div>
                                    <div className="text-sm font-bold dark:text-gray-300 text-gray-700">Partners</div>
                                    <div className="text-[10px] text-gray-500">Growing network</div>
                                </div>
                                <div>
                                    <div className="flex items-center gap-2 text-[#d8b65c] font-bold text-xl mb-1"><Package size={18}/> 50K+</div>
                                    <div className="text-sm font-bold dark:text-gray-300 text-gray-700">Commodities</div>
                                    <div className="text-[10px] text-gray-500">Active & updated</div>
                                </div>
                                <div>
                                    <div className="flex items-center gap-2 text-[#d8b65c] font-bold text-xl mb-1"><Activity size={18}/> 24/7</div>
                                    <div className="text-sm font-bold dark:text-gray-300 text-gray-700">AI Intelligence</div>
                                    <div className="text-[10px] text-gray-500">Always-on insights</div>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 sm:gap-6 dark:bg-[#101922] bg-white/50 border dark:border-gray-800 border-gray-200 rounded-2xl p-6 sm:p-8 backdrop-blur-md">
                                <div className="flex flex-col gap-3 items-start">
                                    <div className="w-10 h-10 rounded-lg bg-blue-500/10 flex items-center justify-center text-blue-500 mb-2 border border-blue-500/20"><Network size={20}/></div>
                                    <h3 className="font-bold text-sm dark:text-gray-200 text-gray-900">Global Network</h3>
                                    <p className="text-[11px] dark:text-gray-400 text-gray-600 leading-relaxed mb-2 text-left">Discover verified buyers and trusted suppliers across the world.</p>
                                    <button onClick={() => openExplorer('buyers')} className="dark:text-blue-400 text-blue-600 text-xs font-bold flex items-center gap-1 hover:opacity-80 mt-auto">Explore network <ArrowRight size={12}/></button>
                                </div>
                                <div className="flex flex-col gap-3 items-start">
                                    <div className="w-10 h-10 rounded-lg bg-cyan-500/10 flex items-center justify-center text-cyan-500 mb-2 border border-cyan-500/20"><Activity size={20}/></div>
                                    <h3 className="font-bold text-sm dark:text-gray-200 text-gray-900">AI Intelligence</h3>
                                    <p className="text-[11px] dark:text-gray-400 text-gray-600 leading-relaxed mb-2 text-left">Real-time market signals, demand insights and risk scoring.</p>
                                    <button onClick={() => openExplorer('intelligence')} className="dark:text-cyan-400 text-cyan-600 text-xs font-bold flex items-center gap-1 hover:opacity-80 mt-auto">View intelligence <ArrowRight size={12}/></button>
                                </div>
                                <div className="flex flex-col gap-3 items-start">
                                    <div className="w-10 h-10 rounded-lg bg-green-500/10 flex items-center justify-center text-green-500 mb-2 border border-green-500/20"><ShieldCheck size={20}/></div>
                                    <h3 className="font-bold text-sm dark:text-gray-200 text-gray-900">Trust & Verification</h3>
                                    <p className="text-[11px] dark:text-gray-400 text-gray-600 leading-relaxed mb-2 text-left">Verified entities, compliance checks and secure introductions.</p>
                                    <button onClick={() => openExplorer('trust')} className="dark:text-green-400 text-green-600 text-xs font-bold flex items-center gap-1 hover:opacity-80 mt-auto">Learn more <ArrowRight size={12}/></button>
                                </div>
                                <div className="flex flex-col gap-3 items-start">
                                    <div className="w-10 h-10 rounded-lg bg-orange-500/10 flex items-center justify-center text-orange-500 mb-2 border border-orange-500/20"><Package size={20}/></div>
                                    <h3 className="font-bold text-sm dark:text-gray-200 text-gray-900">End-to-End Trade</h3>
                                    <p className="text-[11px] dark:text-gray-400 text-gray-600 leading-relaxed mb-2 text-left">From RFQ to settlement, manage every step in one secure platform.</p>
                                    <button onClick={() => openExplorer('workflow')} className="dark:text-orange-400 text-orange-600 text-xs font-bold flex items-center gap-1 hover:opacity-80 mt-auto">See how it works <ArrowRight size={12}/></button>
                                </div>
                            </div>
                        </div>

                        {/* RIGHT SIDE MOCKUP */}
                        <DashboardMockup />
                        
                    </div>
                </div>

                <div className="z-10 mt-auto pt-8 border-t dark:border-gray-800 border-gray-200/50 text-center sm:text-left">
                    <p className="text-gray-500 text-xs font-medium mb-4">Trusted by forward-thinking companies worldwide</p>
                    <div className="flex flex-wrap justify-center sm:justify-start items-center gap-6 sm:gap-8 opacity-60 grayscale">
                        <span className="font-extrabold text-lg tracking-tighter">VOPAK</span>
                        <span className="font-bold text-lg">Trafigura</span>
                        <span className="font-serif text-lg tracking-wider">GLENCORE</span>
                        <span className="font-bold text-xl italic flex items-center gap-1"><div className="w-4 h-4 bg-white rounded-full"></div> Vitol</span>
                        <span className="font-bold text-lg font-serif">Cargill</span>
                        <span className="font-bold text-xl text-green-500">bp</span>
                        <span className="font-black text-lg tracking-tight">BUNGE</span>
                        <span className="font-black text-lg">ADM</span>
                    </div>
                    <div className="mt-6 flex flex-wrap items-center gap-4 text-[10px] text-gray-500 font-bold">
                        <span className="flex items-center gap-1"><CheckCircle2 size={12} className="text-[#d8b65c]"/> Enterprise-grade security</span>
                        <span className="hidden sm:inline">&bull;</span>
                        <span>ISO 27001 Compliant</span>
                        <span className="hidden sm:inline">&bull;</span>
                        <span>GDPR Ready</span>
                    </div>
                </div>
            </div>

            <PublicExplorer explorerRef={explorerRef} onSignIn={() => { navigate('/login'); }} />
        </div>
    );
}
