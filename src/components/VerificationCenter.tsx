import React, { useState, useEffect, useRef } from 'react';
import { ShieldCheck, CheckCircle2, Clock, Upload, AlertCircle, Building, FileText, XCircle, Check, X } from 'lucide-react';
import { useAuth } from '../AuthContext';
import { db, storage } from '../firebase';
import { doc, getDoc, updateDoc, collection, query, where, getDocs } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';

export default function VerificationCenter() {
  const { currentUser, userData } = useAuth();
  
  if (userData?.role === 'Operator') {
    return <AdminVerificationCenter />;
  }

  return <UserVerificationCenter />;
}

function UserVerificationCenter() {
  const { currentUser, userData } = useAuth();
  const [verificationState, setVerificationState] = useState('Unverified');
  const [rejectionReason, setRejectionReason] = useState('');
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const fetchVerificationStatus = async () => {
    if (currentUser && userData?.organizationId) {
      const orgRef = doc(db, 'organizations', userData.organizationId);
      const orgSnap = await getDoc(orgRef);
      if (orgSnap.exists()) {
        const data = orgSnap.data();
        setVerificationState(data.verificationStatus || 'Unverified');
        setRejectionReason(data.rejectionReason || '');
      }
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchVerificationStatus();
  }, [currentUser, userData]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleSubmit = async () => {
    if (!currentUser || !userData?.organizationId || !file) return;
    setUploading(true);
    try {
      // Upload document to Firebase Storage
      const storageRef = ref(storage, `kyc_documents/${userData.organizationId}/${file.name}`);
      await uploadBytes(storageRef, file);
      const downloadURL = await getDownloadURL(storageRef);

      // Update Firestore
      const orgRef = doc(db, 'organizations', userData.organizationId);
      await updateDoc(orgRef, { 
        verificationStatus: 'Pending Verification',
        documentUrl: downloadURL,
        documentName: file.name,
        rejectionReason: '',
        submittedAt: new Date().toISOString()
      });
      
      setVerificationState('Pending Verification');
      setFile(null);
    } catch (e: any) {
      console.error(e);
      alert("Gagal mengunggah dokumen: " + e.message);
    } finally {
      setUploading(false);
    }
  };

  const steps = [
    { level: 'Unverified', desc: 'Basic account created. Limited access to trade workflow.' },
    { level: 'Pending Verification', desc: 'Documents under review by AI & Operator.' },
    { level: 'Registry Verified', desc: 'Business identity confirmed via public registries.' },
    { level: 'Sanctions Checked', desc: 'Screened against global trade restriction lists.' },
    { level: 'Enhanced Verified', desc: 'Full KYB and financial capability cleared.' }
  ];

  let currentStepIndex = steps.findIndex(s => s.level === verificationState);
  if (currentStepIndex === -1 && verificationState !== 'Rejected') currentStepIndex = 0;
  if (verificationState === 'Rejected') currentStepIndex = 0; // Fallback to start

  if (loading) return <div className="text-gray-500 p-8">Loading verification status...</div>;

  return (
    <div className="bg-[#101922] rounded-xl border border-gray-800 p-8">
      <div className="flex items-center gap-4 mb-8">
        <div className="p-3 bg-[#d8b65c]/10 rounded-lg text-[#d8b65c]">
          <ShieldCheck size={32} />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-white">Verification Center</h2>
          <p className="text-sm text-gray-400">Establish trust to unlock transactions and Trade Rooms.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
        {/* Ladder */}
        <div>
          <h3 className="text-lg font-bold text-white mb-6">Evidence Ladder</h3>
          <div className="space-y-6">
            {steps.map((step, index) => {
              const isPast = index <= currentStepIndex && verificationState !== 'Unverified' && verificationState !== 'Rejected';
              const isCurrent = index === currentStepIndex && verificationState !== 'Rejected';
              return (
                <div key={index} className="flex gap-4">
                  <div className="flex flex-col items-center">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center border-2 
                      ${isPast || (isCurrent && verificationState !== 'Unverified') ? 'border-green-500 bg-green-500/20 text-green-500' : 'border-gray-700 bg-gray-800 text-gray-500'}`}>
                      {(isPast && !isCurrent) || verificationState === 'Enhanced Verified' ? <CheckCircle2 size={16} /> : 
                       (isCurrent && verificationState === 'Pending Verification' ? <Clock size={16} /> : 
                       <div className="w-2 h-2 rounded-full bg-current"></div>)}
                    </div>
                    {index < steps.length - 1 && (
                      <div className={`w-0.5 h-full my-1 ${isPast ? 'bg-green-500/50' : 'bg-gray-800'}`}></div>
                    )}
                  </div>
                  <div className="pb-6">
                    <h4 className={`font-bold ${isPast || isCurrent ? 'text-white' : 'text-gray-500'}`}>{step.level}</h4>
                    <p className="text-sm text-gray-500 mt-1">{step.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Action Panel */}
        <div className="bg-[#0c131b] rounded-xl border border-gray-800 p-6 flex flex-col items-center justify-center text-center">
          
          {verificationState === 'Rejected' && (
            <div className="bg-red-500/10 border border-red-500/20 p-4 rounded-xl mb-6 w-full text-left flex gap-3">
              <XCircle className="text-red-500 flex-shrink-0" size={24} />
              <div>
                <h4 className="text-red-500 font-bold mb-1">Verifikasi Ditolak</h4>
                <p className="text-sm text-gray-300">{rejectionReason}</p>
                <p className="text-xs text-gray-500 mt-2">Silakan unggah ulang dokumen yang sesuai dengan catatan di atas.</p>
              </div>
            </div>
          )}

          {(verificationState === 'Unverified' || verificationState === 'Rejected') ? (
            <>
              <Building size={48} className="text-gray-600 mb-4" />
              <h3 className="text-xl font-bold text-white mb-2">Verify Your Business</h3>
              <p className="text-sm text-gray-400 mb-6">Unggah dokumen registrasi perusahaan (NIB/SIUP/Legalitas) untuk memulai.</p>
              
              <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept=".pdf,image/*" />
              
              <div 
                onClick={() => fileInputRef.current?.click()}
                className={`w-full max-w-sm border-2 border-dashed ${file ? 'border-green-500 bg-green-500/5' : 'border-gray-700 hover:border-[#d8b65c] hover:bg-[#d8b65c]/5'} rounded-xl p-8 mb-4 cursor-pointer transition-colors`}
              >
                {file ? (
                  <>
                    <FileText size={24} className="mx-auto text-green-500 mb-2" />
                    <span className="text-sm text-green-400 break-all">{file.name}</span>
                  </>
                ) : (
                  <>
                    <Upload size={24} className="mx-auto text-gray-500 mb-2" />
                    <span className="text-sm text-gray-400">Klik untuk unggah dokumen (PDF, JPG, PNG)</span>
                  </>
                )}
              </div>
              
              <button 
                onClick={handleSubmit}
                disabled={!file || uploading}
                className="bg-[#d8b65c] disabled:opacity-50 text-[#070b10] px-6 py-2.5 rounded-lg font-bold hover:bg-[#e0c274] transition-colors w-full max-w-sm flex items-center justify-center gap-2">
                {uploading ? <Clock size={16} className="animate-spin" /> : <ShieldCheck size={16} />}
                {uploading ? 'Mengunggah & Menganalisis AI...' : 'Submit for Verification'}
              </button>
            </>
          ) : verificationState === 'Pending Verification' ? (
            <>
              <Clock size={64} className="text-[#d8b65c] mb-4 animate-pulse" />
              <h3 className="text-xl font-bold text-white mb-2">Review in Progress</h3>
              <p className="text-sm text-gray-400">Dokumen Anda sedang ditinjau oleh AI dan Tim Kepatuhan (Compliance). Mohon tunggu beberapa saat.</p>
            </>
          ) : (
            <>
              <ShieldCheck size={64} className="text-green-500 mb-4" />
              <h3 className="text-xl font-bold text-white mb-2">Status: {verificationState}</h3>
              <p className="text-sm text-gray-400">Organisasi Anda telah memenuhi persyaratan verifikasi untuk level ini.</p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function AdminVerificationCenter() {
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

  if (loading) return <div className="p-8 text-gray-500">Loading pending verifications...</div>;

  return (
    <div className="bg-[#101922] rounded-xl border border-gray-800 p-8">
      <div className="flex justify-between items-center mb-8">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-red-500/10 rounded-lg text-red-500">
            <AlertCircle size={32} />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-white">Admin KYC Center</h2>
            <p className="text-sm text-gray-400">Tinjau dan setujui pendaftaran perusahaan baru.</p>
          </div>
        </div>
        <button onClick={fetchPending} className="bg-gray-800 px-4 py-2 rounded text-sm text-white hover:bg-gray-700">Refresh</button>
      </div>

      {pendingOrgs.length === 0 ? (
        <div className="text-center py-12 border border-dashed border-gray-800 rounded-xl">
          <CheckCircle2 size={48} className="mx-auto text-gray-600 mb-4" />
          <h3 className="text-lg text-white font-bold">Semua Bersih!</h3>
          <p className="text-gray-500">Tidak ada pengajuan verifikasi yang tertunda.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {pendingOrgs.map(org => (
            <div key={org.id} className="bg-[#0c131b] border border-gray-800 p-6 rounded-xl flex flex-col md:flex-row gap-6 justify-between items-start md:items-center">
              <div>
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  {org.name} <span className="bg-[#d8b65c]/10 text-[#d8b65c] text-[10px] px-2 py-0.5 rounded uppercase">{org.type}</span>
                </h3>
                <p className="text-sm text-gray-500 mt-1">Diajukan: {new Date(org.submittedAt).toLocaleString('id-ID')}</p>
                {org.documentUrl && (
                  <a href={org.documentUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 text-blue-400 hover:text-blue-300 text-sm mt-3 bg-blue-500/10 px-3 py-1.5 rounded-lg border border-blue-500/20">
                    <FileText size={16} /> Lihat Dokumen yang Diunggah
                  </a>
                )}
              </div>
              
              {rejectingId === org.id ? (
                <div className="flex flex-col gap-2 w-full md:w-auto">
                  <textarea 
                    value={reason} 
                    onChange={e => setReason(e.target.value)} 
                    placeholder="Alasan penolakan (misal: Dokumen buram, nama tidak cocok)" 
                    className="bg-gray-900 border border-red-500/50 rounded-lg p-2 text-sm text-white min-w-[250px] focus:outline-none focus:border-red-500"
                    rows={2}
                  />
                  <div className="flex gap-2 justify-end">
                    <button onClick={() => setRejectingId('')} className="px-3 py-1.5 text-xs text-gray-400 hover:text-white">Batal</button>
                    <button onClick={() => handleReject(org.id)} disabled={processing} className="bg-red-500 hover:bg-red-600 text-white px-3 py-1.5 text-xs font-bold rounded-lg flex items-center gap-1">
                      Kirim Penolakan <X size={14}/>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex gap-3 w-full md:w-auto">
                  <button onClick={() => setRejectingId(org.id)} disabled={processing} className="flex-1 md:flex-none border border-red-500/50 text-red-400 hover:bg-red-500/10 px-4 py-2 rounded-lg text-sm font-bold transition-colors">
                    Tolak
                  </button>
                  <button onClick={() => handleApprove(org.id)} disabled={processing} className="flex-1 md:flex-none bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-lg text-sm font-bold transition-colors flex items-center justify-center gap-2">
                    Setujui <Check size={16} />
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
