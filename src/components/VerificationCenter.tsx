import React, { useState, useEffect, useRef } from 'react';
import { ShieldCheck, CheckCircle2, Clock, Upload, Building, FileText, XCircle, Info } from 'lucide-react';
import { useAuth } from '../AuthContext';
import { db, storage } from '../firebase';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';

export default function VerificationCenter() {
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
              <p className="text-sm text-gray-400 mb-6">Unggah dokumen registrasi perusahaan Anda untuk memulai proses KYC.</p>
              
              <div className="w-full bg-blue-500/5 border border-blue-500/20 rounded-xl p-4 mb-6 text-left">
                <h4 className="text-blue-400 font-bold text-sm mb-2 flex items-center gap-2"><Info size={16}/> Persyaratan Dokumen Wajib:</h4>
                <ul className="text-xs text-gray-300 space-y-2 list-disc pl-5">
                  <li><strong>NIB</strong> (Nomor Induk Berusaha)</li>
                  <li><strong>NPWP</strong> (Nomor Pokok Wajib Pajak Perusahaan)</li>
                  <li><strong>KTP Direktur</strong> / Penanggung Jawab</li>
                </ul>
                <div className="mt-3 text-[10px] text-blue-300 bg-blue-500/10 p-2 rounded">
                  *Harap scan dan <strong>gabungkan ke-3 dokumen di atas menjadi 1 file PDF</strong> untuk diunggah.
                </div>
              </div>
              
              <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept=".pdf" />
              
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
                    <span className="text-sm text-gray-400">Klik untuk unggah dokumen gabungan (Hanya PDF)</span>
                  </>
                )}
              </div>
              
              <button 
                onClick={handleSubmit}
                disabled={!file || uploading}
                className="bg-[#d8b65c] disabled:opacity-50 text-[#070b10] px-6 py-2.5 rounded-lg font-bold hover:bg-[#e0c274] transition-colors w-full max-w-sm flex items-center justify-center gap-2 shadow-lg shadow-[#d8b65c]/20">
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
