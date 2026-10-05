import React, { useState, useEffect, useRef } from 'react';
import { ShieldCheck, CheckCircle2, Clock, Upload, Building, FileText, XCircle, Info, Check } from 'lucide-react';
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

  const [incFile, setIncFile] = useState<File | null>(null);
  const [taxFile, setTaxFile] = useState<File | null>(null);
  const [idFile, setIdFile] = useState<File | null>(null);

  const incInputRef = useRef<HTMLInputElement>(null);
  const taxInputRef = useRef<HTMLInputElement>(null);
  const idInputRef = useRef<HTMLInputElement>(null);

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

  const handleSubmit = async () => {
    if (!currentUser || !userData?.organizationId || !incFile || !taxFile || !idFile) return;
    setUploading(true);
    try {
      const orgId = userData.organizationId;
      
      const incRef = ref(storage, `kyc_documents/${orgId}/inc_${incFile.name}`);
      await uploadBytes(incRef, incFile);
      const incUrl = await getDownloadURL(incRef);

      const taxRef = ref(storage, `kyc_documents/${orgId}/tax_${taxFile.name}`);
      await uploadBytes(taxRef, taxFile);
      const taxUrl = await getDownloadURL(taxRef);

      const idRef = ref(storage, `kyc_documents/${orgId}/id_${idFile.name}`);
      await uploadBytes(idRef, idFile);
      const idUrl = await getDownloadURL(idRef);

      // Update Firestore
      const orgRef = doc(db, 'organizations', orgId);
      await updateDoc(orgRef, { 
        verificationStatus: 'Pending Verification',
        documents: {
          incorporation: { url: incUrl, name: incFile.name },
          tax: { url: taxUrl, name: taxFile.name },
          id: { url: idUrl, name: idFile.name },
        },
        rejectionReason: '',
        submittedAt: new Date().toISOString()
      });
      
      setVerificationState('Pending Verification');
      setIncFile(null);
      setTaxFile(null);
      setIdFile(null);
    } catch (e: any) {
      console.error(e);
      alert("Failed to upload documents: " + e.message);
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

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        {/* Ladder */}
        <div className="lg:col-span-5">
          <h3 className="text-lg font-bold text-white mb-6">Evidence Ladder</h3>
          <div className="space-y-6">
            {steps.map((step, index) => {
              const isPast = index <= currentStepIndex && verificationState !== 'Unverified' && verificationState !== 'Rejected';
              const isCurrent = index === currentStepIndex && verificationState !== 'Rejected';
              return (
                <div key={index} className="flex gap-4">
                  <div className="flex flex-col items-center">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center border-2 flex-shrink-0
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
        <div className="lg:col-span-7 bg-[#0c131b] rounded-xl border border-gray-800 p-6 flex flex-col items-center justify-center text-center">
          
          {verificationState === 'Rejected' && (
            <div className="bg-red-500/10 border border-red-500/20 p-4 rounded-xl mb-6 w-full text-left flex gap-3">
              <XCircle className="text-red-500 flex-shrink-0" size={24} />
              <div>
                <h4 className="text-red-500 font-bold mb-1">Verification Rejected</h4>
                <p className="text-sm text-gray-300">{rejectionReason}</p>
                <p className="text-xs text-gray-500 mt-2">Please re-upload your documents based on the feedback above.</p>
              </div>
            </div>
          )}

          {(verificationState === 'Unverified' || verificationState === 'Rejected') ? (
            <div className="w-full text-left">
              <div className="flex items-center justify-center mb-4">
                <Building size={48} className="text-gray-600" />
              </div>
              <h3 className="text-xl font-bold text-white mb-2 text-center">Verify Your Business</h3>
              <p className="text-sm text-gray-400 mb-6 text-center">Upload your corporate registration documents to start the KYC process.</p>
              
              <div className="w-full bg-blue-500/5 border border-blue-500/20 rounded-xl p-4 mb-6">
                <h4 className="text-blue-400 font-bold text-sm mb-2 flex items-center gap-2"><Info size={16}/> Required KYC Documents:</h4>
                <p className="text-xs text-gray-400 mb-4">Please upload clear, legible copies of the following documents.</p>
                
                <div className="space-y-4">
                  {/* Upload 1 */}
                  <div className="flex items-center gap-4 bg-black/40 p-3 rounded-lg border border-gray-800">
                    <div className="flex-1">
                      <div className="text-sm text-white font-bold">1. Certificate of Incorporation / Business Registration</div>
                      <div className="text-xs text-gray-500">Official registry document showing company formation.</div>
                    </div>
                    <input type="file" ref={incInputRef} onChange={e => setIncFile(e.target.files?.[0] || null)} className="hidden" accept=".pdf,.jpg,.jpeg,.png" />
                    {incFile ? (
                      <div className="flex items-center gap-2 text-green-500 bg-green-500/10 px-3 py-1.5 rounded-lg border border-green-500/20 cursor-pointer" onClick={() => incInputRef.current?.click()}>
                        <Check size={14}/> <span className="text-xs font-bold truncate max-w-[100px]">{incFile.name}</span>
                      </div>
                    ) : (
                      <button onClick={() => incInputRef.current?.click()} className="flex items-center gap-2 text-gray-400 hover:text-white bg-gray-800 hover:bg-gray-700 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors">
                        <Upload size={14}/> Upload
                      </button>
                    )}
                  </div>

                  {/* Upload 2 */}
                  <div className="flex items-center gap-4 bg-black/40 p-3 rounded-lg border border-gray-800">
                    <div className="flex-1">
                      <div className="text-sm text-white font-bold">2. Company Tax Identification Number</div>
                      <div className="text-xs text-gray-500">Official tax registration document (e.g., VAT or TIN).</div>
                    </div>
                    <input type="file" ref={taxInputRef} onChange={e => setTaxFile(e.target.files?.[0] || null)} className="hidden" accept=".pdf,.jpg,.jpeg,.png" />
                    {taxFile ? (
                      <div className="flex items-center gap-2 text-green-500 bg-green-500/10 px-3 py-1.5 rounded-lg border border-green-500/20 cursor-pointer" onClick={() => taxInputRef.current?.click()}>
                        <Check size={14}/> <span className="text-xs font-bold truncate max-w-[100px]">{taxFile.name}</span>
                      </div>
                    ) : (
                      <button onClick={() => taxInputRef.current?.click()} className="flex items-center gap-2 text-gray-400 hover:text-white bg-gray-800 hover:bg-gray-700 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors">
                        <Upload size={14}/> Upload
                      </button>
                    )}
                  </div>

                  {/* Upload 3 */}
                  <div className="flex items-center gap-4 bg-black/40 p-3 rounded-lg border border-gray-800">
                    <div className="flex-1">
                      <div className="text-sm text-white font-bold">3. Director / UBO Government ID</div>
                      <div className="text-xs text-gray-500">Passport or National ID of the primary authorized signatory.</div>
                    </div>
                    <input type="file" ref={idInputRef} onChange={e => setIdFile(e.target.files?.[0] || null)} className="hidden" accept=".pdf,.jpg,.jpeg,.png" />
                    {idFile ? (
                      <div className="flex items-center gap-2 text-green-500 bg-green-500/10 px-3 py-1.5 rounded-lg border border-green-500/20 cursor-pointer" onClick={() => idInputRef.current?.click()}>
                        <Check size={14}/> <span className="text-xs font-bold truncate max-w-[100px]">{idFile.name}</span>
                      </div>
                    ) : (
                      <button onClick={() => idInputRef.current?.click()} className="flex items-center gap-2 text-gray-400 hover:text-white bg-gray-800 hover:bg-gray-700 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors">
                        <Upload size={14}/> Upload
                      </button>
                    )}
                  </div>
                </div>
              </div>
              
              <div className="flex justify-center">
                <button 
                  onClick={handleSubmit}
                  disabled={!incFile || !taxFile || !idFile || uploading}
                  className="bg-[#d8b65c] disabled:opacity-50 text-[#070b10] px-6 py-3 rounded-lg font-bold hover:bg-[#e0c274] transition-colors w-full flex items-center justify-center gap-2 shadow-lg shadow-[#d8b65c]/20">
                  {uploading ? <Clock size={16} className="animate-spin" /> : <ShieldCheck size={16} />}
                  {uploading ? 'Uploading & Analyzing...' : 'Submit for Verification'}
                </button>
              </div>
            </div>
          ) : verificationState === 'Pending Verification' ? (
            <>
              <Clock size={64} className="text-[#d8b65c] mb-4 animate-pulse" />
              <h3 className="text-xl font-bold text-white mb-2">Review in Progress</h3>
              <p className="text-sm text-gray-400">Your documents are currently under review by our Compliance AI and Operator team. Please stand by.</p>
            </>
          ) : (
            <>
              <ShieldCheck size={64} className="text-green-500 mb-4" />
              <h3 className="text-xl font-bold text-white mb-2">Status: {verificationState}</h3>
              <p className="text-sm text-gray-400">Your organization has fulfilled the verification requirements for this tier.</p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
