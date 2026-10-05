import React, { useState, useEffect, useRef } from 'react';
import { ShieldCheck, CheckCircle2, Clock, Upload, Building, FileText, XCircle, Info, Check, Award, ChevronRight } from 'lucide-react';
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

  // Tier 1 Files
  const [incFile, setIncFile] = useState<File | null>(null);
  const [taxFile, setTaxFile] = useState<File | null>(null);
  const [idFile, setIdFile] = useState<File | null>(null);

  // Tier 2 Files
  const [addressFile, setAddressFile] = useState<File | null>(null);
  const [licenseFile, setLicenseFile] = useState<File | null>(null);

  const incInputRef = useRef<HTMLInputElement>(null);
  const taxInputRef = useRef<HTMLInputElement>(null);
  const idInputRef = useRef<HTMLInputElement>(null);
  const addressInputRef = useRef<HTMLInputElement>(null);
  const licenseInputRef = useRef<HTMLInputElement>(null);

  const fetchVerificationStatus = async () => {
    if (currentUser && userData?.organizationId) {
      const orgRef = doc(db, 'organizations', userData.organizationId);
      const orgSnap = await getDoc(orgRef);
      if (orgSnap.exists()) {
        const data = orgSnap.data();
        // Map legacy states to new states if necessary
        let currentState = data.verificationStatus || 'Unverified';
        if (currentState === 'Pending Verification') currentState = 'Tier 1 Pending';
        if (currentState === 'Registry Verified') currentState = 'Tier 1 Verified';
        
        setVerificationState(currentState);
        setRejectionReason(data.rejectionReason || '');
      }
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchVerificationStatus();
  }, [currentUser, userData]);

  const submitTier1 = async () => {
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

      const orgRef = doc(db, 'organizations', orgId);
      await updateDoc(orgRef, { 
        verificationStatus: 'Tier 1 Pending',
        documents: {
          incorporation: { url: incUrl, name: incFile.name },
          tax: { url: taxUrl, name: taxFile.name },
          id: { url: idUrl, name: idFile.name },
        },
        rejectionReason: '',
        submittedAt: new Date().toISOString()
      });
      
      setVerificationState('Tier 1 Pending');
    } catch (e: any) {
      console.error(e);
      alert("Failed to upload documents: " + e.message);
    } finally {
      setUploading(false);
    }
  };

  const submitTier2 = async () => {
    if (!currentUser || !userData?.organizationId || !addressFile || !licenseFile) return;
    setUploading(true);
    try {
      const orgId = userData.organizationId;
      
      const addressRef = ref(storage, `kyc_documents/${orgId}/addr_${addressFile.name}`);
      await uploadBytes(addressRef, addressFile);
      const addressUrl = await getDownloadURL(addressRef);

      const licenseRef = ref(storage, `kyc_documents/${orgId}/lic_${licenseFile.name}`);
      await uploadBytes(licenseRef, licenseFile);
      const licenseUrl = await getDownloadURL(licenseRef);

      const orgRef = doc(db, 'organizations', orgId);
      // We keep existing docs and add the new ones
      await updateDoc(orgRef, { 
        verificationStatus: 'Tier 2 Pending',
        'documents.address': { url: addressUrl, name: addressFile.name },
        'documents.license': { url: licenseUrl, name: licenseFile.name },
        rejectionReason: '',
        submittedAt: new Date().toISOString()
      });
      
      setVerificationState('Tier 2 Pending');
    } catch (e: any) {
      console.error(e);
      alert("Failed to upload documents: " + e.message);
    } finally {
      setUploading(false);
    }
  };

  const steps = [
    { level: 'Unverified', desc: 'Limited access. Must complete Tier 1.', icon: <Building size={16} /> },
    { level: 'Tier 1 Verified', desc: 'Basic Corporate Identity Verified.', icon: <ShieldCheck size={16} /> },
    { level: 'Tier 2 Verified', desc: 'Trusted Entity. Full Trading Rights.', icon: <Award size={16} /> }
  ];

  let currentStepIndex = 0;
  if (verificationState.includes('Tier 1') && verificationState !== 'Tier 1 Rejected') currentStepIndex = 1;
  if (verificationState.includes('Tier 2') && verificationState !== 'Tier 2 Rejected') currentStepIndex = 2;

  if (loading) return <div className="text-gray-500 p-8">Loading verification status...</div>;

  return (
    <div className="dark:bg-[#101922] bg-white rounded-xl border dark:border-gray-800 border-gray-200 p-8">
      <div className="flex items-center gap-4 mb-8">
        <div className="p-3 bg-[#d8b65c]/10 rounded-lg text-[#d8b65c]">
          <Award size={32} />
        </div>
        <div>
          <h2 className="text-2xl font-bold dark:text-white text-gray-900">Trust & Verification</h2>
          <p className="text-sm dark:text-gray-400 text-gray-600">Upgrade your organizational tier to unlock global trade features and build credibility.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        {/* Ladder */}
        <div className="lg:col-span-4">
          <h3 className="text-lg font-bold dark:text-white text-gray-900 mb-6">Verification Progress</h3>
          <div className="space-y-6">
            {steps.map((step, index) => {
              const isPast = index < currentStepIndex;
              const isCurrent = index === currentStepIndex;
              const isPending = (index === 1 && verificationState === 'Tier 1 Pending') || (index === 2 && verificationState === 'Tier 2 Pending');
              
              let statusColor = 'dark:border-gray-700 border-gray-300 dark:bg-gray-800 bg-gray-100 text-gray-500';
              if (isPast) statusColor = 'border-green-500 bg-green-500/20 text-green-500';
              if (isCurrent && !isPending && index > 0) statusColor = 'border-green-500 bg-green-500/20 text-green-500';
              if (isPending) statusColor = 'border-[#d8b65c] bg-[#d8b65c]/20 text-[#d8b65c] animate-pulse';

              return (
                <div key={index} className="flex gap-4">
                  <div className="flex flex-col items-center">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center border-2 flex-shrink-0 ${statusColor}`}>
                      {isPending ? <Clock size={18} /> : (isPast || (isCurrent && index > 0) ? <CheckCircle2 size={18} /> : step.icon)}
                    </div>
                    {index < steps.length - 1 && (
                      <div className={`w-0.5 h-full my-2 ${isPast ? 'bg-green-500/50' : 'dark:bg-gray-800 bg-gray-100'}`}></div>
                    )}
                  </div>
                  <div className="pb-6 pt-1">
                    <h4 className={`font-bold ${isPast || isCurrent ? 'dark:text-white text-gray-900' : 'text-gray-500'} flex items-center gap-2`}>
                      {step.level}
                      {isPending && <span className="text-[10px] bg-[#d8b65c]/20 text-[#d8b65c] px-2 py-0.5 rounded uppercase font-bold tracking-widest">Reviewing</span>}
                    </h4>
                    <p className="text-sm text-gray-500 mt-1">{step.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Action Panel */}
        <div className="lg:col-span-8 dark:bg-[#0c131b] bg-white rounded-xl border dark:border-gray-800 border-gray-200 p-6 flex flex-col">
          
          {verificationState.includes('Rejected') && (
            <div className="bg-red-500/10 border border-red-500/20 p-4 rounded-xl mb-6 w-full text-left flex gap-3">
              <XCircle className="text-red-500 flex-shrink-0" size={24} />
              <div>
                <h4 className="text-red-500 font-bold mb-1">Verification Rejected ({verificationState})</h4>
                <p className="text-sm dark:text-gray-300 text-gray-700">{rejectionReason}</p>
                <p className="text-xs text-gray-500 mt-2">Please re-upload your documents based on the feedback above.</p>
              </div>
            </div>
          )}

          {/* Tier 1 Form */}
          {(verificationState === 'Unverified' || verificationState === 'Tier 1 Rejected') && (
            <div className="w-full text-left">
              <h3 className="text-xl font-bold dark:text-white text-gray-900 mb-2">Step 1: Basic Corporate KYC (Tier 1)</h3>
              <p className="text-sm dark:text-gray-400 text-gray-600 mb-6">Upload your corporate registration documents to establish your business identity.</p>
              
              <div className="w-full bg-blue-500/5 border border-blue-500/20 rounded-xl p-4 mb-6">
                <div className="space-y-4">
                  {/* Upload 1 */}
                  <div className="flex items-center gap-4 dark:bg-black bg-white/40 p-3 rounded-lg border dark:border-gray-800 border-gray-200">
                    <div className="flex-1">
                      <div className="text-sm dark:text-white text-gray-900 font-bold">Certificate of Incorporation</div>
                      <div className="text-xs text-gray-500">Official registry document (e.g., NIB / ACRA).</div>
                    </div>
                    <input type="file" ref={incInputRef} onChange={e => setIncFile(e.target.files?.[0] || null)} className="hidden" accept=".pdf,.jpg,.png" />
                    {incFile ? (
                      <div className="flex items-center gap-2 text-green-500 bg-green-500/10 px-3 py-1.5 rounded-lg border border-green-500/20 cursor-pointer" onClick={() => incInputRef.current?.click()}>
                        <Check size={14}/> <span className="text-xs font-bold truncate max-w-[100px]">{incFile.name}</span>
                      </div>
                    ) : (
                      <button onClick={() => incInputRef.current?.click()} className="flex items-center gap-2 dark:text-gray-400 text-gray-600 dark:hover:text-white hover:text-gray-900 dark:bg-gray-800 bg-gray-100 dark:hover:bg-gray-700 hover:bg-gray-200 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors">
                        <Upload size={14}/> Upload
                      </button>
                    )}
                  </div>
                  {/* Upload 2 */}
                  <div className="flex items-center gap-4 dark:bg-black bg-white/40 p-3 rounded-lg border dark:border-gray-800 border-gray-200">
                    <div className="flex-1">
                      <div className="text-sm dark:text-white text-gray-900 font-bold">Tax Identification Number</div>
                      <div className="text-xs text-gray-500">Official tax registration document (e.g., NPWP / VAT).</div>
                    </div>
                    <input type="file" ref={taxInputRef} onChange={e => setTaxFile(e.target.files?.[0] || null)} className="hidden" accept=".pdf,.jpg,.png" />
                    {taxFile ? (
                      <div className="flex items-center gap-2 text-green-500 bg-green-500/10 px-3 py-1.5 rounded-lg border border-green-500/20 cursor-pointer" onClick={() => taxInputRef.current?.click()}>
                        <Check size={14}/> <span className="text-xs font-bold truncate max-w-[100px]">{taxFile.name}</span>
                      </div>
                    ) : (
                      <button onClick={() => taxInputRef.current?.click()} className="flex items-center gap-2 dark:text-gray-400 text-gray-600 dark:hover:text-white hover:text-gray-900 dark:bg-gray-800 bg-gray-100 dark:hover:bg-gray-700 hover:bg-gray-200 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors">
                        <Upload size={14}/> Upload
                      </button>
                    )}
                  </div>
                  {/* Upload 3 */}
                  <div className="flex items-center gap-4 dark:bg-black bg-white/40 p-3 rounded-lg border dark:border-gray-800 border-gray-200">
                    <div className="flex-1">
                      <div className="text-sm dark:text-white text-gray-900 font-bold">Director / UBO Government ID</div>
                      <div className="text-xs text-gray-500">Passport or National ID of the primary signatory.</div>
                    </div>
                    <input type="file" ref={idInputRef} onChange={e => setIdFile(e.target.files?.[0] || null)} className="hidden" accept=".pdf,.jpg,.png" />
                    {idFile ? (
                      <div className="flex items-center gap-2 text-green-500 bg-green-500/10 px-3 py-1.5 rounded-lg border border-green-500/20 cursor-pointer" onClick={() => idInputRef.current?.click()}>
                        <Check size={14}/> <span className="text-xs font-bold truncate max-w-[100px]">{idFile.name}</span>
                      </div>
                    ) : (
                      <button onClick={() => idInputRef.current?.click()} className="flex items-center gap-2 dark:text-gray-400 text-gray-600 dark:hover:text-white hover:text-gray-900 dark:bg-gray-800 bg-gray-100 dark:hover:bg-gray-700 hover:bg-gray-200 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors">
                        <Upload size={14}/> Upload
                      </button>
                    )}
                  </div>
                </div>
              </div>
              
              <button onClick={submitTier1} disabled={!incFile || !taxFile || !idFile || uploading} className="bg-[#d8b65c] disabled:opacity-50 text-[#070b10] px-6 py-3 rounded-lg font-bold hover:bg-[#e0c274] transition-colors w-full flex items-center justify-center gap-2 shadow-lg shadow-[#d8b65c]/20">
                {uploading ? <Clock size={16} className="animate-spin" /> : <ShieldCheck size={16} />}
                {uploading ? 'Uploading...' : 'Submit Tier 1 Verification'}
              </button>
            </div>
          )}

          {/* Tier 2 Form */}
          {(verificationState === 'Tier 1 Verified' || verificationState === 'Tier 2 Rejected') && (
            <div className="w-full text-left">
              <div className="bg-green-500/10 border border-green-500/20 text-green-500 p-4 rounded-xl mb-8 flex items-center gap-3">
                <ShieldCheck size={24} className="flex-shrink-0" />
                <div>
                  <h4 className="font-bold text-sm">Tier 1 Verified</h4>
                  <p className="text-xs text-green-500/70">Your basic corporate identity is verified. Upgrade to Tier 2 to get the "Trusted" badge and unlock unlimited RFQs.</p>
                </div>
              </div>

              <h3 className="text-xl font-bold dark:text-white text-gray-900 mb-2 flex items-center gap-2">
                <Award size={20} className="text-[#d8b65c]"/> Upgrade to Trusted Status (Tier 2)
              </h3>
              <p className="text-sm dark:text-gray-400 text-gray-600 mb-6">Enhance your credibility by providing operational proofs.</p>
              
              <div className="w-full bg-[#d8b65c]/5 border border-[#d8b65c]/20 rounded-xl p-4 mb-6">
                <div className="space-y-4">
                  {/* Upload Address */}
                  <div className="flex items-center gap-4 dark:bg-black bg-white/40 p-3 rounded-lg border dark:border-gray-800 border-gray-200">
                    <div className="flex-1">
                      <div className="text-sm dark:text-white text-gray-900 font-bold">Proof of Business Address</div>
                      <div className="text-xs text-gray-500">Recent Bank Statement or Utility Bill (within 3 months).</div>
                    </div>
                    <input type="file" ref={addressInputRef} onChange={e => setAddressFile(e.target.files?.[0] || null)} className="hidden" accept=".pdf,.jpg,.png" />
                    {addressFile ? (
                      <div className="flex items-center gap-2 text-green-500 bg-green-500/10 px-3 py-1.5 rounded-lg border border-green-500/20 cursor-pointer" onClick={() => addressInputRef.current?.click()}>
                        <Check size={14}/> <span className="text-xs font-bold truncate max-w-[100px]">{addressFile.name}</span>
                      </div>
                    ) : (
                      <button onClick={() => addressInputRef.current?.click()} className="flex items-center gap-2 dark:text-gray-400 text-gray-600 dark:hover:text-white hover:text-gray-900 dark:bg-gray-800 bg-gray-100 dark:hover:bg-gray-700 hover:bg-gray-200 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors">
                        <Upload size={14}/> Upload
                      </button>
                    )}
                  </div>
                  {/* Upload License */}
                  <div className="flex items-center gap-4 dark:bg-black bg-white/40 p-3 rounded-lg border dark:border-gray-800 border-gray-200">
                    <div className="flex-1">
                      <div className="text-sm dark:text-white text-gray-900 font-bold">Trade / Export-Import License</div>
                      <div className="text-xs text-gray-500">Official customs registration or trade permit.</div>
                    </div>
                    <input type="file" ref={licenseInputRef} onChange={e => setLicenseFile(e.target.files?.[0] || null)} className="hidden" accept=".pdf,.jpg,.png" />
                    {licenseFile ? (
                      <div className="flex items-center gap-2 text-green-500 bg-green-500/10 px-3 py-1.5 rounded-lg border border-green-500/20 cursor-pointer" onClick={() => licenseInputRef.current?.click()}>
                        <Check size={14}/> <span className="text-xs font-bold truncate max-w-[100px]">{licenseFile.name}</span>
                      </div>
                    ) : (
                      <button onClick={() => licenseInputRef.current?.click()} className="flex items-center gap-2 dark:text-gray-400 text-gray-600 dark:hover:text-white hover:text-gray-900 dark:bg-gray-800 bg-gray-100 dark:hover:bg-gray-700 hover:bg-gray-200 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors">
                        <Upload size={14}/> Upload
                      </button>
                    )}
                  </div>
                </div>
              </div>
              
              <button onClick={submitTier2} disabled={!addressFile || !licenseFile || uploading} className="bg-white disabled:opacity-50 text-black px-6 py-3 rounded-lg font-bold hover:bg-gray-200 transition-colors w-full flex items-center justify-center gap-2">
                {uploading ? <Clock size={16} className="animate-spin" /> : <Upload size={16} />}
                {uploading ? 'Uploading...' : 'Submit Tier 2 Documents'}
              </button>
            </div>
          )}

          {/* Pending States */}
          {(verificationState === 'Tier 1 Pending' || verificationState === 'Tier 2 Pending') && (
            <div className="h-full flex flex-col items-center justify-center py-12">
              <Clock size={64} className="text-[#d8b65c] mb-6 animate-pulse" />
              <h3 className="text-xl font-bold dark:text-white text-gray-900 mb-2">Review in Progress</h3>
              <p className="text-sm dark:text-gray-400 text-gray-600 max-w-sm mx-auto">
                Your {verificationState.includes('Tier 1') ? 'Tier 1' : 'Tier 2'} documents are currently under review by our Compliance AI and Operator team. Please stand by.
              </p>
            </div>
          )}

          {/* Fully Verified State */}
          {verificationState === 'Tier 2 Verified' && (
            <div className="h-full flex flex-col items-center justify-center py-12">
              <div className="relative mb-6">
                <Award size={80} className="text-[#d8b65c]" />
                <div className="absolute -bottom-2 -right-2 bg-green-500 rounded-full p-1 border-4 border-[#0c131b]">
                  <Check size={20} className="dark:text-white text-gray-900" />
                </div>
              </div>
              <h3 className="text-2xl font-bold dark:text-white text-gray-900 mb-2">Tier 2 Verified Entity</h3>
              <p className="text-sm dark:text-gray-400 text-gray-600 max-w-sm mx-auto mb-6">
                Congratulations. Your organization has achieved the highest level of trust on the Tradevance network.
              </p>
              <div className="inline-flex items-center gap-2 bg-[#d8b65c]/10 text-[#d8b65c] px-4 py-2 rounded-full font-bold text-sm border border-[#d8b65c]/20">
                <ShieldCheck size={16} /> Trusted Gold Status Active
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
