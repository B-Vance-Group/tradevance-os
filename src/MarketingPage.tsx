import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { 
    ChevronDown, Lock, Menu, X, Globe, Users, Building2, PackageSearch, 
    Sparkles, Send, ShieldCheck, BriefcaseBusiness, FileCheck2, ArrowRight
} from 'lucide-react';
import ThemeSwitcher from './ThemeSwitcher';
import LanguageSwitcher from './LanguageSwitcher';

const contentMap: Record<string, any> = {
    'buyers': {
        title: 'For Global Buyers',
        subtitle: 'Source smarter. Verify faster. Trade safer.',
        icon: Users,
        body: 'Tradevance empowers global buyers with AI-driven supplier matching, automated verification (KYC/AML), and a secure Trade Room for contract negotiation. Skip the noise of unverified directories and source exclusively from a pre-vetted network.',
        features: ['AI Supplier Matching', 'Instant Tier-2 Verifications', 'Secure Smart Contracts']
    },
    'sellers': {
        title: 'For Global Sellers',
        subtitle: 'Expand your reach. Prove your credibility.',
        icon: Building2,
        body: 'Join a network of serious, verified institutional buyers. As a Tier-2 Verified Seller on Tradevance, you bypass the trust gap. Receive direct RFQs matching your commodities and negotiate securely in our proprietary Trade Room.',
        features: ['Priority RFQ Routing', 'Trust & Verification Badges', 'Deal Origination']
    },
    'commodities': {
        title: 'Commodities Network',
        subtitle: 'Track, source, and trade key global commodities.',
        icon: PackageSearch,
        body: 'From agriculture to refined metals, Tradevance indexes thousands of high-demand commodities. Our AI maps global supply chains to connect your specific raw material needs with the right production hubs.',
        features: ['Live Supply Metrics', 'Automated HS Code Matching', 'Predictive Pricing Alerts']
    },
    'rfq': {
        title: 'RFQ & Tenders',
        subtitle: 'Streamlined procurement for the modern enterprise.',
        icon: Send,
        body: 'Launch private or public Request For Quotations (RFQs) in minutes. Our engine parses your requirements and instantly alerts relevant, verified suppliers. Compare quotes side-by-side and advance to the Trade Room with one click.',
        features: ['Smart Parsing', 'Anonymous Bidding Options', 'Side-by-side Quote Comparison']
    },
    'intelligence': {
        title: 'Market Intelligence',
        subtitle: 'Data-driven decisions powered by AI.',
        icon: Sparkles,
        body: 'Leverage our AI Copilot to analyze market trends, assess counterparty risk, and monitor geopolitical shifts affecting your supply chain. We turn raw global trade data into actionable insights.',
        features: ['Predictive Supply Chain Alerts', 'Counterparty Risk Scoring', 'Macroeconomic Tracking']
    },
    'trust': {
        title: 'Trust & Verification',
        subtitle: 'The gold standard for global trade compliance.',
        icon: ShieldCheck,
        body: 'Every entity on Tradevance undergoes rigorous KYC/KYB checks. We verify corporate identities (Tier 1) and operational track records (Tier 2) so you can trade with absolute confidence.',
        features: ['Automated KYC/AML', 'Sanctions Screening', 'Operational Proofing']
    },
    'about': {
        title: 'About Tradevance',
        subtitle: 'Rebuilding the global trade infrastructure.',
        icon: Globe,
        body: 'Tradevance is an AI-native platform designed to eliminate friction in international B2B commerce. We believe in a future where global trade is transparent, secure, and accessible to verified entities worldwide.',
        features: ['Founded by Trade Experts', 'Enterprise-grade Security', 'Global Reach']
    },
    'resources': {
        title: 'Resources',
        subtitle: 'Guides, API Docs, and Support.',
        icon: FileCheck2,
        body: 'Access our comprehensive library of trade guides, platform tutorials, and developer documentation to integrate Tradevance into your existing ERP systems.',
        features: ['Developer API (Coming Soon)', 'Trade Guides', '24/7 Enterprise Support']
    }
};

