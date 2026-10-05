import React, { useState, useEffect } from 'react';
import { Lock, ArrowRight, ShieldAlert } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { auth } from './firebase';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { useAuth } from './AuthContext';

export default function AdminLogin() {
    const navigate = useNavigate();
    const { currentUser, userData, loading: authLoading } = useAuth();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (!authLoading && currentUser && userData?.role === 'Operator') {
            navigate('/admin/dashboard');
        } else if (!authLoading && currentUser && userData?.role !== 'Operator') {
            // Log them out or send them away if they are a regular user trying to access admin login
            navigate('/dashboard');
        }
    }, [currentUser, userData, authLoading, navigate]);

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            await signInWithEmailAndPassword(auth, email, password);
            // The useEffect will handle routing to /admin/dashboard once userData loads
        } catch (err: any) {
            setError('Akses ditolak. Kredensial tidak valid.');
        } finally {
            setLoading(false);
        }
    };

    if (authLoading) return <div className="min-h-screen dark:bg-[#070b10] bg-gray-50 flex items-center justify-center dark:text-white text-gray-900">Loading...</div>;

    return (
        <div className="flex min-h-screen dark:bg-[#070b10] bg-gray-50 text-gray-200 font-sans items-center justify-center p-6">
            <div className="w-full max-w-md dark:bg-[#101922] bg-white p-8 rounded-2xl border dark:border-gray-800 border-gray-200 shadow-2xl relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-red-600 to-orange-500"></div>
                
                <div className="text-center mb-8">
                    <div className="w-14 h-14 mx-auto rounded-full flex items-center justify-center bg-red-500/10 border border-red-500/20 mb-6">
                        <ShieldAlert size={28} className="text-red-500" />
                    </div>
                    <div className="text-red-500 text-[10px] font-bold tracking-widest uppercase mb-2">RESTRICTED AREA</div>
                    <h2 className="text-2xl font-bold mb-1 dark:text-white text-gray-900">Admin Operations</h2>
                    <p className="text-gray-500 text-xs">Authorized personnel only. All access is logged.</p>
                </div>

                {error && <div className="mb-6 p-3 bg-red-500/10 text-red-500 text-xs font-bold rounded-lg border border-red-500/20 text-center">{error}</div>}

                <form className="flex flex-col gap-4" onSubmit={handleLogin}>
                    <input 
                        type="email" 
                        required
                        value={email}
                        onChange={(e)=>setEmail(e.target.value)}
                        placeholder="Admin Email" 
                        className="w-full dark:bg-[#0c131b] bg-white border dark:border-gray-700 border-gray-300 rounded-lg py-3 px-4 text-sm focus:outline-none focus:border-red-500 transition-all dark:text-white text-gray-900 placeholder-gray-600" 
                    />
                    <input 
                        type="password" 
                        required
                        value={password}
                        onChange={(e)=>setPassword(e.target.value)}
                        placeholder="Password" 
                        className="w-full dark:bg-[#0c131b] bg-white border dark:border-gray-700 border-gray-300 rounded-lg py-3 px-4 text-sm focus:outline-none focus:border-red-500 transition-all dark:text-white text-gray-900 placeholder-gray-600" 
                    />
                    
                    <button disabled={loading} type="submit" className="w-full mt-4 bg-red-600 hover:bg-red-700 disabled:opacity-50 dark:text-white text-gray-900 font-bold py-3 rounded-lg transition-colors flex justify-center items-center gap-2">
                        <Lock size={16} /> Secure Sign In <ArrowRight size={16} />
                    </button>
                </form>
                
                <div className="mt-8 text-center">
                    <button onClick={() => navigate('/')} className="text-gray-600 dark:hover:text-gray-400 hover:text-gray-600 text-xs font-medium">Return to public portal</button>
                </div>
            </div>
        </div>
    );
}
