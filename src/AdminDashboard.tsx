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
        return <div className="min-h-screen bg-[#070b10] text-white flex items-center justify-center">Loading Admin Environment...</div>;
    }

    return (
        <div className="flex min-h-screen bg-[#070b10] text-white font-sans">
            {/* Sidebar */}
            <div className="w-64 bg-[#0c131b] border-r border-gray-800 flex flex-col hidden md:flex">
                <div className="h-16 flex items-center px-6 border-b border-gray-800">
                    <span className="text-red-500 font-bold text-lg flex items-center gap-2"><ShieldAlert size={20}/> ADMIN OS</span>
                </div>
                <div className="p-4 flex-1">
                    <div className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-3 px-3">Operations</div>
                    <nav className="space-y-1">
                        <a href="#" className="flex items-center gap-3 px-3 py-2 bg-red-500/10 text-red-500 rounded-lg text-sm font-bold border border-red-500/20">
                            <ShieldCheck size={16}/> KYC Approvals
                        </a>
                        <a href="#" className="flex items-center gap-3 px-3 py-2 text-gray-400 hover:text-white hover:bg-gray-800 rounded-lg text-sm font-medium transition-colors">
                            <FileText size={16}/> RFQ Monitoring
                        </a>
                    </nav>
                </div>
                <div className="p-4 border-t border-gray-800">
                    <div className="flex items-center gap-3 mb-4 px-2">
                        <div className="w-8 h-8 rounded-full bg-red-600 flex items-center justify-center font-bold text-xs">OP</div>
                        <div>
                            <div className="text-xs font-bold">{userData.name}</div>
                            <div className="text-[10px] text-gray-500">System Operator</div>
                        </div>
                    </div>
                    <button onClick={handleLogout} className="w-full flex items-center gap-2 justify-center py-2 bg-gray-800 hover:bg-gray-700 text-gray-300 rounded-lg text-xs font-bold transition-colors">
                        <LogOut size={14}/> Secure Sign Out
                    </button>
                </div>
            </div>

            {/* Main Content */}
            <div className="flex-1 flex flex-col h-screen overflow-hidden">
                <header className="h-16 bg-[#0c131b] border-b border-gray-800 flex items-center px-6 justify-between md:justify-end">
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
    const q = query(orgsRef, where('verificationStatus', '==', 'Pending Verification'));
    const snapshot = await getDocs(q);
    const orgs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    setPendingOrgs(orgs);
    setLoading(false);
  };

  const handleApprove = async (orgId: string) => {
    setProcessing(true);
    try {
      await updateDoc(doc(db, 'organizations', orgId), {
        verificationStatus: 'Registry Verified',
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

  const handleReject = async (orgId: string) => {
    if (!reason.trim()) {
      alert("Harap masukkan alasan penolakan!");
      return;
    }
    setProcessing(true);
    try {
      await updateDoc(doc(db, 'organizations', orgId), {
        verificationStatus: 'Rejected',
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
          <h1 className="text-2xl font-bold text-white mb-2">KYC Approvals</h1>
          <p className="text-sm text-gray-400">Tinjau dan setujui pendaftaran perusahaan baru.</p>
        </div>
        <button onClick={fetchPending} className="bg-gray-800 px-4 py-2 rounded-lg text-sm text-white hover:bg-gray-700 font-bold border border-gray-700">Refresh Data</button>
      </div>

      {pendingOrgs.length === 0 ? (
        <div className="text-center py-16 bg-[#101922] border border-dashed border-gray-800 rounded-2xl">
          <CheckCircle2 size={48} className="mx-auto text-gray-600 mb-4" />
          <h3 className="text-lg text-white font-bold mb-1">All Clear!</h3>
          <p className="text-gray-500 text-sm">No pending KYC verification requests at this time.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {pendingOrgs.map(org => (
            <div key={org.id} className="bg-[#101922] border border-gray-800 p-6 rounded-xl flex flex-col md:flex-row gap-6 justify-between items-start md:items-center">
              <div>
                <h3 className="text-lg font-bold text-white flex items-center gap-3">
                  {org.name} 
                  <span className="bg-[#d8b65c]/10 text-[#d8b65c] text-[10px] px-2 py-0.5 rounded uppercase font-bold border border-[#d8b65c]/20">{org.type}</span>
                </h3>
                <p className="text-sm text-gray-500 mt-1">Submitted: {new Date(org.submittedAt).toLocaleString()}</p>
                
                {org.documents && (
                  <div className="flex flex-wrap gap-2 mt-4">
                    {org.documents.incorporation && (
                      <a href={org.documents.incorporation.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-blue-400 hover:text-blue-300 text-xs bg-blue-500/10 hover:bg-blue-500/20 px-2.5 py-1 rounded-lg border border-blue-500/20 transition-colors font-medium">
                        <FileText size={14} /> Incorporation
                      </a>
                    )}
                    {org.documents.tax && (
                      <a href={org.documents.tax.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-blue-400 hover:text-blue-300 text-xs bg-blue-500/10 hover:bg-blue-500/20 px-2.5 py-1 rounded-lg border border-blue-500/20 transition-colors font-medium">
                        <FileText size={14} /> Tax ID
                      </a>
                    )}
                    {org.documents.id && (
                      <a href={org.documents.id.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-blue-400 hover:text-blue-300 text-xs bg-blue-500/10 hover:bg-blue-500/20 px-2.5 py-1 rounded-lg border border-blue-500/20 transition-colors font-medium">
                        <FileText size={14} /> Director ID
                      </a>
                    )}
                  </div>
                )}
                {org.documentUrl && !org.documents && (
                  <a href={org.documentUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-blue-400 hover:text-blue-300 text-xs mt-4 bg-blue-500/10 hover:bg-blue-500/20 px-2.5 py-1 rounded-lg border border-blue-500/20 transition-colors font-medium">
                    <FileText size={14} /> Legacy Document
                  </a>
                )}
              </div>
              
              {rejectingId === org.id ? (
                <div className="flex flex-col gap-2 w-full md:w-auto bg-[#0c131b] p-3 rounded-lg border border-gray-800">
                  <textarea 
                    value={reason} 
                    onChange={e => setReason(e.target.value)} 
                    placeholder="Reason for rejection (e.g., ID unclear, missing pages)" 
                    className="bg-black border border-red-500/30 rounded-lg p-2.5 text-sm text-white min-w-[280px] focus:outline-none focus:border-red-500 transition-colors"
                    rows={2}
                  />
                  <div className="flex gap-2 justify-end">
                    <button onClick={() => setRejectingId('')} className="px-3 py-1.5 text-xs text-gray-400 hover:text-white font-medium">Cancel</button>
                    <button onClick={() => handleReject(org.id)} disabled={processing} className="bg-red-500 hover:bg-red-600 text-white px-3 py-1.5 text-xs font-bold rounded-lg flex items-center gap-1 shadow-lg shadow-red-500/20">
                      Submit Rejection <X size={14}/>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex gap-3 w-full md:w-auto">
                  <button onClick={() => setRejectingId(org.id)} disabled={processing} className="flex-1 md:flex-none bg-gray-800 hover:bg-red-500/10 text-gray-300 hover:text-red-400 border border-gray-700 hover:border-red-500/50 px-5 py-2.5 rounded-lg text-sm font-bold transition-all">
                    Reject
                  </button>
                  <button onClick={() => handleApprove(org.id)} disabled={processing} className="flex-1 md:flex-none bg-green-600 hover:bg-green-500 text-white px-5 py-2.5 rounded-lg text-sm font-bold transition-colors flex items-center justify-center gap-2 shadow-lg shadow-green-600/20">
                    Approve KYC <Check size={16} />
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
