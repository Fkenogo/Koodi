
import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { 
  Search, ClipboardCheck, User as UserIcon, Building2, 
  CheckCircle2, ShieldCheck, X, 
  Loader2, Check,
  LogOut, Sparkles, ChevronLeft, 
  MapPin, Phone,
  Activity,
  Bell, Home, 
  Droplets, SmartphoneNfc, ChevronRight,
  ShoppingBag, 
  Briefcase, Landmark as GovIcon, Car, Hotel, 
  CreditCard, FileText, Settings2, Heart,
  Stethoscope, GraduationCap, Factory, Ticket,
  Sprout, Church, Scissors, HardHat, Trophy, Edit3, Save,
  Info, Clock, AlertCircle, Share2, Download, ExternalLink,
  ChevronUp, ChevronDown, CheckSquare, XSquare,
  Hash, Calendar, UserCheck, History, Trash2
} from 'lucide-react';
import { Merchant, Transaction, TransactionStatus, User as AppUser, SubCategory, FilterTag } from './types';
import { MOCK_MERCHANTS } from './data/mockData';

// --- DATA DEFINITIONS ---

const CATEGORIES = [
  { id: 'cat-1', name: 'Retail & Consumer Services', icon: ShoppingBag },
  { id: 'cat-2', name: 'Health & Medical Services', icon: Stethoscope },
  { id: 'cat-3', name: 'Education & Training', icon: GraduationCap },
  { id: 'cat-4', name: 'Food & Dining', icon: ShoppingBag },
  { id: 'cat-5', name: 'Professional Services', icon: Briefcase },
  { id: 'cat-6', name: 'Government & Public Services', icon: GovIcon },
  { id: 'cat-7', name: 'Automotive & Transportation', icon: Car },
  { id: 'cat-8', name: 'Manufacturing & Industrial', icon: Factory },
  { id: 'cat-9', name: 'Arts, Entertainment & Recreation', icon: Ticket },
  { id: 'cat-10', name: 'Hospitality & Tourism', icon: Hotel },
  { id: 'cat-11', name: 'Financial Services', icon: CreditCard },
  { id: 'cat-12', name: 'Agriculture & Natural Resources', icon: Sprout },
  { id: 'cat-13', name: 'Religious Places', icon: Church },
  { id: 'cat-14', name: 'Fashion & Lifestyle', icon: Scissors },
  { id: 'cat-15', name: 'Real Estate & Construction', icon: HardHat },
  { id: 'cat-16', name: 'Sports', icon: Trophy },
];

const FEATURED_PROMOS = [
  { id: 2, title: 'Utility Payments', subtitle: 'Pay Water and Electricity bills fast', color: 'bg-[#00966C]', icon: Droplets },
  { id: 1, title: 'Save on Coffee', subtitle: '5% back at Java House Kigali', color: 'bg-indigo-600', icon: Sparkles },
  { id: 3, title: 'Move with Ease', subtitle: 'Verified codes for VW Move drivers', color: 'bg-amber-600', icon: SmartphoneNfc },
];

interface Toast {
  message: string;
  type: 'success' | 'info' | 'error';
  id: number;
}

