import React, { useState, useEffect } from 'react';
import { useAuth } from '../AuthContext';
import { db } from '../firebase';
import { collection, query, where, getDocs, addDoc, serverTimestamp, doc, getDoc, updateDoc, increment } from 'firebase/firestore';
import { Plus, Search, FileText, ArrowRight, ShieldCheck, User, X, Check, Clock, TrendingUp, ShieldAlert, Award } from 'lucide-react';
import { isVerifiedTier } from '../data/tradevanceData';

export default function RFQManager() {
  const { currentUser, userData } = useAuth();
  const [rfqs, setRfqs] = useState<any[]>([]);
  const [quotes, setQuotes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({ commodity: '', quantity: '', destination: '', incoterm: 'CIF', targetPrice: '' });
  
  const [verificationStatus, setVerificationStatus] = useState('Unverified');
  
  // Phase 2 Modals State
  const [selectedRfq, setSelectedRfq] = useState<any>(null);
  const [showSubmitQuote, setShowSubmitQuote] = useState(false);
  const [showViewQuotes, setShowViewQuotes] = useState(false);
  const [showPaywall, setShowPaywall] = useState(false);
  
  // Quote Form State
  const [quoteForm, setQuoteForm] = useState({ pricePerUnit: '', leadTime: '', remarks: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Supplier Quota
  const userQuota = userData?.rfqQuota ?? 2; // Default 2 if undefined

  useEffect(() => {
    async function loadData() {
      if (!currentUser || !userData) return;
      
      // Load Verification
      if (userData.organizationId) {
        const orgRef = doc(db, 'organizations', userData.organizationId);
        const orgSnap = await getDoc(orgRef);
        if (orgSnap.exists()) {
          setVerificationStatus(orgSnap.data().verificationStatus || 'Unverified');
        }
      }

      // Load RFQs
      const rfqsRef = collection(db, 'rfqs');
      let q;
      if (userData.role === 'Buyer') {
        q = query(rfqsRef, where('buyerId', '==', currentUser.uid));
      } else if (userData.role === 'Seller') {
        // Sellers can see published RFQs
        q = query(rfqsRef, where('status', '==', 'Published'));
      } else {
        q = query(rfqsRef); // Operator sees all
      }

      const querySnapshot = await getDocs(q);
      const data = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setRfqs(data.sort((a:any, b:any) => b.createdAt?.toMillis() - a.createdAt?.toMillis()));
      setLoading(false);
    }
    loadData();
  }, [currentUser, userData]);

  // Load Quotes for a specific RFQ (Buyer)
  const loadQuotes = async (rfqId: string) => {
    const quotesRef = collection(db, 'quotes');
    const q = query(quotesRef, where('rfqId', '==', rfqId));
    const snapshot = await getDocs(q);
    setQuotes(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
  };

  const handleCreateRFQ = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isVerifiedTier(verificationStatus)) {
      alert("You must be at least Tier 1 (Registry Verified) to create an RFQ.");
      return;
    }
    try {
      await addDoc(collection(db, 'rfqs'), {
        ...form,
        buyerId: currentUser?.uid,
        buyerCompany: userData?.company,
        status: 'Published',
        createdAt: serverTimestamp()
      });
      setShowCreate(false);
      setForm({ commodity: '', quantity: '', destination: '', incoterm: 'CIF', targetPrice: '' });
      // Reload page to reflect changes quickly
      window.location.reload(); 
    } catch (error) {
      console.error("Error creating RFQ", error);
    }
  };

  const openQuoteModal = (rfq: any) => {
    if (verificationStatus !== 'Verified' && verificationStatus !== 'Enterprise Verified') {
        alert("You must be at least Tier 1 Verified to submit quotes.");
        return;
    }
    setSelectedRfq(rfq);
    setShowSubmitQuote(true);
  };

  const handleSubmitQuote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (userQuota <= 0) {
        setShowSubmitQuote(false);
        setShowPaywall(true);
        return;
    }

    setIsSubmitting(true);
    try {
        await addDoc(collection(db, 'quotes'), {
            ...quoteForm,
            rfqId: selectedRfq.id,
            sellerId: currentUser?.uid,
            sellerCompany: userData?.company,
            sellerTier: verificationStatus === 'Enterprise Verified' ? 'Tier 2' : 'Tier 1',
            status: 'Pending',
            createdAt: serverTimestamp()
        });

        // Decrement user quota
        if (currentUser) {
            const userRef = doc(db, 'users', currentUser.uid);
            const newQuota = userData.rfqQuota !== undefined ? userData.rfqQuota - 1 : 1;
            await updateDoc(userRef, {
                rfqQuota: newQuota
            });
        }

        setShowSubmitQuote(false);
        setQuoteForm({ pricePerUnit: '', leadTime: '', remarks: '' });
        alert("Your quote has been securely submitted to the buyer.");
        window.location.reload(); // Refresh to update quota in auth context
    } catch (error) {
        console.error("Error submitting quote", error);
        alert("Failed to submit quote.");
    } finally {
        setIsSubmitting(false);
    }
  };

  const openViewQuotes = async (rfq: any) => {
    setSelectedRfq(rfq);
    setShowViewQuotes(true);
    await loadQuotes(rfq.id);
  };

  const handleAcceptQuote = async (quoteId: string) => {
    if (!window.confirm("Accept this quote and proceed to Trade Room?")) return;
    
    try {
        // Update Quote Status
        const quoteRef = doc(db, 'quotes', quoteId);
        await updateDoc(quoteRef, { status: 'Accepted' });

        // Update RFQ Status
        const rfqRef = doc(db, 'rfqs', selectedRfq.id);
        await updateDoc(rfqRef, { status: 'Awarded' });

        alert("Quote accepted! A Trade Room will be generated in Phase 3.");
        setShowViewQuotes(false);
        window.location.reload();
    } catch (error) {
        console.error("Error accepting quote", error);
    }
  };

  if (loading) return <div className="text-gray-500">Loading opportunities...</div>;

  return (
    <div className="dark:bg-[#070b10] bg-gray-50 flex-1 p-6 relative">
      <div className="flex justify-between items-center mb-6">
        <div>
            <h1 className="text-2xl font-bold dark:text-white text-gray-900">RFQ & Tenders</h1>
            {userData?.role === 'Seller' && (
                <div className="text-xs mt-1 dark:text-gray-400 text-gray-600 font-medium">
                    Your Quote Quota: <span className={userQuota > 0 ? "text-green-500" : "text-red-500"}>{userQuota} Remaining</span>
                </div>
            )}
        </div>
        {userData?.role === 'Buyer' && (
          <button 
            onClick={() => {
              if (verificationStatus !== 'Verified' && verificationStatus !== 'Enterprise Verified') {
                alert("You must complete KYC Verification to create an RFQ.");
                return;
              }
              setShowCreate(true)
            }}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg font-bold transition-all ${verificationStatus !== 'Verified' && verificationStatus !== 'Enterprise Verified' ? 'bg-gray-300 dark:bg-gray-700 text-gray-500 cursor-not-allowed opacity-70' : 'bg-[#d8b65c] text-white hover:bg-[#c9a34a] shadow-lg shadow-[#d8b65c]/20'}`}>
            <Plus size={18} /> Create RFQ
          </button>
        )}
      </div>

      {showCreate ? (
        <div className="dark:bg-[#101922] bg-white border dark:border-gray-800 border-gray-200 p-6 rounded-xl max-w-2xl shadow-xl">
          <h2 className="text-xl font-bold dark:text-white text-gray-900 mb-4">Create New Demand</h2>
          <form onSubmit={handleCreateRFQ} className="space-y-4">
            <div>
              <label className="block text-sm font-medium dark:text-gray-400 text-gray-600 mb-1">Commodity / Product</label>
              <input required value={form.commodity} onChange={e => setForm({...form, commodity: e.target.value})} type="text" className="w-full dark:bg-[#0c131b] bg-gray-50 border dark:border-gray-700 border-gray-300 rounded-lg p-2.5 dark:text-white text-gray-900 focus:ring-1 focus:ring-[#d8b65c] outline-none" placeholder="e.g. Robusta Coffee Grade 1" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium dark:text-gray-400 text-gray-600 mb-1">Quantity</label>
                <input required value={form.quantity} onChange={e => setForm({...form, quantity: e.target.value})} type="text" className="w-full dark:bg-[#0c131b] bg-gray-50 border dark:border-gray-700 border-gray-300 rounded-lg p-2.5 dark:text-white text-gray-900 focus:ring-1 focus:ring-[#d8b65c] outline-none" placeholder="e.g. 500 MT" />
              </div>
              <div>
                <label className="block text-sm font-medium dark:text-gray-400 text-gray-600 mb-1">Incoterm</label>
                <select value={form.incoterm} onChange={e => setForm({...form, incoterm: e.target.value})} className="w-full dark:bg-[#0c131b] bg-gray-50 border dark:border-gray-700 border-gray-300 rounded-lg p-2.5 dark:text-white text-gray-900 focus:ring-1 focus:ring-[#d8b65c] outline-none">
                  <option>FOB</option>
                  <option>CIF</option>
                  <option>EXW</option>
                  <option>DDP</option>
                </select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
                <div>
                <label className="block text-sm font-medium dark:text-gray-400 text-gray-600 mb-1">Destination Port</label>
                <input required value={form.destination} onChange={e => setForm({...form, destination: e.target.value})} type="text" className="w-full dark:bg-[#0c131b] bg-gray-50 border dark:border-gray-700 border-gray-300 rounded-lg p-2.5 dark:text-white text-gray-900 focus:ring-1 focus:ring-[#d8b65c] outline-none" placeholder="e.g. Port of Rotterdam" />
                </div>
                <div>
                <label className="block text-sm font-medium dark:text-gray-400 text-gray-600 mb-1">Target Price (Optional)</label>
                <input value={form.targetPrice} onChange={e => setForm({...form, targetPrice: e.target.value})} type="text" className="w-full dark:bg-[#0c131b] bg-gray-50 border dark:border-gray-700 border-gray-300 rounded-lg p-2.5 dark:text-white text-gray-900 focus:ring-1 focus:ring-[#d8b65c] outline-none" placeholder="e.g. $2,100 / MT" />
                </div>
            </div>
            <div className="flex justify-end gap-3 mt-6 pt-4 border-t dark:border-gray-800 border-gray-200">
              <button type="button" onClick={() => setShowCreate(false)} className="px-4 py-2 dark:text-gray-400 text-gray-600 dark:hover:text-white hover:text-gray-900 font-medium">Cancel</button>
              <button type="submit" className="bg-[#d8b65c] text-white px-6 py-2 rounded-lg font-bold hover:bg-[#c9a34a] transition-colors shadow-lg shadow-[#d8b65c]/20">Publish Demand</button>
            </div>
          </form>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {rfqs.length === 0 ? (
            <div className="dark:bg-[#101922] bg-white rounded-xl border dark:border-gray-800 border-gray-200 p-12 text-center dark:text-gray-400 text-gray-600">
              <FileText size={48} className="mx-auto mb-4 opacity-50" />
              <h2 className="text-lg font-bold dark:text-white text-gray-900 mb-2">No Active RFQs</h2>
              <p className="text-sm">
                {userData?.role === 'Buyer' ? "You haven't created any demand yet. Click 'Create RFQ' to start sourcing." : "No eligible demands matched your profile at the moment."}
              </p>
            </div>
          ) : (
            rfqs.map(rfq => (
              <div key={rfq.id} className="dark:bg-[#101922] bg-white border dark:border-gray-800 border-gray-200 rounded-xl p-5 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 dark:hover:border-gray-700 hover:border-gray-300 transition-colors shadow-sm">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    {rfq.status === 'Published' ? (
                        <span className="bg-blue-500/10 text-blue-500 text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider flex items-center gap-1"><TrendingUp size={10}/> OPEN</span>
                    ) : (
                        <span className="bg-green-500/10 text-green-500 text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider flex items-center gap-1"><Check size={10}/> AWARDED</span>
                    )}
                    <span className="text-gray-500 text-xs font-mono">ID: {rfq.id.slice(0,8).toUpperCase()}</span>
                  </div>
                  <h3 className="text-xl font-bold dark:text-white text-gray-900 mb-1">{rfq.commodity}</h3>
                  <div className="flex flex-wrap items-center gap-4 mt-2 text-sm dark:text-gray-400 text-gray-600">
                    <span className="flex items-center gap-1.5"><Search size={14} className="text-[#d8b65c]"/> {rfq.quantity}</span>
                    <span className="flex items-center gap-1.5"><ArrowRight size={14} className="text-gray-500"/> {rfq.incoterm} {rfq.destination}</span>
                    {rfq.targetPrice && (
                        <span className="flex items-center gap-1.5 ml-2 border-l dark:border-gray-700 border-gray-300 pl-4">Target: <strong className="dark:text-white text-gray-900">{rfq.targetPrice}</strong></span>
                    )}
                  </div>
                </div>
                
                <div className="flex flex-col items-end gap-3 w-full md:w-auto md:min-w-[200px]">
                  <div className="flex items-center gap-2 text-sm bg-gray-100 dark:bg-[#0c131b] px-3 py-1.5 rounded-lg border dark:border-gray-800 border-gray-200">
                    <span className="text-gray-500">Buyer:</span>
                    <span className="dark:text-white text-gray-900 font-bold flex items-center gap-1">
                      {userData?.role === 'Buyer' ? 'You' : rfq.buyerCompany} 
                      {userData?.role !== 'Buyer' && <ShieldCheck size={14} className="text-green-500" title="Verified Buyer"/>}
                    </span>
                  </div>
                  
                  {userData?.role === 'Seller' && rfq.status === 'Published' && (
                    <button 
                      onClick={() => openQuoteModal(rfq)}
                      className={`w-full md:w-auto font-bold px-5 py-2.5 rounded-lg text-sm transition-colors ${verificationStatus !== 'Verified' && verificationStatus !== 'Enterprise Verified' ? 'bg-gray-300 dark:bg-gray-700 text-gray-500 cursor-not-allowed opacity-70' : 'bg-[#d8b65c] text-white hover:bg-[#c9a34a] shadow-lg shadow-[#d8b65c]/20'}`}>
                      Submit Quote
                    </button>
                  )}
                  {userData?.role === 'Buyer' && (
                    <button 
                      onClick={() => openViewQuotes(rfq)}
                      className="w-full md:w-auto dark:bg-gray-800 bg-white dark:text-white text-gray-900 border dark:border-gray-700 border-gray-300 px-5 py-2.5 rounded-lg text-sm font-bold dark:hover:bg-gray-700 hover:bg-gray-50 transition-colors shadow-sm">
                      View Quotes
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* MODAL: Submit Quote (Supplier) */}
      {showSubmitQuote && selectedRfq && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <div className="dark:bg-[#101922] bg-white rounded-2xl border dark:border-gray-800 border-gray-200 shadow-2xl w-full max-w-lg overflow-hidden">
                <div className="p-4 border-b dark:border-gray-800 border-gray-200 flex justify-between items-center dark:bg-[#0c131b] bg-gray-50">
                    <h2 className="font-bold text-lg flex items-center gap-2 dark:text-white text-gray-900"><FileText size={18} className="text-[#d8b65c]"/> Submit Quote</h2>
                    <button onClick={() => setShowSubmitQuote(false)} className="text-gray-500 hover:text-gray-400"><X size={20}/></button>
                </div>
                <div className="p-6">
                    <div className="mb-6 p-4 dark:bg-[#070b10] bg-gray-100 rounded-lg border dark:border-gray-800 border-gray-200">
                        <div className="text-xs text-gray-500 uppercase tracking-widest font-bold mb-1">Request Details</div>
                        <div className="font-bold dark:text-white text-gray-900">{selectedRfq.commodity} ({selectedRfq.quantity})</div>
                        <div className="text-sm dark:text-gray-400 text-gray-600 mt-1">{selectedRfq.incoterm} {selectedRfq.destination}</div>
                    </div>
                    
                    <form onSubmit={handleSubmitQuote} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium dark:text-gray-400 text-gray-600 mb-1">Price per Unit (USD)</label>
                            <input required value={quoteForm.pricePerUnit} onChange={e => setQuoteForm({...quoteForm, pricePerUnit: e.target.value})} type="number" className="w-full dark:bg-[#0c131b] bg-gray-50 border dark:border-gray-700 border-gray-300 rounded-lg p-2.5 dark:text-white text-gray-900 focus:ring-1 focus:ring-[#d8b65c] outline-none" placeholder="e.g. 2100" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium dark:text-gray-400 text-gray-600 mb-1">Estimated Lead Time</label>
                            <input required value={quoteForm.leadTime} onChange={e => setQuoteForm({...quoteForm, leadTime: e.target.value})} type="text" className="w-full dark:bg-[#0c131b] bg-gray-50 border dark:border-gray-700 border-gray-300 rounded-lg p-2.5 dark:text-white text-gray-900 focus:ring-1 focus:ring-[#d8b65c] outline-none" placeholder="e.g. 14 Days after L/C" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium dark:text-gray-400 text-gray-600 mb-1">Remarks / Terms</label>
                            <textarea value={quoteForm.remarks} onChange={e => setQuoteForm({...quoteForm, remarks: e.target.value})} className="w-full dark:bg-[#0c131b] bg-gray-50 border dark:border-gray-700 border-gray-300 rounded-lg p-2.5 dark:text-white text-gray-900 h-24 focus:ring-1 focus:ring-[#d8b65c] outline-none" placeholder="Any special conditions or specifications..."></textarea>
                        </div>
                        <div className="pt-4 border-t dark:border-gray-800 border-gray-200 flex justify-between items-center">
                            <div className="text-xs dark:text-gray-400 text-gray-600">
                                Quota Cost: <strong className="text-white">1</strong> | Remaining: <strong className="text-[#d8b65c]">{userQuota}</strong>
                            </div>
                            <button disabled={isSubmitting} type="submit" className="bg-[#d8b65c] text-white px-6 py-2 rounded-lg font-bold hover:bg-[#c9a34a] transition-colors shadow-lg shadow-[#d8b65c]/20 disabled:opacity-50">
                                {isSubmitting ? 'Sending...' : 'Securely Send Quote'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
      )}

      {/* MODAL: View Quotes (Buyer) */}
      {showViewQuotes && selectedRfq && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <div className="dark:bg-[#101922] bg-white rounded-2xl border dark:border-gray-800 border-gray-200 shadow-2xl w-full max-w-4xl overflow-hidden flex flex-col max-h-[90vh]">
                <div className="p-4 border-b dark:border-gray-800 border-gray-200 flex justify-between items-center dark:bg-[#0c131b] bg-gray-50 shrink-0">
                    <div>
                        <h2 className="font-bold text-lg dark:text-white text-gray-900">Bids Received</h2>
                        <div className="text-xs dark:text-gray-400 text-gray-600">{selectedRfq.commodity} ({selectedRfq.quantity})</div>
                    </div>
                    <button onClick={() => setShowViewQuotes(false)} className="text-gray-500 hover:text-gray-400"><X size={20}/></button>
                </div>
                
                <div className="p-6 overflow-y-auto custom-scrollbar flex-1">
                    {quotes.length === 0 ? (
                        <div className="text-center py-12 dark:text-gray-400 text-gray-600">
                            <Clock size={40} className="mx-auto mb-3 opacity-30"/>
                            <p>No quotes have been submitted for this RFQ yet.</p>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {quotes.map(quote => (
                                <div key={quote.id} className="dark:bg-[#0c131b] bg-gray-50 border dark:border-gray-800 border-gray-200 rounded-xl p-5 flex flex-col md:flex-row justify-between items-center gap-6">
                                    <div className="flex-1 w-full">
                                        <div className="flex items-center gap-3 mb-2">
                                            <span className="font-bold dark:text-white text-gray-900 text-lg">{quote.sellerCompany}</span>
                                            {quote.sellerTier === 'Tier 2' ? (
                                                <span className="bg-purple-500/10 text-purple-400 text-[10px] font-bold px-2 py-0.5 rounded-full border border-purple-500/20 flex items-center gap-1"><Award size={12}/> TIER 2 VERIFIED</span>
                                            ) : (
                                                <span className="bg-blue-500/10 text-blue-400 text-[10px] font-bold px-2 py-0.5 rounded-full border border-blue-500/20 flex items-center gap-1"><ShieldCheck size={12}/> TIER 1 VERIFIED</span>
                                            )}
                                        </div>
                                        <div className="grid grid-cols-2 gap-4 mt-4">
                                            <div>
                                                <div className="text-xs dark:text-gray-500 text-gray-500 mb-1 uppercase tracking-wider font-bold">Unit Price</div>
                                                <div className="font-bold text-[#d8b65c] text-xl">${Number(quote.pricePerUnit).toLocaleString()}</div>
                                            </div>
                                            <div>
                                                <div className="text-xs dark:text-gray-500 text-gray-500 mb-1 uppercase tracking-wider font-bold">Lead Time</div>
                                                <div className="font-medium dark:text-gray-300 text-gray-700">{quote.leadTime}</div>
                                            </div>
                                        </div>
                                        {quote.remarks && (
                                            <div className="mt-4 p-3 dark:bg-[#101922] bg-white rounded border dark:border-gray-800 border-gray-200 text-sm dark:text-gray-400 text-gray-600">
                                                <strong>Remarks:</strong> {quote.remarks}
                                            </div>
                                        )}
                                    </div>
                                    <div className="shrink-0 w-full md:w-auto flex flex-col items-end gap-2 border-t md:border-t-0 md:border-l dark:border-gray-800 border-gray-200 pt-4 md:pt-0 md:pl-6">
                                        {quote.status === 'Accepted' ? (
                                            <div className="text-green-500 font-bold flex items-center gap-2"><Check size={18}/> ACCEPTED</div>
                                        ) : selectedRfq.status === 'Awarded' ? (
                                            <div className="text-gray-500 font-bold text-sm">REJECTED</div>
                                        ) : (
                                            <button 
                                                onClick={() => handleAcceptQuote(quote.id)}
                                                className="w-full bg-[#d8b65c] text-white font-bold px-6 py-3 rounded-lg hover:bg-[#c9a34a] transition-colors shadow-lg shadow-[#d8b65c]/20">
                                                Accept Quote
                                            </button>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
      )}

      {/* PAYWALL MODAL */}
      {showPaywall && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
            <div className="dark:bg-[#101922] bg-white rounded-2xl border border-[#d8b65c]/50 shadow-2xl w-full max-w-md overflow-hidden text-center p-8 relative">
                <button onClick={() => setShowPaywall(false)} className="absolute top-4 right-4 text-gray-500 hover:text-gray-400"><X size={20}/></button>
                <div className="w-20 h-20 mx-auto bg-gradient-to-tr from-[#d8b65c] to-yellow-500 rounded-full flex items-center justify-center mb-6 shadow-lg shadow-[#d8b65c]/30">
                    <ShieldAlert size={40} className="text-white" />
                </div>
                <h2 className="text-2xl font-bold dark:text-white text-gray-900 mb-2">Quote Limit Reached</h2>
                <p className="dark:text-gray-400 text-gray-600 text-sm mb-8">
                    You have used up your <strong>2 free RFQ quotas</strong>. To continue bidding on high-value global trade requests, upgrade to Tradevance PRO.
                </p>
                <div className="bg-[#0c131b] border border-gray-800 rounded-xl p-4 mb-8 text-left">
                    <div className="text-[#d8b65c] font-bold text-sm mb-2 flex items-center gap-2"><Award size={16}/> PRO Supplier Benefits</div>
                    <ul className="text-sm text-gray-400 space-y-2">
                        <li className="flex items-center gap-2"><Check size={14} className="text-green-500"/> Unlimited Quotes / Bidding</li>
                        <li className="flex items-center gap-2"><Check size={14} className="text-green-500"/> PRO Profile Badge</li>
                        <li className="flex items-center gap-2"><Check size={14} className="text-green-500"/> AI Bid Assistant</li>
                    </ul>
                </div>
                <button onClick={() => { alert('Redirecting to Payment Gateway (Stripe/Xendit)... Phase 4/5 integration.'); setShowPaywall(false); }} className="w-full bg-[#d8b65c] text-white font-bold py-3.5 rounded-lg text-lg hover:bg-[#c9a34a] transition-all shadow-xl shadow-[#d8b65c]/20 hover:-translate-y-1">
                    Upgrade to PRO - $99/mo
                </button>
            </div>
        </div>
      )}

    </div>
  );
}
