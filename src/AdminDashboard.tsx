import React, { useState, useEffect } from 'react';
import { ShieldAlert, LogOut, CheckCircle2, AlertCircle, FileText, Check, X, ShieldCheck } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from './AuthContext';
import { db } from './firebase';
import { collection, query, where, getDocs, updateDoc, doc } from 'firebase/firestore';

export default function AdminDashboard() {
    const navigate = useNavigate();
    const { currentUser, userData, loading, logout } = useAuth();
    
    useEffect(() => {
        if (!loading) {
            if (!currentUser) {
                navigate('/admin');
            } else if (userData?.role !== 'Operator') {
                navigate('/dashboard');
            }
        }
    }, [currentUser, userData, loading, navigate]);

    const handleLogout = async () => {
        await logout();
        navigate('/admin');
    };

    if (loading || !userData || userData.role !== 'Operator') {
        return <div className="min-h-screen dark:bg-[#070b10] bg-gray-50 dark:text-white text-gray-900 flex items-center justify-center">Loading Admin Environment...</div>;
    }

    return (
        <div className="flex min-h-screen dark:bg-[#070b10] bg-gray-50 dark:text-white text-gray-900 font-sans">
            {/* Sidebar */}
            <div className="w-64 dark:bg-[#0c131b] bg-white border-r dark:border-gray-800 border-gray-200 flex flex-col hidden md:flex">
                <div className="h-16 flex items-center px-6 border-b dark:border-gray-800 border-gray-200">
                    <span className="text-red-500 font-bold text-lg flex items-center gap-2"><ShieldAlert size={20}/> ADMIN OS</span>
                </div>
                <div className="p-4 flex-1">
                    <div className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-3 px-3">Operations</div>
                    <nav className="space-y-1">
                        <a href="#" className="flex items-center gap-3 px-3 py-2 bg-red-500/10 text-red-500 rounded-lg text-sm font-bold border border-red-500/20">
                            <ShieldCheck size={16}/> KYC Approvals
                        </a>
                        <a href="#" className="flex items-center gap-3 px-3 py-2 dark:text-gray-400 text-gray-600 dark:hover:text-white hover:text-gray-900 dark:hover:bg-gray-800 hover:bg-gray-100 rounded-lg text-sm font-medium transition-colors">
                            <FileText size={16}/> RFQ Monitoring
                        </a>
                    </nav>
                </div>
                <div className="p-4 border-t dark:border-gray-800 border-gray-200">
                    <div className="flex items-center gap-3 mb-4 px-2">
                        <div className="w-8 h-8 rounded-full bg-red-600 flex items-center justify-center font-bold text-xs">OP</div>
                        <div>
                            <div className="text-xs font-bold">{userData.name}</div>
                            <div className="text-[10px] text-gray-500">System Operator</div>
                        </div>
                    </div>
                    <button onClick={handleLogout} className="w-full flex items-center gap-2 justify-center py-2 dark:bg-gray-800 bg-gray-100 dark:hover:bg-gray-700 hover:bg-gray-200 dark:text-gray-300 text-gray-700 rounded-lg text-xs font-bold transition-colors">
                        <LogOut size={14}/> Secure Sign Out
                    </button>
                </div>
            </div>

            {/* Main Content */}
            <div className="flex-1 flex flex-col h-screen overflow-hidden">
                <header className="h-16 dark:bg-[#0c131b] bg-white border-b dark:border-gray-800 border-gray-200 flex items-center px-6 justify-between md:justify-end">
                    <div className="md:hidden font-bold text-red-500 flex items-center gap-2">
                        <ShieldAlert size={18}/> ADMIN OS
                    </div>
                </header>
                
                <main className="flex-1 overflow-y-auto p-6 lg:p-8">
                    <AdminKYCManager />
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

  useEffect(() => {
    fetchPending();
  }, []);

  const fetchPending = async () => {
    setLoading(true);
    const orgsRef = collection(db, 'organizations');
    // Fetch both Tier 1 and Tier 2 pending
    const q1 = query(orgsRef, where('verificationStatus', '==', 'Tier 1 Pending'));
    const q2 = query(orgsRef, where('verificationStatus', '==', 'Tier 2 Pending'));
    // Legacy support
    const q3 = query(orgsRef, where('verificationStatus', '==', 'Pending Verification'));
    
    const [snap1, snap2, snap3] = await Promise.all([getDocs(q1), getDocs(q2), getDocs(q3)]);
    
    const orgs = [
      ...snap1.docs.map(doc => ({ id: doc.id, ...doc.data() })),
      ...snap2.docs.map(doc => ({ id: doc.id, ...doc.data() })),
      ...snap3.docs.map(doc => ({ id: doc.id, ...doc.data() }))
    ];
    
    setPendingOrgs(orgs);
    setLoading(false);
  };

  const handleApprove = async (org: any) => {
    setProcessing(true);
    try {
      const isTier2 = org.verificationStatus === 'Tier 2 Pending';
      const newStatus = isTier2 ? 'Tier 2 Verified' : 'Tier 1 Verified';
      
      await updateDoc(doc(db, 'organizations', org.id), {
        verificationStatus: newStatus,
        rejectionReason: ''
      });
      await fetchPending();
    } catch(e) {
      console.error(e);
      alert("Error approving.");
    } finally {
      setProcessing(false);
    }
  };

  const handleReject = async (org: any) => {
    if (!reason.trim()) {
      alert("Please enter a rejection reason.");
      return;
    }
    setProcessing(true);
    try {
      const isTier2 = org.verificationStatus === 'Tier 2 Pending';
      const newStatus = isTier2 ? 'Tier 2 Rejected' : 'Tier 1 Rejected';

      await updateDoc(doc(db, 'organizations', org.id), {
        verificationStatus: newStatus,
        rejectionReason: reason
      });
      setRejectingId('');
      setReason('');
      await fetchPending();
    } catch(e) {
      console.error(e);
      alert("Error rejecting.");
    } finally {
      setProcessing(false);
    }
  };

  if (loading) return <div className="text-gray-500">Loading pending verifications...</div>;

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex justify-between items-end mb-8">
        <div>
          <h1 className="text-2xl font-bold dark:text-white text-gray-900 mb-2">KYC Approvals</h1>
          <p className="text-sm dark:text-gray-400 text-gray-600">Review and approve business verification requests.</p>
        </div>
        <button onClick={fetchPending} className="dark:bg-gray-800 bg-gray-100 px-4 py-2 rounded-lg text-sm dark:text-white text-gray-900 dark:hover:bg-gray-700 hover:bg-gray-200 font-bold border dark:border-gray-700 border-gray-300">Refresh Data</button>
      </div>

      {pendingOrgs.length === 0 ? (
        <div className="text-center py-16 dark:bg-[#101922] bg-white border border-dashed dark:border-gray-800 border-gray-200 rounded-2xl">
          <CheckCircle2 size={48} className="mx-auto text-gray-600 mb-4" />
          <h3 className="text-lg dark:text-white text-gray-900 font-bold mb-1">All Clear!</h3>
          <p className="text-gray-500 text-sm">No pending KYC verification requests at this time.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {pendingOrgs.map(org => {
            const isTier2 = org.verificationStatus === 'Tier 2 Pending';
            return (
            <div key={org.id} className="dark:bg-[#101922] bg-white border dark:border-gray-800 border-gray-200 p-6 rounded-xl flex flex-col md:flex-row gap-6 justify-between items-start md:items-center">
              <div>
                <h3 className="text-lg font-bold dark:text-white text-gray-900 flex items-center gap-3">
                  {org.name} 
                  <span className="bg-[#d8b65c]/10 text-[#d8b65c] text-[10px] px-2 py-0.5 rounded uppercase font-bold border border-[#d8b65c]/20">{org.type}</span>
                  <span className="bg-blue-500/10 text-blue-400 text-[10px] px-2 py-0.5 rounded uppercase font-bold border border-blue-500/20">{org.verificationStatus}</span>
                </h3>
                <p className="text-sm text-gray-500 mt-1">Submitted: {new Date(org.submittedAt).toLocaleString()}</p>
                
                {org.documents && (
                  <div className="flex flex-wrap gap-2 mt-4">
                    {Object.entries(org.documents).map(([key, docInfo]: [string, any]) => (
                      <a key={key} href={docInfo.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-blue-400 hover:text-blue-300 text-xs bg-blue-500/10 hover:bg-blue-500/20 px-2.5 py-1 rounded-lg border border-blue-500/20 transition-colors font-medium">
                        <FileText size={14} /> <span className="capitalize">{key}</span>
                      </a>
                    ))}
                  </div>
                )}
                
                {rejectingId === org.id && (
                  <div className="mt-4 dark:bg-[#070b10] bg-gray-50 p-3 rounded-lg border border-red-500/30">
                    <input 
                      type="text" 
                      placeholder="Rejection Reason..." 
                      className="w-full bg-transparent text-sm dark:text-white text-gray-900 outline-none mb-3"
                      value={reason}
                      onChange={e => setReason(e.target.value)}
                    />
                    <div className="flex gap-2 justify-end">
                      <button onClick={() => setRejectingId('')} className="px-3 py-1.5 text-xs dark:text-gray-400 text-gray-600 dark:hover:text-white hover:text-gray-900 font-medium">Cancel</button>
                      <button onClick={() => handleReject(org)} disabled={processing} className="bg-red-500 hover:bg-red-600 dark:text-white text-gray-900 px-3 py-1.5 text-xs font-bold rounded-lg flex items-center gap-1 shadow-lg shadow-red-500/20">
                        Submit Rejection <X size={14}/>
                      </button>
                    </div>
                  </div>
                )}
              </div>
              
              {rejectingId !== org.id && (
                <div className="flex gap-2 w-full md:w-auto mt-4 md:mt-0">
                  <button onClick={() => setRejectingId(org.id)} disabled={processing} className="flex-1 md:flex-none px-4 py-2 dark:bg-[#070b10] bg-gray-50 dark:text-gray-400 text-gray-600 hover:text-red-400 border dark:border-gray-800 border-gray-200 hover:border-red-500/50 rounded-lg text-sm font-bold transition-colors">
                    Reject
                  </button>
                  <button onClick={() => handleApprove(org)} disabled={processing} className="flex-1 md:flex-none px-4 py-2 bg-[#d8b65c] text-black hover:bg-[#e0c274] rounded-lg text-sm font-bold transition-colors shadow-lg shadow-[#d8b65c]/20 flex items-center justify-center gap-2">
                    <Check size={16}/> Approve {isTier2 ? 'Tier 2' : 'Tier 1'}
                  </button>
                </div>
              )}
            </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