const App: React.FC = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loginStep, setLoginStep] = useState<'phone' | 'otp' | 'profile_setup' | 'role_selection' | 'merchant_setup'>('phone');
  const [authPhone, setAuthPhone] = useState('');
  const [otpValue, setOtpValue] = useState('');
  const [fullName, setFullName] = useState('');
  
  // Registration State
  const [regBusName, setRegBusName] = useState('');
  const [regBusCode, setRegBusCode] = useState('');
  const [regBusDesc, setRegBusDesc] = useState('');
  
  const [merchants, setMerchants] = useState<Merchant[]>(MOCK_MERCHANTS.map((m) => ({ 
    ...m, 
    status: 'Active',
    isActive: true
  })));
  
  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    const saved = localStorage.getItem('koodi_transactions');
    if (saved) return JSON.parse(saved).map((t: any) => ({ 
      ...t, 
      timestamp: new Date(t.timestamp), 
      verifiedAt: t.verifiedAt ? new Date(t.verifiedAt) : undefined 
    }));
    return [];
  });
  
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [activeTab, setActiveTab] = useState<'home' | 'explore' | 'wishlist' | 'merchant' | 'profile'>('home');
  const [currentUser, setCurrentUser] = useState<AppUser | null>(null);
  const [currentPromoIndex, setCurrentPromoIndex] = useState(0);

  // Search/Filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [filterMainCatId, setFilterMainCatId] = useState<string | 'All'>('All');

  // Modals / Flow States
  const [isPaying, setIsPaying] = useState<Merchant | null>(null);
  const [viewingProfile, setViewingProfile] = useState<Merchant | null>(null);
  const [isEditingBusiness, setIsEditingBusiness] = useState(false);
  const [editDescValue, setEditDescValue] = useState('');
  const [viewingReceipt, setViewingReceipt] = useState<Transaction | null>(null);
  
  const [paymentAmount, setPaymentAmount] = useState('');
  const [paymentStatus, setPaymentStatus] = useState<'idle' | 'awaiting_dial' | 'claimed'>('idle');
  const [activeTransactionId, setActiveTransactionId] = useState<string | null>(null);

  useEffect(() => {
    if (activeTab !== 'home') return;
    const interval = setInterval(() => {
      setCurrentPromoIndex(prev => (prev + 1) % FEATURED_PROMOS.length);
    }, 6000);
    return () => clearInterval(interval);
  }, [activeTab]);

  useEffect(() => {
    localStorage.setItem('koodi_transactions', JSON.stringify(transactions));
  }, [transactions]);

  const showToast = useCallback((message: string, type: Toast['type'] = 'success') => {
    const id = Date.now();
    setToasts(prev => [...prev, { message, type, id }]);
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 4000);
  }, []);

  const completeOnboarding = (role: AppUser['role'], businessId?: string) => {
    const userId = `u-${Date.now()}`;
    let finalBusinessId = businessId;

    if (role === 'Merchant' && !businessId) {
      const newMerchant: Merchant = {
        id: `m-new-${Date.now()}`,
        ownerUserId: userId,
        name: regBusName,
        code: regBusCode,
        categoryId: 'cat-1',
        subCategoryId: 'sub-1-1',
        filterTags: ['tag-verified'],
        phone: authPhone,
        contactPerson: fullName,
        location: 'Kigali, Rwanda',
        isActive: true,
        status: 'Active',
        description: regBusDesc,
        imageUrl: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&q=80&w=400&h=300',
        isPromoted: false
      };
      setMerchants(prev => [newMerchant, ...prev]);
      finalBusinessId = newMerchant.id;
    }

    const user: AppUser = {
      id: userId, phone: authPhone, fullName: fullName,
      role: role, businessId: finalBusinessId, favorites: [], 
      bookmarks: []
    };
    setCurrentUser(user);
    setIsAuthenticated(true);
    setActiveTab('home');
    showToast(`Welcome ${fullName}!`, 'success');
  };

  const handleUpdateDescription = () => {
    if (!currentUser?.businessId) return;
    setMerchants(prev => prev.map(m => m.id === currentUser.businessId ? { ...m, description: editDescValue } : m));
    setIsEditingBusiness(false);
    showToast('Business description updated!', 'success');
  };

  const toggleFavorite = useCallback((merchantId: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (!currentUser) return;
    const isFav = currentUser.favorites.includes(merchantId);
    setCurrentUser(prev => prev ? {
      ...prev,
      favorites: isFav 
        ? prev.favorites.filter(id => id !== merchantId) 
        : [...prev.favorites, merchantId]
    } : null);
    showToast(isFav ? "Removed from Favorites" : "Added to Favorites", "success");
  }, [currentUser, showToast]);

  const filteredMerchants = useMemo(() => {
    let list = merchants.filter(m => m.status === 'Active');
    if (filterMainCatId !== 'All') list = list.filter(m => m.categoryId === filterMainCatId);
    const query = searchQuery.toLowerCase().trim();
    if (!query) return list;
    return list.filter(m => m.code.toLowerCase().includes(query) || m.name.toLowerCase().includes(query));
  }, [searchQuery, merchants, filterMainCatId]);

  const favoriteMerchants = useMemo(() => {
    if (!currentUser) return [];
    return merchants.filter(m => currentUser.favorites.includes(m.id));
  }, [currentUser?.favorites, merchants]);

  const currentMerchantData = useMemo(() => {
    if (currentUser?.role === 'Merchant' && currentUser.businessId) {
      return merchants.find(m => m.id === currentUser.businessId);
    }
    return null;
  }, [currentUser, merchants]);

  const groupedMerchants = useMemo(() => {
    const groups: Record<string, Merchant[]> = {};
    filteredMerchants.forEach(m => {
      if (!groups[m.categoryId]) groups[m.categoryId] = [];
      groups[m.categoryId].push(m);
    });
    return groups;
  }, [filteredMerchants]);

  // --- REFINED PAYMENT LAYER LOGIC ---

  const handlePayNowInitiate = () => {
    if (!isPaying || !paymentAmount) return;
    
    const txId = `TX-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    const newTx: Transaction = {
      id: txId,
      merchantId: isPaying.id,
      merchantName: isPaying.name,
      merchantCode: isPaying.code,
      amount: parseFloat(paymentAmount),
      customerUserId: currentUser?.id,
      customerPhone: currentUser?.phone || '',
      timestamp: new Date(),
      status: TransactionStatus.PENDING,
      reference: `KOODI-${Math.floor(Math.random() * 1000000)}`,
      source: 'App'
    };
    
    setTransactions(prev => [newTx, ...prev]);
    setActiveTransactionId(txId);

    const ussd = `*182*8*1*${isPaying.code}#`.replace('#', '%23');
    window.location.href = `tel:${ussd}`;
    
    setPaymentStatus('awaiting_dial');
  };

  const handleClaimPayment = () => {
    if (!activeTransactionId) return;
    
    // 1. Transition to PENDING_VERIFICATION in history
    setTransactions(prev => prev.map(t => 
      t.id === activeTransactionId ? { ...t, status: TransactionStatus.PENDING_VERIFICATION } : t
    ));
    
    // 2. Display specific toast message
    showToast("Payment Submitted! Awaiting merchant.", "success");

    // 3. Update the local UI state within the modal to show the "claimed" view
    setPaymentStatus('claimed');
  };

  const handleConfirmPayment = (txId: string) => {
    const receiptId = `REC-${Date.now().toString().slice(-6)}-${Math.floor(1000 + Math.random() * 9000)}`;
    const verificationTime = new Date();
    
    setTransactions(prev => prev.map(t => 
      t.id === txId ? { 
        ...t, 
        status: TransactionStatus.VERIFIED,
        verifiedAt: verificationTime,
        receiptId 
      } : t
    ));
    showToast("Payment Verified and Receipt Generated!", "success");
  };

  const handleRejectPayment = (txId: string) => {
    setTransactions(prev => prev.map(t => 
      t.id === txId ? { ...t, status: TransactionStatus.REJECTED } : t
    ));
    showToast("Payment Rejected.", "error");
  };

  // --- RENDER HELPERS ---

  const getStatusColor = (status: TransactionStatus) => {
    switch (status) {
      case TransactionStatus.VERIFIED: return 'text-emerald-600 bg-emerald-50 border-emerald-100';
      case TransactionStatus.CONFIRMED: return 'text-blue-600 bg-blue-50 border-blue-100';
      case TransactionStatus.PENDING_VERIFICATION: return 'text-amber-600 bg-amber-50 border-amber-100';
      case TransactionStatus.REJECTED: return 'text-red-600 bg-red-50 border-red-100';
      default: return 'text-slate-400 bg-slate-50 border-slate-100';
    }
  };

  const getStatusLabel = (status: TransactionStatus) => {
    switch (status) {
      case TransactionStatus.PENDING_VERIFICATION: return 'Waiting for merchant confirmation...';
      case TransactionStatus.VERIFIED: return 'Verified';
      case TransactionStatus.CONFIRMED: return 'Confirmed';
      case TransactionStatus.REJECTED: return 'Rejected';
      default: return status;
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="max-w-md mx-auto min-h-screen bg-white flex flex-col p-10 space-y-12 animate-in fade-in">
        <div className="mt-16 flex flex-col items-center">
          <div className="bg-blue-600 p-6 rounded-[2.5rem] shadow-2xl shadow-blue-200 mb-8">
            <ShieldCheck className="w-12 h-12 text-white" />
          </div>
          <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight text-center">Koodi</h1>
          <p className="text-slate-500 font-medium text-base mt-2 text-center px-4">Find businesses. Pay safely. Get instant confirmation.</p>
        </div>
        
        {loginStep === 'phone' && (
          <form onSubmit={(e) => { e.preventDefault(); setLoginStep('otp'); }} className="space-y-6">
            <input required type="tel" placeholder="+250 78x xxx xxx" className="w-full py-6 px-8 bg-slate-50 rounded-[2rem] border-2 border-transparent focus:border-blue-600 focus:bg-white outline-none font-bold text-slate-800 transition-all text-lg" value={authPhone} onChange={(e) => setAuthPhone(e.target.value)} />
            <button className="w-full bg-blue-600 text-white font-bold py-6 rounded-[2rem] shadow-xl shadow-blue-100 hover:bg-blue-700 active:scale-95 transition-all text-lg">Continue</button>
          </form>
        )}

        {loginStep === 'otp' && (
          <div className="space-y-8">
            <button onClick={() => setLoginStep('phone')} className="flex items-center gap-2 text-slate-500 font-bold text-sm"><ChevronLeft className="w-5 h-5" /> Back</button>
            <input required maxLength={6} type="text" placeholder="000 000" className="w-full text-center text-4xl tracking-[0.5rem] p-8 bg-slate-50 rounded-[2rem] border-2 border-transparent focus:border-blue-600 outline-none font-bold" value={otpValue} onChange={(e) => setOtpValue(e.target.value)} />
            <button onClick={() => setLoginStep('profile_setup')} className="w-full bg-blue-600 text-white font-bold py-6 rounded-[2rem] active:scale-95 transition-all text-lg">Verify</button>
          </div>
        )}

        {loginStep === 'profile_setup' && (
          <form onSubmit={(e) => { e.preventDefault(); setLoginStep('role_selection'); }} className="space-y-8">
            <input required type="text" placeholder="Your Full Name" className="w-full py-6 px-8 bg-slate-50 rounded-[2rem] focus:border-blue-600 outline-none font-bold text-lg" value={fullName} onChange={(e) => setFullName(e.target.value)} />
            <button className="w-full bg-blue-600 text-white font-bold py-6 rounded-[2rem] active:scale-95 transition-all">Save & Continue</button>
          </form>
        )}

        {loginStep === 'role_selection' && (
          <div className="grid gap-5">
             <button onClick={() => completeOnboarding('Customer')} className="p-8 bg-white rounded-[2.5rem] border-2 border-slate-100 hover:border-blue-600 flex items-center gap-6 text-left group transition-all">
                <div className="w-16 h-16 bg-blue-100 rounded-2xl flex items-center justify-center text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-all"><UserIcon className="w-8 h-8" /></div>
                <div><h4 className="font-bold text-slate-900 text-lg">Pay Stores</h4><p className="text-xs text-slate-500 font-medium">Find merchant codes easily.</p></div>
             </button>
             <button onClick={() => setLoginStep('merchant_setup')} className="p-8 bg-white rounded-[2.5rem] border-2 border-slate-100 hover:border-emerald-600 flex items-center gap-6 text-left group transition-all">
                <div className="w-16 h-16 bg-emerald-100 rounded-2xl flex items-center justify-center text-emerald-600 group-hover:bg-emerald-600 group-hover:text-white transition-all"><Building2 className="w-8 h-8" /></div>
                <div><h4 className="font-bold text-slate-900 text-lg">Register Business</h4><p className="text-xs text-slate-500 font-medium">List your shop code.</p></div>
             </button>
          </div>
        )}

        {loginStep === 'merchant_setup' && (
          <div className="space-y-8 animate-in slide-in-from-bottom-4">
            <button onClick={() => setLoginStep('role_selection')} className="flex items-center gap-2 text-slate-500 font-bold text-sm"><ChevronLeft className="w-5 h-5" /> Back</button>
            <div className="space-y-6">
              <input required type="text" placeholder="Business Name" className="w-full py-5 px-8 bg-slate-50 rounded-[2rem] focus:border-blue-600 outline-none font-bold text-base" value={regBusName} onChange={(e) => setRegBusName(e.target.value)} />
              <input required type="text" placeholder="Merchant Code (e.g. MM12345)" className="w-full py-5 px-8 bg-slate-50 rounded-[2rem] focus:border-blue-600 outline-none font-bold text-base" value={regBusCode} onChange={(e) => setRegBusCode(e.target.value)} />
              <textarea placeholder="Business Description (Optional)" className="w-full py-5 px-8 bg-slate-50 rounded-[2rem] focus:border-blue-600 outline-none font-bold text-base min-h-[120px] resize-none" value={regBusDesc} onChange={(e) => setRegBusDesc(e.target.value)} />
            </div>
            <button onClick={() => completeOnboarding('Merchant')} disabled={!regBusName || !regBusCode} className="w-full bg-blue-600 text-white font-bold py-6 rounded-[2rem] active:scale-95 transition-all text-lg disabled:opacity-50">Register & Finish</button>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto min-h-screen bg-[#FDFDFF] flex flex-col relative overflow-hidden text-slate-900">
      {/* Toast Overlay */}
      <div className="fixed top-10 left-0 right-0 z-[500] px-8 space-y-2 pointer-events-none">
        {toasts.map(toast => (
          <div key={toast.id} className={`p-4 rounded-2xl shadow-xl flex items-center gap-3 animate-in slide-in-from-top-4 transition-all ${toast.type === 'success' ? 'bg-emerald-500 text-white' : 'bg-slate-900 text-white'}`}>
             {toast.type === 'success' ? <CheckCircle2 className="w-5 h-5" /> : <Info className="w-5 h-5" />}
             <p className="font-bold text-sm">{toast.message}</p>
          </div>
        ))}
      </div>

      <header className="p-8 pb-4 sticky top-0 z-40 bg-[#FDFDFF]/95 backdrop-blur-lg">
        <div className="flex justify-between items-center mb-8">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-blue-50 rounded-2xl flex items-center justify-center shadow-sm">
              <UserIcon className="w-6 h-6 text-blue-600" />
            </div>
            <div className="flex flex-col">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.1em]">Koodi Rwanda</p>
              <h1 className="text-xl font-black text-slate-900 leading-tight">{fullName.split(' ')[0]}</h1>
            </div>
          </div>
          <button className="w-12 h-12 bg-blue-50 rounded-2xl flex items-center justify-center relative shadow-sm hover:bg-blue-100 transition-colors">
            <Bell className="w-6 h-6 text-blue-600" />
            <span className="absolute top-3 right-3 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
          </button>
        </div>

        {activeTab === 'home' && (
          <div className="space-y-6">
            <div className="relative group" onClick={() => setActiveTab('explore')}>
              <Search className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <div className="w-full pl-14 pr-6 py-5 bg-white rounded-[2rem] border border-slate-100 shadow-xl shadow-slate-100/50 flex items-center text-slate-400 text-sm font-medium">Search name or code…</div>
            </div>
          </div>
        )}
      </header>

      <main className="flex-1 space-y-10 pb-32 overflow-y-auto no-scrollbar scroll-smooth">
        {activeTab === 'home' && (
          <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4">
            <section className="px-8">
               <div className="relative h-56 w-full overflow-hidden rounded-[2.5rem] shadow-2xl shadow-blue-100">
                  {FEATURED_PROMOS.map((promo, idx) => (
                    <div key={promo.id} className={`absolute inset-0 p-8 flex flex-col justify-between transition-all duration-1000 ${promo.color} ${idx === currentPromoIndex ? 'translate-x-0 opacity-100 scale-100' : 'translate-x-full opacity-0 scale-95'}`}>
                      <div className="flex justify-between items-start">
                        <promo.icon className="w-8 h-8 text-white" />
                        <span className="text-[10px] font-black bg-white/20 text-white px-3 py-1 rounded-full uppercase tracking-[0.2em] backdrop-blur-sm border border-white/20">Verified Merchant</span>
                      </div>
                      <div className="space-y-1">
                        <h3 className="text-3xl font-black text-white leading-tight tracking-tight">{promo.title}</h3>
                        <p className="text-sm font-semibold text-white/90">{promo.subtitle}</p>
                      </div>
                    </div>
                  ))}
               </div>
            </section>

            <section className="space-y-6">
              <div className="px-8 flex items-center justify-between">
                 <h3 className="text-2xl font-black text-slate-900 tracking-tight">Recent Activity</h3>
                 <button onClick={() => setActiveTab('profile')} className="text-sm font-bold text-blue-600 hover:underline">View All</button>
              </div>
              <div className="px-8 grid gap-4">
                 {transactions.filter(t => t.customerUserId === currentUser?.id).slice(0, 3).map(tx => (
                   <div key={tx.id} className="bg-white p-6 rounded-[2.5rem] border border-slate-100 flex items-center justify-between shadow-sm animate-in slide-in-from-bottom-2">
                      <div className="flex items-center gap-4">
                         <div className={`p-3 rounded-2xl border ${getStatusColor(tx.status)}`}>
                            {tx.status === TransactionStatus.VERIFIED || tx.status === TransactionStatus.CONFIRMED ? <CheckCircle2 className="w-5 h-5" /> : <Clock className="w-5 h-5 animate-pulse" />}
                         </div>
                         <div className="min-w-0">
                            <p className="text-[13px] font-black text-slate-900 truncate">{tx.merchantName}</p>
                            <p className="text-[10px] font-bold text-slate-400">{getStatusLabel(tx.status)}</p>
                         </div>
                      </div>
                      <div className="text-right shrink-0">
                         <p className="text-[13px] font-black text-slate-900">{tx.amount.toLocaleString()} RWF</p>
                      </div>
                   </div>
                 ))}
                 {transactions.filter(t => t.customerUserId === currentUser?.id).length === 0 && (
                   <div className="bg-slate-50 p-8 rounded-[3rem] text-center">
                      <p className="text-sm font-bold text-slate-400 italic">No recent activity.</p>
                   </div>
                 )}
              </div>
            </section>

            <section className="space-y-6">
              <div className="px-8 flex items-center justify-between">
                 <h3 className="text-2xl font-black text-slate-900 tracking-tight">Featured</h3>
                 <button onClick={() => setActiveTab('explore')} className="text-sm font-bold text-blue-600 hover:underline">View All</button>
              </div>
              <div className="flex gap-6 overflow-x-auto no-scrollbar px-8 pb-4 snap-x">
                 {merchants.filter(m => m.isPromoted).map(m => (
                   <div key={m.id} className="w-[300px] shrink-0 bg-white p-6 rounded-[3.5rem] flex flex-col gap-5 snap-start border border-slate-100 shadow-xl shadow-slate-100/30 group cursor-pointer hover:shadow-2xl transition-all" onClick={() => setViewingProfile(m)}>
                      <div className="relative h-52 w-full overflow-hidden rounded-[2.5rem]">
                        <img src={m.imageUrl} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" alt={m.name} />
                        <button onClick={(e) => toggleFavorite(m.id, e)} className={`absolute top-5 left-5 p-2 rounded-xl shadow-lg backdrop-blur-md transition-all ${currentUser?.favorites.includes(m.id) ? 'bg-red-500 text-white' : 'bg-white/80 text-slate-400 hover:text-red-500'}`}>
                          <Heart className={`w-5 h-5 ${currentUser?.favorites.includes(m.id) ? 'fill-white' : ''}`} />
                        </button>
                      </div>
                      <div className="px-1 space-y-1">
                        <h4 className="font-bold text-slate-900 text-2xl leading-tight truncate">{m.name}</h4>
                        <p className="text-blue-600 font-black text-base tracking-[0.2em] font-mono uppercase">{m.code}</p>
                      </div>
                   </div>
                 ))}
              </div>
            </section>
          </div>
        )}

        {activeTab === 'explore' && (
          <div className="px-8 space-y-14 animate-in fade-in pb-12">
             <div className="relative group">
                <Search className="absolute left-6 top-1/2 -translate-y-1/2 w-6 h-6 text-slate-400" />
                <input type="text" placeholder="Search name or code…" className="w-full pl-16 pr-6 py-4 bg-white rounded-[2rem] border border-slate-100 shadow-xl shadow-slate-100/20 focus:border-blue-600 outline-none font-bold text-base transition-all" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} autoFocus />
             </div>
             <div className="space-y-16">
                {CATEGORIES.map(category => {
                  const group = groupedMerchants[category.id];
                  if (!group || group.length === 0) return null;
                  return (
                    <div key={category.id} className="space-y-8 animate-in slide-in-from-bottom-4">
                      <div className="flex items-center gap-5 border-b border-slate-50 pb-6 px-1">
                         <h3 className="text-base font-black text-slate-400 uppercase tracking-[0.2em]">{category.name}</h3>
                         <span className="ml-auto text-[11px] font-black text-blue-600 bg-blue-50 px-4 py-2 rounded-xl">{group.length}</span>
                      </div>
                      <div className="grid gap-6">
                         {group.map(m => (
                           <div key={m.id} className="bg-white rounded-[3rem] p-6 flex gap-6 group cursor-pointer border border-slate-100 shadow-xl shadow-slate-100/20 hover:shadow-2xl transition-all duration-300 relative" onClick={() => setViewingProfile(m)}>
                             <img src={m.imageUrl} className="w-24 h-24 rounded-[2rem] object-cover border-4 border-[#F9F9FF]" alt={m.name} />
                             <div className="flex-1 min-w-0 flex flex-col justify-center">
                               <h4 className="font-bold text-slate-900 text-xl leading-tight truncate">{m.name}</h4>
                               <p className="text-blue-600 font-black text-sm tracking-[0.2em] font-mono uppercase">{m.code}</p>
                             </div>
                             <button onClick={(e) => toggleFavorite(m.id, e)} className="absolute top-8 right-14 text-red-500">
                               {currentUser?.favorites.includes(m.id) ? <Heart className="w-5 h-5 fill-red-500" /> : <Heart className="w-5 h-5 text-slate-200" />}
                             </button>
                             <ChevronRight className="w-6 h-6 text-slate-200 self-center" />
                           </div>
                         ))}
                      </div>
                    </div>
                  );
                })}
              </div>
          </div>
        )}

        {activeTab === 'wishlist' && (
          <div className="space-y-12 animate-in fade-in pb-12">
            <section className="space-y-8">
              <div className="px-8 flex items-center justify-between">
                 <h3 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-3">My Wishlist <Heart className="w-6 h-6 text-red-500 fill-red-500" /></h3>
              </div>
              <div className="flex gap-6 overflow-x-auto no-scrollbar px-8 pb-4 snap-x">
                 {favoriteMerchants.length > 0 ? favoriteMerchants.map(m => (
                   <div key={m.id} className="w-[180px] shrink-0 bg-white p-5 rounded-[3.5rem] flex flex-col items-center gap-4 snap-start border border-slate-50 shadow-xl shadow-slate-100/30 group relative transition-all" onClick={() => setViewingProfile(m)}>
                      <button onClick={(e) => toggleFavorite(m.id, e)} className="absolute top-4 right-4 z-10 p-2.5 rounded-2xl bg-white shadow-lg text-red-500"><Heart className="w-4 h-4 fill-red-500" /></button>
                      <img src={m.imageUrl} className="w-24 h-24 rounded-[2rem] object-cover border-4 border-white shadow-lg" alt={m.name} />
                      <div className="text-center px-2">
                        <p className="text-[13px] font-black text-slate-900 truncate leading-tight mb-1">{m.name}</p>
                        <span className="text-[11px] font-black text-blue-600 font-mono tracking-tighter uppercase">{m.code}</span>
                      </div>
                   </div>
                 )) : <p className="px-8 text-slate-400 font-bold italic">No favorites yet.</p>}
              </div>
            </section>
          </div>
        )}

        {activeTab === 'merchant' && (
          <div className="px-8 space-y-12 animate-in fade-in pb-12">
            <div className="flex flex-col gap-1">
               <h2 className="text-3xl font-black text-slate-900 tracking-tight">Verification Center</h2>
               <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Confirm incoming payments</p>
            </div>

            {currentUser?.role === 'Merchant' ? (
              <div className="space-y-12">
                {/* 1. Pending Verification Section - Higher Visual Hierarchy */}
                <section className="space-y-6">
                  <div className="flex items-center justify-between px-1">
                    <h3 className="text-[11px] font-black text-amber-500 uppercase tracking-[0.2em] flex items-center gap-2">
                      <Clock className="w-4 h-4" /> Incoming Claims
                    </h3>
                    <span className="text-[10px] font-black bg-amber-50 text-amber-600 px-3 py-1 rounded-full border border-amber-100 animate-pulse">
                      Awaiting Action
                    </span>
                  </div>
                  
                  <div className="grid gap-4">
                    {transactions.filter(t => t.merchantId === currentUser.businessId && t.status === TransactionStatus.PENDING_VERIFICATION).length > 0 ? (
                      transactions.filter(t => t.merchantId === currentUser.businessId && t.status === TransactionStatus.PENDING_VERIFICATION).map(tx => (
                        <div key={tx.id} className="bg-white p-8 rounded-[3rem] border-2 border-amber-100 shadow-2xl shadow-amber-50/50 flex flex-col gap-6 animate-in slide-in-from-right-4">
                          <div className="flex justify-between items-start">
                             <div className="space-y-1">
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Customer Phone</p>
                                <h4 className="text-xl font-black text-slate-900">{tx.customerPhone}</h4>
                             </div>
                             <div className="text-right">
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Time</p>
                                <p className="text-sm font-bold text-slate-900">{tx.timestamp.toLocaleTimeString()}</p>
                             </div>
                          </div>
                          
                          <div className="bg-slate-50 p-6 rounded-[2rem] flex items-center justify-between border border-slate-100">
                             <p className="text-xs font-bold text-slate-500">Claimed Amount</p>
                             <p className="text-2xl font-black text-blue-600">{tx.amount.toLocaleString()} <span className="text-xs">RWF</span></p>
                          </div>

                          <div className="grid grid-cols-2 gap-4">
                             <button 
                               onClick={() => handleRejectPayment(tx.id)} 
                               className="flex items-center justify-center gap-3 py-6 bg-white text-red-500 border-2 border-red-50 rounded-[2.5rem] font-black text-[11px] uppercase tracking-widest hover:bg-red-50 transition-all active:scale-95"
                             >
                               <XSquare className="w-5 h-5" /> Reject
                             </button>
                             <button 
                               onClick={() => handleConfirmPayment(tx.id)} 
                               className="flex items-center justify-center gap-3 py-6 bg-emerald-500 text-white rounded-[2.5rem] font-black text-[11px] uppercase tracking-widest shadow-xl shadow-emerald-200 hover:bg-emerald-600 transition-all active:scale-95"
                             >
                               <CheckSquare className="w-5 h-5" /> Confirm
                             </button>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="p-16 text-center bg-slate-50 rounded-[4rem] border-2 border-dashed border-slate-200 space-y-4">
                        <div className="w-16 h-16 bg-white rounded-3xl flex items-center justify-center mx-auto shadow-sm">
                           <Activity className="w-8 h-8 text-slate-300" />
                        </div>
                        <p className="text-sm font-bold text-slate-400 italic">No incoming claims to verify.</p>
                      </div>
                    )}
                  </div>
                </section>

                {/* 2. Verification History Section - Detailed Logs */}
                <section className="space-y-6">
                   <div className="flex items-center justify-between px-1">
                      <h3 className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] flex items-center gap-2">
                         <History className="w-4 h-4" /> Verification History
                      </h3>
                   </div>
                   
                   <div className="space-y-4">
                      {transactions.filter(t => t.merchantId === currentUser.businessId && (t.status === TransactionStatus.VERIFIED || t.status === TransactionStatus.REJECTED)).length > 0 ? (
                        transactions.filter(t => t.merchantId === currentUser.businessId && (t.status === TransactionStatus.VERIFIED || t.status === TransactionStatus.REJECTED)).map(tx => (
                          <div key={tx.id} className={`bg-white p-6 rounded-[2.5rem] border border-slate-100 flex items-center justify-between transition-all group hover:border-slate-200 ${tx.status === TransactionStatus.REJECTED ? 'opacity-70' : ''}`}>
                             <div className="flex items-center gap-5">
                                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center border ${tx.status === TransactionStatus.VERIFIED ? 'bg-emerald-50 text-emerald-500 border-emerald-100' : 'bg-red-50 text-red-500 border-red-100'}`}>
                                   {tx.status === TransactionStatus.VERIFIED ? <CheckCircle2 className="w-6 h-6" /> : <XSquare className="w-6 h-6" />}
                                </div>
                                <div className="space-y-0.5">
                                   <p className="text-xs font-black text-slate-900">{tx.customerPhone}</p>
                                   <p className="text-[10px] font-bold text-slate-400">{tx.verifiedAt?.toLocaleTimeString() || tx.timestamp.toLocaleTimeString()}</p>
                                </div>
                             </div>
                             <div className="text-right">
                                <h4 className="text-base font-black text-slate-900">{tx.amount.toLocaleString()} RWF</h4>
                                <span className={`text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full ${tx.status === TransactionStatus.VERIFIED ? 'bg-emerald-500/10 text-emerald-600' : 'bg-red-500/10 text-red-600'}`}>
                                   {tx.status}
                                </span>
                             </div>
                          </div>
                        ))
                      ) : (
                        <div className="p-10 text-center bg-white rounded-[3rem] border border-slate-100 border-dashed">
                           <p className="text-xs font-bold text-slate-300 uppercase tracking-widest">No history yet</p>
                        </div>
                      )}
                   </div>
                </section>
              </div>
            ) : (
              <div className="bg-blue-50/50 p-12 rounded-[5rem] text-center space-y-8 border-2 border-blue-100/30 shadow-inner">
                <div className="w-24 h-24 bg-white rounded-[3rem] flex items-center justify-center mx-auto shadow-xl shadow-blue-100/50 ring-8 ring-blue-50">
                   <ShieldCheck className="w-12 h-12 text-blue-600" />
                </div>
                <div className="space-y-3">
                  <h3 className="text-2xl font-black text-slate-900 tracking-tight">Access Restricted</h3>
                  <p className="text-sm font-bold text-slate-500 leading-relaxed px-4">The Verification Center is exclusively for Registered Business Owners to confirm and manage customer payments.</p>
                </div>
                <button 
                   onClick={() => setActiveTab('home')}
                   className="px-10 py-5 bg-blue-600 text-white rounded-3xl font-black text-xs uppercase tracking-widest shadow-xl shadow-blue-200 active:scale-95 transition-all"
                >
                   Return to Explore
                </button>
              </div>
            )}
          </div>
        )}

        {activeTab === 'profile' && (
           <div className="px-8 space-y-12 animate-in fade-in pb-12">
              <div className="bg-slate-900 p-10 rounded-[4rem] text-white shadow-2xl relative overflow-hidden flex flex-col items-center text-center">
                 <div className="w-20 h-20 bg-white/10 rounded-3xl flex items-center justify-center mb-6 border border-white/20 backdrop-blur-md"><UserIcon className="w-10 h-10 text-white" /></div>
                 <div className="relative z-10 space-y-2">
                    <p className="text-[11px] font-black text-white/50 uppercase tracking-[0.3em]">Directory Member</p>
                    <h2 className="text-3xl font-black tracking-tight">{fullName}</h2>
                    <p className="text-blue-400 text-[10px] font-black uppercase tracking-widest">{authPhone}</p>
                 </div>
                 <Activity className="absolute bottom-[-40px] right-[-40px] w-64 h-64 text-white opacity-5" />
              </div>

              {/* Business Profile Section */}
              {currentUser?.role === 'Merchant' && currentMerchantData && (
                <div className="p-8 bg-blue-50/50 rounded-[4rem] border-2 border-blue-100/50 space-y-8 animate-in slide-in-from-bottom-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-[10px] font-black text-blue-400 uppercase tracking-widest mb-1">Your Business</p>
                      <h3 className="text-2xl font-black text-slate-900">{currentMerchantData.name}</h3>
                    </div>
                    <div className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center text-blue-600 shadow-sm border border-blue-100">
                      <Building2 className="w-7 h-7" />
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <h4 className="text-[11px] font-black text-slate-400 uppercase tracking-widest">Business Description</h4>
                      <button 
                        onClick={() => {
                          setIsEditingBusiness(!isEditingBusiness);
                          setEditDescValue(currentMerchantData.description || '');
                        }} 
                        className="p-2 bg-white rounded-xl text-blue-600 border border-blue-100 shadow-sm hover:bg-blue-600 hover:text-white transition-all"
                      >
                        {isEditingBusiness ? <X className="w-4 h-4" /> : <Edit3 className="w-4 h-4" />}
                      </button>
                    </div>
                    
                    {isEditingBusiness ? (
                      <div className="space-y-4 animate-in fade-in">
                        <textarea 
                          className="w-full p-6 bg-white rounded-[2rem] border-2 border-blue-200 outline-none font-bold text-sm min-h-[150px] resize-none text-slate-700 shadow-inner"
                          value={editDescValue}
                          onChange={(e) => setEditDescValue(e.target.value)}
                          placeholder="Tell your customers about your business..."
                        />
                        <button 
                          onClick={handleUpdateDescription}
                          className="w-full bg-blue-600 text-white font-black py-4 rounded-[1.5rem] flex items-center justify-center gap-2 hover:bg-blue-700 transition-all shadow-lg shadow-blue-200"
                        >
                          <Save className="w-5 h-5" /> Save Changes
                        </button>
                      </div>
                    ) : (
                      <p className="text-sm font-bold text-slate-600 leading-relaxed bg-white/50 p-6 rounded-[2rem] border border-slate-100 italic">
                        {currentMerchantData.description || "No description provided yet. Click edit to add one!"}
                      </p>
                    )}
                  </div>
                </div>
              )}

              <div className="space-y-6">
                <h3 className="text-sm font-black text-slate-400 uppercase tracking-widest px-1">My Activity</h3>
                <div className="grid gap-4">
                   {transactions.filter(t => t.customerUserId === currentUser?.id).map(tx => (
                     <div key={tx.id} className="bg-white p-6 rounded-[2.5rem] border border-slate-100 flex items-center justify-between cursor-pointer active:scale-95 transition-all shadow-sm group" onClick={() => (tx.status === TransactionStatus.VERIFIED || tx.status === TransactionStatus.CONFIRMED) && setViewingReceipt(tx)}>
                        <div className="flex items-center gap-4">
                           <div className={`p-3 rounded-2xl border ${getStatusColor(tx.status)} transition-all`}>
                              {tx.status === TransactionStatus.VERIFIED || tx.status === TransactionStatus.CONFIRMED ? <CheckCircle2 className="w-5 h-5" /> : <Clock className="w-5 h-5 animate-pulse" />}
                           </div>
                           <div className="min-w-0 flex-1">
                              <p className="text-[13px] font-black text-slate-900 group-hover:text-blue-600 transition-colors truncate">{tx.merchantName}</p>
                              <p className="text-[10px] font-bold text-slate-400">{tx.timestamp.toLocaleDateString()}</p>
                           </div>
                        </div>
                        <div className="text-right shrink-0">
                           <p className="text-[13px] font-black text-slate-900">{tx.amount.toLocaleString()} RWF</p>
                           <p className={`text-[9px] font-black uppercase tracking-widest ${getStatusColor(tx.status).split(' ')[0]}`}>{getStatusLabel(tx.status).split(' ')[0] === 'Waiting' ? 'Awaiting' : getStatusLabel(tx.status)}</p>
                        </div>
                     </div>
                   ))}
                   {transactions.filter(t => t.customerUserId === currentUser?.id).length === 0 && (
                     <div className="p-12 text-center bg-slate-50 rounded-[3rem] border-2 border-dashed border-slate-100">
                        <p className="text-sm font-bold text-slate-400 italic">No payments yet.</p>
                     </div>
                   )}
                </div>
              </div>

              <div className="space-y-4 pt-6 border-t border-slate-100">
                 <button onClick={() => setIsAuthenticated(false)} className="w-full flex items-center justify-between p-8 bg-red-50 text-red-600 rounded-[3rem] font-black text-xs uppercase tracking-[0.2em] hover:bg-red-100 transition-all">Logout <LogOut className="w-6 h-6" /></button>
              </div>
           </div>
        )}
      </main>

      <nav className="fixed bottom-0 left-0 right-0 max-w-md mx-auto bg-white/95 backdrop-blur-2xl border-t border-slate-50 flex justify-around items-center h-28 px-8 z-[60] rounded-t-[4rem] shadow-2xl">
        {[
          { id: 'home', icon: Home, label: 'HOME' },
          { id: 'explore', icon: Search, label: 'SEARCH' },
          { id: 'wishlist', icon: Heart, label: 'SAVED' },
          { id: 'merchant', icon: ClipboardCheck, label: 'VERIFY' },
          { id: 'profile', icon: UserIcon, label: 'ME' }
        ].map(tab => (
          <button key={tab.id} onClick={() => setActiveTab(tab.id as any)} className={`flex flex-col items-center gap-2 transition-all ${activeTab === tab.id ? 'text-blue-600 scale-110' : 'text-slate-300 hover:text-slate-400'}`}>
            <tab.icon className={`w-6 h-6 ${activeTab === tab.id ? 'stroke-[3px]' : 'stroke-2'}`} />
            <span className={`text-[9px] font-black uppercase tracking-[0.2em] transition-all duration-300 ${activeTab === tab.id ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2 h-0 overflow-hidden'}`}>{tab.label}</span>
          </button>
        ))}
      </nav>

      {/* PUBLIC MERCHANT MODAL */}
      {viewingProfile && (
        <div className="fixed inset-0 z-[200] flex items-end justify-center bg-slate-900/40 backdrop-blur-xl animate-in fade-in duration-300" onClick={() => setViewingProfile(null)}>
           <div className="bg-white w-full max-w-md rounded-t-[5rem] p-12 pb-24 shadow-2xl animate-in slide-in-from-bottom-full duration-500 overflow-y-auto max-h-[95vh] no-scrollbar" onClick={e => e.stopPropagation()}>
              <div className="space-y-10">
                 <div className="flex justify-between items-start">
                    <div className="flex-1 pr-6">
                      <p className="text-[11px] font-black text-blue-600 mb-2 uppercase tracking-[0.2em]">Verified Merchant</p>
                      <h2 className="text-4xl font-black text-slate-900 leading-tight tracking-tight">{viewingProfile.name}</h2>
                    </div>
                    <div className="flex gap-3">
                       <button onClick={(e) => toggleFavorite(viewingProfile.id, e)} className={`p-5 rounded-[1.5rem] transition-all ${currentUser?.favorites.includes(viewingProfile.id) ? 'bg-red-500 text-white' : 'bg-slate-50 text-slate-400 hover:text-red-500'}`}>
                          <Heart className={`w-7 h-7 ${currentUser?.favorites.includes(viewingProfile.id) ? 'fill-white' : ''}`} />
                       </button>
                       <button onClick={() => setViewingProfile(null)} className="p-5 bg-slate-50 rounded-[1.5rem] hover:bg-slate-100 transition-colors"><X className="w-7 h-7 text-slate-900" /></button>
                    </div>
                 </div>

                 <div className="relative h-72 w-full rounded-[4rem] overflow-hidden shadow-2xl ring-8 ring-slate-50">
                   <img src={viewingProfile.imageUrl} className="w-full h-full object-cover" alt={viewingProfile.name} />
                 </div>

                 <div className="space-y-4">
                   <h3 className="text-[11px] font-black text-slate-400 uppercase tracking-widest px-2">About this Business</h3>
                   <p className="text-base font-bold text-slate-600 leading-relaxed bg-slate-50 p-8 rounded-[3rem] border border-slate-100">
                     {viewingProfile.description || "No description provided for this business."}
                   </p>
                 </div>

                 <div className="bg-[#F9FAFF] p-10 rounded-[4rem] space-y-8 shadow-inner border border-blue-50/50">
                    <div className="pt-2">
                      <p className="text-[11px] font-black text-slate-400 uppercase tracking-[0.3em] mb-4 opacity-70">Payment Code</p>
                      <div className="flex items-center gap-4 text-blue-700 font-black text-5xl font-mono tracking-[0.2em] uppercase">{viewingProfile.code}</div>
                    </div>
                 </div>

                 <div className="bg-slate-50 p-6 rounded-[2rem] border border-slate-200/50 flex items-start gap-4">
                    <Info className="w-5 h-5 text-slate-400 shrink-0 mt-0.5" />
                    <p className="text-[11px] font-bold text-slate-400 leading-relaxed">You will complete payment via MTN Mobile Money USSD. Koodi will help verify it with the merchant.</p>
                 </div>

                 <div className="grid grid-cols-2 gap-6">
                    <button className="py-7 bg-white border-2 border-slate-100 text-slate-900 rounded-[2.5rem] font-black text-[11px] uppercase tracking-[0.2em] hover:bg-slate-50 active:scale-95 transition-all">SHARE</button>
                    <button onClick={() => { setViewingProfile(null); setIsPaying(viewingProfile); }} className="py-7 bg-blue-600 text-white rounded-[2.5rem] font-black text-[11px] uppercase tracking-[0.2em] shadow-2xl shadow-blue-200 active:scale-95 hover:bg-blue-700 transition-all">PAY NOW</button>
                 </div>
              </div>
           </div>
        </div>
      )}

      {/* PAYMENT LAYER MODAL */}
      {isPaying && (
        <div className="fixed inset-0 z-[300] flex items-end justify-center bg-black/70 backdrop-blur-2xl animate-in fade-in">
           <div className="bg-white w-full max-w-md rounded-t-[5rem] p-12 pb-24 shadow-2xl animate-in slide-in-from-bottom-full">
              <div className="space-y-12">
                 <div className="flex justify-between items-start">
                    <div className="flex-1 pr-6"><p className="text-[11px] font-black text-blue-600 mb-1 uppercase tracking-widest">Secure Payment</p><h2 className="text-3xl font-black text-slate-900 leading-tight tracking-tight">{isPaying.name}</h2></div>
                    <button onClick={() => { setIsPaying(null); setPaymentStatus('idle'); setPaymentAmount(''); }} className="p-5 bg-slate-50 rounded-full hover:bg-slate-100 transition-colors"><X className="w-7 h-7 text-slate-900" /></button>
                 </div>
                 
                 {paymentStatus === 'idle' && (
                    <div className="space-y-10">
                      <div className="space-y-5">
                        <label className="text-[10px] font-black text-slate-400 ml-8 uppercase tracking-widest">Amount to pay (RWF)</label>
                        <div className="relative group">
                          <input type="number" autoFocus className="w-full text-5xl font-black p-12 bg-slate-50 rounded-[3.5rem] text-center outline-none transition-all shadow-inner border-2 border-transparent focus:border-blue-100 focus:bg-white" placeholder="0" value={paymentAmount} onChange={e => setPaymentAmount(e.target.value)} />
                          <div className="absolute top-1/2 -translate-y-1/2 right-12 text-sm font-black text-slate-200 tracking-widest uppercase">RWF</div>
                        </div>
                      </div>
                      <div className="bg-blue-50 p-8 rounded-[3rem] border border-blue-100 flex items-start gap-5">
                         <div className="w-12 h-12 bg-blue-600 rounded-2xl flex items-center justify-center shrink-0 text-white"><ShieldCheck className="w-6 h-6" /></div>
                         <p className="text-sm font-bold text-blue-800 leading-relaxed">Tapping pay will open your phone dialer to initiate the USSD payment flow automatically.</p>
                      </div>
                      <button onClick={handlePayNowInitiate} disabled={!paymentAmount} className="w-full bg-blue-600 text-white font-black py-8 rounded-[3rem] text-lg shadow-2xl shadow-blue-200 active:scale-95 transition-all uppercase tracking-widest hover:bg-blue-700 disabled:opacity-50">Confirm & Pay</button>
                    </div>
                 )}

                 {paymentStatus === 'awaiting_dial' && (
                    <div className="space-y-10 text-center py-6">
                       <div className="w-24 h-24 bg-blue-50 rounded-[2.5rem] flex items-center justify-center mx-auto text-blue-600 animate-pulse"><SmartphoneNfc className="w-12 h-12" /></div>
                       <div className="space-y-4">
                          <h3 className="text-3xl font-black text-slate-900 tracking-tight leading-tight">Complete payment in MTN Mobile Money</h3>
                          <p className="text-slate-500 font-bold leading-relaxed px-4 text-base">Finish the payment on your phone. Once done, return to Koodi to claim it.</p>
                       </div>
                       <div className="grid gap-4">
                          <button onClick={handleClaimPayment} className="w-full bg-emerald-500 text-white font-black py-7 rounded-[2.5rem] flex items-center justify-center gap-3 shadow-xl shadow-emerald-100 active:scale-95 transition-all uppercase tracking-widest"><CheckSquare className="w-6 h-6" /> I've Paid</button>
                          <button onClick={() => { setPaymentStatus('idle'); setPaymentAmount(''); setIsPaying(null); }} className="w-full py-7 bg-white text-slate-400 font-black rounded-[2.5rem] uppercase tracking-widest text-xs hover:text-red-500">Cancel Payment</button>
                       </div>
                    </div>
                 )}

                 {paymentStatus === 'claimed' && (
                    <div className="space-y-10 text-center py-6 animate-in zoom-in duration-500">
                       <div className="w-24 h-24 bg-emerald-50 rounded-[2.5rem] flex items-center justify-center mx-auto text-emerald-600"><CheckCircle2 className="w-12 h-12" /></div>
                       <div className="space-y-3">
                          <h3 className="text-3xl font-black text-slate-900 tracking-tight leading-tight">Waiting for merchant confirmation...</h3>
                          <p className="text-slate-500 font-bold leading-relaxed px-6 text-sm">Your payment is being verified by the merchant. You'll be notified immediately.</p>
                       </div>
                       <div className="bg-slate-50 p-8 rounded-[3rem] border border-slate-100 flex flex-col gap-3">
                          <div className="flex justify-between items-center text-xs font-black text-slate-400 uppercase tracking-widest"><span>Merchant</span><span className="text-slate-900">{isPaying.name}</span></div>
                          <div className="flex justify-between items-center text-xs font-black text-slate-400 uppercase tracking-widest"><span>Amount</span><span className="text-blue-600 font-mono">{parseFloat(paymentAmount).toLocaleString()} RWF</span></div>
                       </div>
                       <button onClick={() => { setIsPaying(null); setPaymentStatus('idle'); setPaymentAmount(''); }} className="w-full bg-slate-900 text-white font-black py-7 rounded-[2.5rem] uppercase tracking-widest text-xs shadow-xl active:scale-95 transition-all">Back to Home</button>
                    </div>
                 )}
              </div>
           </div>
        </div>
      )}

      {/* ENHANCED RECEIPT MODAL */}
      {viewingReceipt && (
        <div className="fixed inset-0 z-[400] flex items-center justify-center bg-slate-900/60 backdrop-blur-xl p-8 animate-in fade-in" onClick={() => setViewingReceipt(null)}>
           <div className="bg-white w-full rounded-[4rem] p-10 shadow-2xl animate-in zoom-in overflow-hidden relative border-t-8 border-emerald-500" onClick={e => e.stopPropagation()}>
              <button onClick={() => setViewingReceipt(null)} className="absolute top-8 right-8 p-3 bg-slate-50 rounded-full text-slate-400 hover:text-slate-900 transition-colors"><X className="w-5 h-5" /></button>
              
              <div className="text-center space-y-8 pt-6">
                 <div className="space-y-2">
                    <div className="w-16 h-16 bg-emerald-50 rounded-2xl flex items-center justify-center mx-auto text-emerald-600 mb-4 shadow-sm"><ShieldCheck className="w-8 h-8" /></div>
                    <p className="text-[10px] font-black text-emerald-600 uppercase tracking-[0.3em] bg-emerald-50 inline-block px-4 py-1.5 rounded-full">Verified on Koodi</p>
                    <h2 className="text-3xl font-black text-slate-900 tracking-tight">Digital Receipt</h2>
                 </div>

                 <div className="bg-slate-50 rounded-[3rem] p-8 space-y-6 shadow-inner border border-slate-100">
                    <div className="flex justify-between items-center text-left">
                       <div>
                          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1 flex items-center gap-1"><Building2 className="w-3 h-3" /> Merchant</p>
                          <p className="text-base font-black text-slate-900">{viewingReceipt.merchantName}</p>
                       </div>
                       <div className="text-right">
                          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Code</p>
                          <p className="text-sm font-black text-blue-600 font-mono uppercase tracking-widest">{viewingReceipt.merchantCode}</p>
                       </div>
                    </div>

                    <div className="h-px bg-slate-200 border-dashed border-t"></div>

                    <div className="flex justify-between items-end text-left">
                       <div>
                          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1 flex items-center gap-1"><Clock className="w-3 h-3" /> Verified At</p>
                          <p className="text-xs font-bold text-slate-900">{viewingReceipt.verifiedAt?.toLocaleString('en-RW', { dateStyle: 'medium', timeStyle: 'short' }) || 'N/A'}</p>
                       </div>
                       <div className="text-right">
                          <p className="text-2xl font-black text-slate-900 leading-none">{viewingReceipt.amount.toLocaleString()} <span className="text-[10px] uppercase">RWF</span></p>
                       </div>
                    </div>

                    <div className="h-px bg-slate-200 border-dashed border-t"></div>

                    <div className="text-left space-y-2">
                       <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1"><Hash className="w-3 h-3" /> Transaction ID</p>
                       <p className="text-[11px] font-black text-slate-900 font-mono bg-white p-3 rounded-2xl border border-slate-100 break-all">{viewingReceipt.id}</p>
                    </div>

                    <div className="text-left space-y-2">
                       <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1"><UserCheck className="w-3 h-3" /> Receipt ID</p>
                       <p className="text-[11px] font-black text-emerald-600 font-mono bg-white p-3 rounded-2xl border border-emerald-50">{viewingReceipt.receiptId}</p>
                    </div>
                 </div>

                 <div className="grid grid-cols-2 gap-4">
                    <button className="flex items-center justify-center gap-2 py-5 bg-slate-100 text-slate-700 rounded-3xl font-black text-[10px] uppercase tracking-widest hover:bg-slate-200 active:scale-95 transition-all"><Download className="w-4 h-4" /> Save Receipt</button>
                    <button className="flex items-center justify-center gap-2 py-5 bg-blue-600 text-white rounded-3xl font-black text-[10px] uppercase tracking-widest shadow-lg shadow-blue-100 hover:bg-blue-700 active:scale-95 transition-all"><Share2 className="w-4 h-4" /> Share</button>
                 </div>
              </div>
           </div>
        </div>
      )}
    </div>
  );
};

export default App;