export default function MarketingPage() {
    const { pageId } = useParams<{pageId: string}>();
    const navigate = useNavigate();
    const location = window.location;
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    let effectivePageId = pageId;
    if (!effectivePageId) {
        if (location.pathname.includes('intelligence')) effectivePageId = 'intelligence';
        else if (location.pathname.includes('resources')) effectivePageId = 'resources';
    }

    const data = contentMap[effectivePageId || 'about'] || contentMap['about'];
    const Icon = data.icon;

    const navigateTo = (path: string) => {
        setMobileMenuOpen(false);
        navigate(path);
    };

    return (
        <div className="flex min-h-screen flex-col dark:bg-[#000000] bg-gray-100 dark:text-white text-gray-900 font-sans">
            {/* Header */}
            <header className="flex justify-between items-center z-50 w-full max-w-7xl mx-auto p-4 sm:p-6 md:p-12 absolute top-0 left-1/2 -translate-x-1/2">
                <div className="flex items-center gap-2 sm:gap-4 cursor-pointer shrink-0" onClick={() => navigate('/')}>
                    <img src="/logo.png" alt="Tradevance Logo" className="w-14 h-14 md:w-20 md:h-20 object-contain drop-shadow-md" />
                    <div className="flex flex-col">
                        <span className="font-extrabold text-xl md:text-2xl leading-tight tracking-wide">TRADEVANCE</span>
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
                                    <button onClick={() => navigateTo('/solutions/buyers')} className="px-4 py-2 text-left hover:bg-gray-100 dark:hover:bg-gray-800 dark:text-gray-300 dark:hover:text-white">Buyers</button>
                                    <button onClick={() => navigateTo('/solutions/sellers')} className="px-4 py-2 text-left hover:bg-gray-100 dark:hover:bg-gray-800 dark:text-gray-300 dark:hover:text-white">Sellers</button>
                                    <button onClick={() => navigateTo('/solutions/commodities')} className="px-4 py-2 text-left hover:bg-gray-100 dark:hover:bg-gray-800 dark:text-gray-300 dark:hover:text-white">Commodities</button>
                                    <button onClick={() => navigateTo('/solutions/rfq')} className="px-4 py-2 text-left hover:bg-gray-100 dark:hover:bg-gray-800 dark:text-gray-300 dark:hover:text-white">RFQ & Tenders</button>
                                </div>
                            </div>
                        </div>

                        <button onClick={() => navigateTo('/intelligence')} className="dark:hover:text-white hover:text-gray-900 py-2">Intelligence</button>
                        <button onClick={() => navigateTo('/resources')} className="dark:hover:text-white hover:text-gray-900 py-2">Resources</button>

                        {/* Company Dropdown */}
                        <div className="relative group">
                            <button className="dark:hover:text-white hover:text-gray-900 flex items-center gap-1 py-2 cursor-pointer">
                                Company <ChevronDown size={14} className="transition-transform group-hover:rotate-180" />
                            </button>
                            <div className="absolute top-full left-0 mt-2 w-48 bg-white dark:bg-[#101922] border border-gray-200 dark:border-gray-800 rounded-lg shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50">
                                <div className="flex flex-col py-2">
                                    <button onClick={() => navigateTo('/company/trust')} className="px-4 py-2 text-left hover:bg-gray-100 dark:hover:bg-gray-800 dark:text-gray-300 dark:hover:text-white">Trust & Verification</button>
                                    <button onClick={() => navigateTo('/company/about')} className="px-4 py-2 text-left hover:bg-gray-100 dark:hover:bg-gray-800 dark:text-gray-300 dark:hover:text-white">About Us</button>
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
                </div>
            </header>

            {/* Content Body */}
            <main className="flex-1 flex flex-col justify-center items-center mt-32 p-6 md:p-12 relative z-10 w-full max-w-7xl mx-auto">
                <div className="w-full max-w-4xl text-center flex flex-col items-center">
                    <div className="w-20 h-20 bg-[#d8b65c]/10 rounded-full flex items-center justify-center mb-6 text-[#d8b65c] border border-[#d8b65c]/20">
                        <Icon size={40} />
                    </div>
                    <h1 className="text-5xl md:text-6xl font-extrabold tracking-tight mb-6">{data.title}</h1>
                    <p className="text-xl md:text-2xl dark:text-gray-400 text-gray-600 mb-8 max-w-2xl mx-auto font-medium">{data.subtitle}</p>
                    <p className="text-base md:text-lg dark:text-gray-500 text-gray-600 mb-12 max-w-3xl mx-auto leading-relaxed">{data.body}</p>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full mb-16">
                        {data.features.map((feat: string, i: number) => (
                            <div key={i} className="dark:bg-[#101922] bg-white border dark:border-gray-800 border-gray-200 p-6 rounded-xl shadow-lg flex flex-col items-center text-center">
                                <ShieldCheck className="text-[#d8b65c] mb-3" size={24} />
                                <span className="font-bold">{feat}</span>
                            </div>
                        ))}
                    </div>

                    <div className="flex flex-col sm:flex-row gap-4">
                        <button onClick={() => navigate('/login?mode=signup')} className="bg-[#d8b65c] hover:bg-[#c9a34a] text-black font-bold px-8 py-4 rounded-lg text-lg transition-colors shadow-xl shadow-[#d8b65c]/20 flex items-center justify-center gap-2">
                            Join Tradevance <ArrowRight size={20} />
                        </button>
                        <button onClick={() => navigate('/')} className="dark:bg-[#101922] bg-white hover:bg-gray-50 dark:hover:bg-gray-900 border dark:border-gray-700 border-gray-300 dark:text-white text-gray-900 font-bold px-8 py-4 rounded-lg text-lg transition-colors flex items-center justify-center gap-2">
                            Back to Home
                        </button>
                    </div>
                </div>
            </main>

            {/* Footer */}
            <footer className="border-t dark:border-gray-800 border-gray-200 dark:bg-[#070b10] bg-gray-100 py-12 relative z-10">
                <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-6">
                    <div className="flex items-center gap-3">
                        <img src="/logo.png" alt="Tradevance" className="w-8 h-8 grayscale opacity-50" />
                        <span className="text-sm font-bold dark:text-gray-600 text-gray-400">© 2026 PT. Tradevance Global Resources. All rights reserved.</span>
                    </div>
                </div>
            </footer>
        </div>
    );
}
