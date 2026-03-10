import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Smartphone, 
  Wifi, 
  ChevronRight, 
  ArrowLeft, 
  CheckCircle2, 
  CreditCard, 
  History, 
  ShieldCheck,
  Zap,
  Phone,
  Wallet,
  MapPin,
  Plus,
  Coins,
  Bell,
  BellOff,
  Tag,
  Gift,
  Package,
  Moon,
  Sun,
  Share2,
  Heart,
  Settings,
  User,
  ExternalLink
} from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { NETWORKS, DATA_PLANS, PAYMENT_METHODS, OPERATOR_LOCATIONS, PROMOTIONS, type Network, type DataPlan, type PaymentMethodType, type Promotion } from './constants';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export default function App() {
  const [step, setStep] = useState<'network' | 'plans' | 'checkout' | 'confirm' | 'payment' | 'success'>('network');
  const [activeTab, setActiveTab] = useState<'buy' | 'wallet' | 'history' | 'locations' | 'promos' | 'orders'>('buy');
  const [selectedNetwork, setSelectedNetwork] = useState<Network | null>(null);
  const [selectedPlan, setSelectedPlan] = useState<DataPlan | null>(null);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<PaymentMethodType | null>(null);
  const [phoneNumber, setPhoneNumber] = useState('');
  const [paymentNumber, setPaymentNumber] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [paymentStatus, setPaymentStatus] = useState<'idle' | 'pending' | 'verifying' | 'completed'>('idle');
  const [history, setHistory] = useState<{id: string, network: Network, plan: DataPlan, phone: string, date: string}[]>([]);
  const [pendingOrders, setPendingOrders] = useState<{id: string, network: Network, plan: DataPlan, phone: string, status: string, date: string}[]>([]);
  const [walletBalance, setWalletBalance] = useState(0);
  const [showTopUp, setShowTopUp] = useState(false);
  const [topUpAmount, setTopUpAmount] = useState('');
  const [topUpPaymentMethod, setTopUpPaymentMethod] = useState<PaymentMethodType | null>(null);
  const [notificationsEnabled, setNotificationsEnabled] = useState(false);
  const [showNotificationCenter, setShowNotificationCenter] = useState(false);
  const [unreadPromos, setUnreadPromos] = useState(PROMOTIONS.length);
  const [showExitConfirm, setShowExitConfirm] = useState(false);
  const [pendingTab, setPendingTab] = useState<typeof activeTab | null>(null);
  const [darkMode, setDarkMode] = useState(false);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [notificationPrefs, setNotificationPrefs] = useState({
    AIRTEL: true,
    MOOV: true,
    ZAMANI: true,
    MYNITA: true,
    AMANATA: true,
    promos: true,
    news: false
  });
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [themeColor, setThemeColor] = useState<'emerald' | 'blue' | 'violet' | 'rose' | 'amber'>('blue');
  const [uiVisibility, setUiVisibility] = useState({
    balance: true,
    promotions: true,
    history: true,
    locations: true,
    favorites: true
  });

  const themeColors = {
    emerald: { main: '#10b981', soft: '#ecfdf5', darkSoft: '#064e3b4d' },
    blue: { main: '#3b82f6', soft: '#eff6ff', darkSoft: '#1e3a8a4d' },
    violet: { main: '#8b5cf6', soft: '#f5f3ff', darkSoft: '#4c1d954d' },
    rose: { main: '#f43f5e', soft: '#fff1f2', darkSoft: '#8813374d' },
    amber: { main: '#f59e0b', soft: '#fffbeb', darkSoft: '#78350f4d' }
  };

  const isInPurchaseFlow = step !== 'network' && step !== 'success';

  useEffect(() => {
    const isDark = localStorage.getItem('ndx_dark_mode') === 'true';
    const savedTheme = localStorage.getItem('ndx_theme_color') as any;
    const savedVisibility = localStorage.getItem('ndx_ui_visibility');
    
    setDarkMode(isDark);
    if (isDark) document.documentElement.classList.add('dark');
    
    if (savedTheme && themeColors[savedTheme as keyof typeof themeColors]) {
      setThemeColor(savedTheme);
    }
    if (savedVisibility) {
      setUiVisibility(JSON.parse(savedVisibility));
    }
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    const colors = themeColors[themeColor];
    root.style.setProperty('--brand-accent', colors.main);
    root.style.setProperty('--brand-accent-soft', darkMode ? colors.darkSoft : colors.soft);
    root.style.setProperty('--brand-accent-muted', `${colors.main}33`);
    localStorage.setItem('ndx_theme_color', themeColor);
  }, [themeColor, darkMode]);

  useEffect(() => {
    localStorage.setItem('ndx_ui_visibility', JSON.stringify(uiVisibility));
  }, [uiVisibility]);

  const toggleDarkMode = () => {
    const newMode = !darkMode;
    setDarkMode(newMode);
    localStorage.setItem('ndx_dark_mode', newMode.toString());
    if (newMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (isInPurchaseFlow) {
        e.preventDefault();
        e.returnValue = '';
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [isInPurchaseFlow]);

  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        const [historyRes, walletRes] = await Promise.all([
          fetch('/api/history'),
          fetch('/api/wallet')
        ]);
        
        if (historyRes.ok) {
          const historyData = await historyRes.json();
          setHistory(historyData);
        }
        
        if (walletRes.ok) {
          const walletData = await walletRes.json();
          setWalletBalance(walletData.balance);
        }
      } catch (error) {
        console.error("Failed to fetch initial data:", error);
        // Fallback to local storage if server fails
        const savedHistory = localStorage.getItem('ndx_history');
        if (savedHistory) setHistory(JSON.parse(savedHistory));
        const savedBalance = localStorage.getItem('ndx_wallet_balance');
        if (savedBalance) setWalletBalance(parseInt(savedBalance));
      }
    };

    fetchInitialData();

    const savedFavorites = localStorage.getItem('ndx_favorites');
    if (savedFavorites) setFavorites(JSON.parse(savedFavorites));

    const savedPrefs = localStorage.getItem('ndx_notification_prefs');
    if (savedPrefs) setNotificationPrefs(JSON.parse(savedPrefs));
    
    if ('Notification' in window) {
      setNotificationsEnabled(Notification.permission === 'granted');
    }
  }, []);

  const requestNotificationPermission = async () => {
    if (!('Notification' in window)) {
      alert("Ce navigateur ne supporte pas les notifications.");
      return;
    }

    const permission = await Notification.requestPermission();
    if (permission === 'granted') {
      setNotificationsEnabled(true);
      new Notification("Aha_TopUp", {
        body: "Les notifications sont activées ! Vous recevrez nos meilleures offres.",
        icon: "https://flagcdn.com/w80/ne.png"
      });
    }
  };

  const simulatePromoNotification = () => {
    if (notificationsEnabled) {
      const randomPromo = PROMOTIONS[Math.floor(Math.random() * PROMOTIONS.length)];
      new Notification(`Promo ${randomPromo.network} !`, {
        body: randomPromo.title,
        icon: NETWORKS[randomPromo.network].logo
      });
    }
  };

  const handleNetworkSelect = (network: Network) => {
    setSelectedNetwork(network);
    setStep('plans');
  };

  const handlePlanSelect = (plan: DataPlan) => {
    setSelectedPlan(plan);
    setStep('checkout');
  };

  const handleBack = () => {
    if (step === 'plans') setStep('network');
    if (step === 'checkout') setStep('plans');
    if (step === 'confirm') setStep('checkout');
    if (step === 'payment') setStep('confirm');
  };

  const handleCheckoutSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setStep('confirm');
  };

  const handleConfirmSubmit = () => {
    setStep('payment');
  };

  const handlePaymentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setPaymentStatus('pending');
    
    const orderId = `ORD-${Math.random().toString(36).substring(7).toUpperCase()}`;
    const newEntry = {
      id: orderId,
      network: selectedNetwork!,
      volume: selectedPlan!.volume,
      price: selectedPlan!.price,
      phone: phoneNumber,
      date: new Date().toISOString()
    };

    // Simulate real payment flow
    setTimeout(async () => {
      setPaymentStatus('verifying');
      
      setTimeout(async () => {
        try {
          await fetch('/api/history', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(newEntry)
          });
          
          const historyRes = await fetch('/api/history');
          if (historyRes.ok) {
            const historyData = await historyRes.json();
            setHistory(historyData);
          }
        } catch (error) {
          console.error("Failed to save history:", error);
          const updatedHistory = [newEntry, ...history].slice(0, 10);
          setHistory(updatedHistory);
          localStorage.setItem('ndx_history', JSON.stringify(updatedHistory));
        }

        setIsLoading(false);
        setPaymentStatus('completed');
        setStep('success');
      }, 3000);
    }, 4000);
  };

  const handleTopUp = async (e: React.FormEvent) => {
    e.preventDefault();
    const amount = parseInt(topUpAmount);
    if (isNaN(amount) || amount <= 0 || !topUpPaymentMethod) return;
    
    setIsLoading(true);
    setPaymentStatus('pending');
    
    // Simulate a "real" payment delay
    await new Promise(resolve => setTimeout(resolve, 2500));
    
    try {
      const res = await fetch('/api/wallet/topup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount, method: topUpPaymentMethod })
      });
      if (res.ok) {
        const data = await res.json();
        setWalletBalance(data.balance);
      } else {
        // Fallback for demo
        const newBalance = walletBalance + amount;
        setWalletBalance(newBalance);
        localStorage.setItem('ndx_wallet_balance', newBalance.toString());
      }
      setPaymentStatus('completed');
      setTimeout(() => {
        setShowTopUp(false);
        setTopUpAmount('');
        setTopUpPaymentMethod(null);
        setPaymentStatus('idle');
        setIsLoading(false);
      }, 1500);
    } catch (error) {
      console.error("Failed to top up:", error);
      const newBalance = walletBalance + amount;
      setWalletBalance(newBalance);
      localStorage.setItem('ndx_wallet_balance', newBalance.toString());
      setPaymentStatus('completed');
      setTimeout(() => {
        setShowTopUp(false);
        setTopUpAmount('');
        setTopUpPaymentMethod(null);
        setPaymentStatus('idle');
        setIsLoading(false);
      }, 1500);
    }
  };

  const handlePayWithWallet = async () => {
    if (!selectedPlan || walletBalance < selectedPlan.price) return;
    
    setIsLoading(true);
    setPaymentStatus('pending');

    try {
      const res = await fetch('/api/wallet/pay', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount: selectedPlan.price })
      });
      
      if (res.ok) {
        const data = await res.json();
        setWalletBalance(data.balance);
        
        const orderId = `ORD-${Math.random().toString(36).substring(7).toUpperCase()}`;
        const newEntry = {
          id: orderId,
          network: selectedNetwork!,
          volume: selectedPlan.volume,
          price: selectedPlan.price,
          phone: phoneNumber,
          date: new Date().toISOString()
        };

        await fetch('/api/history', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(newEntry)
        });

        const historyRes = await fetch('/api/history');
        if (historyRes.ok) {
          const historyData = await historyRes.json();
          setHistory(historyData);
        }
        
        setIsLoading(false);
        setStep('success');
      }
    } catch (error) {
      console.error("Wallet payment failed:", error);
      setIsLoading(false);
    }
  };

  const handleTabChange = (tab: typeof activeTab) => {
    if (isInPurchaseFlow && activeTab === 'buy') {
      setPendingTab(tab);
      setShowExitConfirm(true);
    } else {
      setActiveTab(tab);
      if (tab === 'buy') reset();
    }
  };

  const confirmExit = () => {
    if (pendingTab) {
      setActiveTab(pendingTab);
      reset();
    }
    setShowExitConfirm(false);
    setPendingTab(null);
  };

  const reset = () => {
    setStep('network');
    setSelectedNetwork(null);
    setSelectedPlan(null);
    setSelectedPaymentMethod(null);
    setPhoneNumber('');
    setPaymentNumber('');
    setPaymentStatus('idle');
  };

  const toggleFavorite = (planId: string) => {
    const newFavorites = favorites.includes(planId)
      ? favorites.filter(id => id !== planId)
      : [...favorites, planId];
    setFavorites(newFavorites);
    localStorage.setItem('ndx_favorites', JSON.stringify(newFavorites));
  };

  const handleShare = async (title: string, text: string) => {
    if (navigator.share) {
      try {
        await navigator.share({ title, text, url: window.location.href });
      } catch (err) {
        console.error("Share failed:", err);
      }
    } else {
      alert("Le partage n'est pas supporté sur ce navigateur.");
    }
  };

  const updateNotificationPrefs = (key: keyof typeof notificationPrefs, value: boolean) => {
    const newPrefs = { ...notificationPrefs, [key]: value };
    setNotificationPrefs(newPrefs);
    localStorage.setItem('ndx_notification_prefs', JSON.stringify(newPrefs));
  };

  return (
    <div className="min-h-screen bg-brand-bg font-sans transition-colors duration-300">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-brand-surface/70 backdrop-blur-xl border-b border-brand-border">
        <div className="max-w-md mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 bg-brand-accent rounded-xl flex items-center justify-center text-white shadow-lg shadow-brand-accent/20">
              <Zap size={20} fill="currentColor" />
            </div>
            <h1 className="font-bold text-xl tracking-tight text-brand-text">Aha_TopUp</h1>
          </div>
          <div className="flex items-center gap-2">
            <button 
              onClick={() => setShowSettingsModal(true)}
              className="p-2 hover:bg-brand-bg rounded-full transition-colors text-brand-muted hover:text-brand-text"
              title="Paramètres"
            >
              <Settings size={20} />
            </button>
            <button 
              onClick={toggleDarkMode}
              className="p-2 hover:bg-brand-bg rounded-full transition-colors text-brand-muted hover:text-brand-text"
              title={darkMode ? "Passer au mode clair" : "Passer au mode sombre"}
            >
              {darkMode ? <Sun size={20} /> : <Moon size={20} />}
            </button>
            <button 
              onClick={() => {
                setShowNotificationCenter(!showNotificationCenter);
                setUnreadPromos(0);
              }}
              className="p-2 hover:bg-brand-bg rounded-full relative transition-colors"
            >
              {notificationsEnabled ? (
                <Bell size={20} className="text-brand-muted" />
              ) : (
                <BellOff size={20} className="text-brand-muted/50" />
              )}
              {unreadPromos > 0 && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border-2 border-brand-surface" />
              )}
            </button>
            {uiVisibility.balance && (
              <div className="px-3 py-1 bg-brand-accent-soft rounded-full border border-brand-accent-muted flex items-center gap-1.5">
                <Wallet size={14} className="text-brand-accent" />
                <span className="text-xs font-bold text-brand-text">{walletBalance} F</span>
              </div>
            )}
          </div>
        </div>

        <AnimatePresence>
          {showNotificationCenter && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="absolute top-16 left-0 right-0 bg-brand-surface border-b border-brand-border shadow-xl z-40 max-w-md mx-auto"
            >
              <div className="p-4 space-y-4">
                <div className="flex justify-between items-center">
                  <h3 className="font-bold">Notifications</h3>
                  {!notificationsEnabled && (
                    <button 
                      onClick={requestNotificationPermission}
                      className="text-xs font-bold text-brand-accent bg-brand-accent-soft px-2 py-1 rounded-lg"
                    >
                      Activer
                    </button>
                  )}
                </div>
                <div className="space-y-3">
                  {PROMOTIONS.slice(0, 2).map(promo => (
                    <div key={promo.id} className="flex gap-3 items-start p-2 hover:bg-brand-bg rounded-xl transition-colors cursor-pointer">
                      <div className="w-8 h-8 rounded-lg bg-brand-accent-soft flex items-center justify-center text-brand-accent shrink-0">
                        <Tag size={16} />
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-bold">{promo.title}</p>
                        <p className="text-xs text-brand-muted line-clamp-1">{promo.description}</p>
                      </div>
                    </div>
                  ))}
                  <button 
                    onClick={() => {
                      setActiveTab('promos');
                      setShowNotificationCenter(false);
                    }}
                    className="w-full py-2 text-xs font-bold text-brand-muted hover:text-brand-text transition-colors"
                  >
                    Voir toutes les promotions
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <main className="max-w-md mx-auto px-4 py-8 pb-24">
        <AnimatePresence mode="wait">
          {activeTab === 'history' ? (
            <motion.div
              key="history"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-6"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold">Historique</h2>
              </div>

              {history.length === 0 ? (
                <div className="py-12 text-center space-y-4">
                  <div className="w-16 h-16 bg-brand-surface rounded-full flex items-center justify-center mx-auto text-brand-muted">
                    <History size={32} />
                  </div>
                  <p className="text-brand-muted">Aucun achat récent.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {history.map((item) => (
                    <div key={item.id} className="p-4 bg-brand-surface rounded-2xl border border-brand-border shadow-sm space-y-2">
                      <div className="flex justify-between items-start">
                        <div className="flex items-center gap-2">
                          <img src={NETWORKS[item.network].logo} alt={item.network} className="w-5 h-5 object-contain" />
                          <span className="font-bold">{item.plan.volume}</span>
                        </div>
                        <span className="text-[10px] font-mono text-brand-muted">{item.id}</span>
                      </div>
                      <div className="flex justify-between items-end">
                        <div className="text-xs text-brand-muted">
                          <p>+227 {item.phone}</p>
                          <p>{new Date(item.date).toLocaleDateString()}</p>
                        </div>
                        <div className="font-bold text-brand-accent">{item.plan.price} FCFA</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          ) : activeTab === 'orders' ? (
            <motion.div
              key="orders"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-6"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold">Mes Commandes</h2>
              </div>

              {pendingOrders.length === 0 ? (
                <div className="py-12 text-center space-y-4">
                  <div className="w-16 h-16 bg-brand-bg rounded-full flex items-center justify-center mx-auto text-brand-muted">
                    <Package size={32} />
                  </div>
                  <p className="text-brand-muted">Aucune commande en cours.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {pendingOrders.map((item) => (
                    <div key={item.id} className="p-4 bg-brand-surface rounded-2xl border border-brand-accent-muted shadow-sm space-y-3 relative overflow-hidden">
                      <div className="absolute top-0 left-0 w-1 h-full bg-brand-accent" />
                      <div className="flex justify-between items-start">
                        <div className="flex items-center gap-2">
                          <img src={NETWORKS[item.network].logo} alt={item.network} className="w-5 h-5 object-contain" />
                          <span className="font-bold">{item.plan.volume}</span>
                        </div>
                        <div className="flex items-center gap-1.5 px-2 py-1 bg-brand-accent-soft rounded-lg">
                          <div className="w-1.5 h-1.5 bg-brand-accent rounded-full animate-pulse" />
                          <span className="text-[10px] font-bold text-brand-accent uppercase">{item.status}</span>
                        </div>
                      </div>
                      <div className="flex justify-between items-end">
                        <div className="text-xs text-brand-muted">
                          <p className="font-bold text-brand-text">+227 {item.phone}</p>
                          <p className="text-[10px]">{item.id}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-[10px] text-brand-muted mb-1">Total</p>
                          <div className="font-bold text-brand-accent">{item.plan.price} FCFA</div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          ) : activeTab === 'wallet' ? (
            <motion.div
              key="wallet"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-6"
            >
              <h2 className="text-2xl font-bold">Mon Portefeuille</h2>
              
              <div className="bg-brand-accent p-8 rounded-[2rem] text-white shadow-2xl shadow-brand-accent/20 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-48 h-48 bg-white/10 rounded-full -mr-24 -mt-24 blur-3xl" />
                <div className="absolute bottom-0 left-0 w-32 h-32 bg-white/10 rounded-full -ml-16 -mb-16 blur-2xl" />
                <div className="relative z-10 space-y-1">
                  <p className="text-white/80 text-xs font-bold uppercase tracking-wider">Solde disponible</p>
                  <h3 className="text-4xl font-bold tracking-tight">{walletBalance} <span className="text-lg font-medium opacity-80">FCFA</span></h3>
                </div>
                <div className="mt-8 flex gap-3 relative z-10">
                  <button 
                    onClick={() => setShowTopUp(true)}
                    className="flex-1 py-3.5 bg-white text-brand-accent rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-brand-accent-soft transition-all active:scale-[0.98]"
                  >
                    <Plus size={18} />
                    Recharger
                  </button>
                  <button 
                    onClick={() => setShowSettingsModal(true)}
                    className="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center hover:bg-white/30 transition-all active:scale-[0.98] backdrop-blur-sm"
                  >
                    <Settings size={20} />
                  </button>
                </div>
              </div>

              <AnimatePresence>
                {showTopUp && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="overflow-hidden"
                  >
                    <form onSubmit={handleTopUp} className="bg-brand-surface p-6 rounded-3xl border border-brand-border shadow-sm space-y-6">
                      <div className="flex items-center justify-between">
                        <h4 className="font-bold">Recharger mon compte</h4>
                        {paymentStatus === 'pending' && (
                          <div className="flex items-center gap-2 text-brand-accent">
                            <div className="w-2 h-2 bg-brand-accent rounded-full animate-ping" />
                            <span className="text-[10px] font-bold uppercase tracking-wider">Traitement...</span>
                          </div>
                        )}
                        {paymentStatus === 'completed' && (
                          <div className="flex items-center gap-2 text-brand-accent">
                            <CheckCircle2 size={14} />
                            <span className="text-[10px] font-bold uppercase tracking-wider">Succès</span>
                          </div>
                        )}
                      </div>

                      <div className="space-y-6">
                        <div className="space-y-4">
                          <label className="block space-y-2">
                            <span className="text-sm text-brand-muted font-medium">Montant (FCFA)</span>
                            <input 
                              type="number" 
                              required
                              placeholder="Ex: 1000"
                              value={topUpAmount}
                              onChange={(e) => setTopUpAmount(e.target.value)}
                              className="w-full p-4 bg-brand-bg border border-brand-border rounded-2xl focus:ring-2 focus:ring-brand-accent outline-none font-bold text-lg"
                            />
                          </label>
                          <div className="grid grid-cols-3 gap-2">
                            {[500, 1000, 2000, 5000, 10000].map(amt => (
                              <button 
                                key={amt}
                                type="button"
                                onClick={() => setTopUpAmount(amt.toString())}
                                className={cn(
                                  "py-2 rounded-xl text-sm font-bold transition-all",
                                  topUpAmount === amt.toString() 
                                    ? "bg-brand-accent text-white shadow-lg shadow-brand-accent/20" 
                                    : "bg-brand-bg text-brand-muted hover:bg-brand-accent-soft hover:text-brand-accent"
                                )}
                              >
                                {amt} F
                              </button>
                            ))}
                          </div>
                        </div>

                        <div className="space-y-3">
                          <span className="text-sm text-brand-muted font-medium">Mode de paiement</span>
                          <div className="grid grid-cols-1 gap-2">
                            {PAYMENT_METHODS.map((method) => (
                              <button
                                key={method.id}
                                type="button"
                                onClick={() => setTopUpPaymentMethod(method.id)}
                                className={cn(
                                  "flex items-center justify-between p-4 rounded-2xl border transition-all text-left",
                                  topUpPaymentMethod === method.id
                                    ? "border-brand-accent bg-brand-accent-soft ring-2 ring-brand-accent/10"
                                    : "border-brand-border bg-brand-bg hover:border-brand-accent/30"
                                )}
                              >
                                <div className="flex items-center gap-3">
                                  <div className="w-10 h-10 bg-white rounded-xl p-2 border border-brand-border flex items-center justify-center">
                                    <img src={method.logo} alt="" className="w-full h-full object-contain" />
                                  </div>
                                  <span className="font-bold text-sm">{method.name}</span>
                                </div>
                                {topUpPaymentMethod === method.id && (
                                  <CheckCircle2 size={20} className="text-brand-accent" />
                                )}
                              </button>
                            ))}
                          </div>
                        </div>

                        <div className="flex gap-3 pt-2">
                          <button 
                            type="button"
                            onClick={() => {
                              setShowTopUp(false);
                              setPaymentStatus('idle');
                            }}
                            className="flex-1 py-4 bg-brand-bg text-brand-muted rounded-2xl font-bold hover:bg-brand-border transition-colors"
                          >
                            Annuler
                          </button>
                          <button 
                            type="submit"
                            disabled={isLoading || !topUpAmount || !topUpPaymentMethod}
                            className="flex-[2] py-4 bg-brand-accent text-white rounded-2xl font-bold disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-brand-accent/20 active:scale-[0.98] transition-all"
                          >
                            {isLoading ? (
                              <div className="flex items-center justify-center gap-2">
                                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                <span>Traitement...</span>
                              </div>
                            ) : 'Recharger maintenant'}
                          </button>
                        </div>
                      </div>
                    </form>
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="space-y-4">
                <h4 className="font-bold text-brand-text">Pourquoi utiliser le portefeuille ?</h4>
                <div className="grid gap-3">
                  <div className="p-4 bg-brand-surface rounded-2xl border border-brand-border flex gap-4">
                    <div className="w-10 h-10 bg-blue-50 dark:bg-blue-900/20 rounded-xl flex items-center justify-center text-blue-600 dark:text-blue-400 shrink-0">
                      <Zap size={20} />
                    </div>
                    <div>
                      <p className="font-bold text-sm">Achat Instantané</p>
                      <p className="text-xs text-brand-muted">Plus besoin de valider par USSD à chaque achat.</p>
                    </div>
                  </div>
                  <div className="p-4 bg-brand-surface rounded-2xl border border-brand-border flex gap-4">
                    <div className="w-10 h-10 bg-amber-50 dark:bg-amber-900/20 rounded-xl flex items-center justify-center text-amber-600 dark:text-amber-400 shrink-0">
                      <Coins size={20} />
                    </div>
                    <div>
                      <p className="font-bold text-sm">Bonus Fidélité</p>
                      <p className="text-xs text-brand-muted">Gagnez des points à chaque recharge de votre portefeuille.</p>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          ) : activeTab === 'locations' ? (
            <motion.div
              key="locations"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-6"
            >
              <h2 className="text-2xl font-bold">Nos Agences & Locaux</h2>
              <p className="text-brand-muted">Trouvez les points de vente et agences officielles des opérateurs au Niger.</p>
              
              <div className="space-y-4">
                {OPERATOR_LOCATIONS.map((loc, idx) => (
                  <div key={idx} className="p-4 bg-brand-surface rounded-2xl border border-brand-border shadow-sm flex gap-4">
                    <div className="w-12 h-12 bg-brand-bg rounded-xl flex items-center justify-center text-brand-accent shrink-0">
                      <MapPin size={24} />
                    </div>
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-bold">{loc.operator}</span>
                        <span className="text-[10px] px-2 py-0.5 bg-brand-bg rounded-full text-brand-muted uppercase font-bold">
                          {loc.type}
                        </span>
                      </div>
                      <p className="text-sm font-medium">{loc.address}</p>
                      <p className="text-xs text-brand-muted">{loc.city}, Niger</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="p-6 bg-brand-surface rounded-3xl border border-brand-border space-y-4">
                <h4 className="font-bold">Besoin d'aide ?</h4>
                <p className="text-sm text-brand-muted">Nos conseillers sont disponibles dans toutes les agences pour vous accompagner.</p>
                <button className="w-full py-3 bg-brand-bg hover:bg-brand-border rounded-xl font-bold transition-colors">
                  Contacter le support
                </button>
              </div>
            </motion.div>
          ) : activeTab === 'promos' ? (
            <motion.div
              key="promos"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-6"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold">Promotions</h2>
                {!notificationsEnabled && (
                  <button 
                    onClick={requestNotificationPermission}
                    className="flex items-center gap-2 text-xs font-bold text-brand-accent bg-brand-accent-soft px-3 py-1.5 rounded-full border border-brand-accent-muted"
                  >
                    <Bell size={14} />
                    M'alerter
                  </button>
                )}
              </div>

              <div className="space-y-4">
                {PROMOTIONS.map((promo) => (
                  <div key={promo.id} className="bg-brand-surface rounded-3xl border border-brand-border overflow-hidden shadow-sm">
                    <div className="p-6 space-y-4">
                      <div className="flex justify-between items-start">
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 rounded-2xl bg-brand-bg flex items-center justify-center p-2 border border-brand-border">
                            <img src={NETWORKS[promo.network].logo} alt={promo.network} className="w-full h-full object-contain" />
                          </div>
                          <div>
                            <h3 className="font-bold text-lg">{promo.title}</h3>
                            <p className="text-xs text-brand-muted">Expire le {new Date(promo.expiry).toLocaleDateString()}</p>
                          </div>
                        </div>
                        <div className="w-10 h-10 rounded-full bg-brand-accent-soft flex items-center justify-center text-brand-accent">
                          <Gift size={20} />
                        </div>
                      </div>
                      <p className="text-brand-muted text-sm leading-relaxed">
                        {promo.description}
                      </p>
                      {promo.code && (
                        <div className="p-3 bg-brand-bg rounded-xl border border-dashed border-brand-border flex justify-between items-center">
                          <span className="text-xs font-bold text-brand-muted uppercase">Code Promo</span>
                          <span className="font-mono font-bold text-brand-accent">{promo.code}</span>
                        </div>
                      )}
                      <button 
                        onClick={() => {
                          setSelectedNetwork(promo.network);
                          setActiveTab('buy');
                          setStep('plans');
                        }}
                        className="w-full py-3 bg-brand-accent text-white rounded-xl font-bold shadow-lg shadow-brand-accent/20 hover:opacity-90 transition-all"
                      >
                        Profiter de l'offre
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="p-6 bg-brand-accent-soft rounded-3xl border border-brand-accent-muted text-center space-y-3">
                <p className="text-sm text-brand-text font-medium">
                  Voulez-vous tester les notifications push ?
                </p>
                <button 
                  onClick={simulatePromoNotification}
                  className="px-6 py-2 bg-brand-surface text-brand-accent rounded-full text-xs font-bold border border-brand-accent-muted shadow-sm"
                >
                  Simuler une alerte
                </button>
              </div>
            </motion.div>
          ) : (
            <div className="contents">
              {step === 'network' && (
                <motion.div
                  key="network"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="space-y-8"
                >
                  {/* Featured Promotions Section */}
                  {uiVisibility.promotions && (
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <h2 className="text-xl font-bold">Offres Spéciales</h2>
                        <button 
                          onClick={() => setActiveTab('promos')}
                          className="text-xs font-bold text-brand-accent flex items-center gap-1"
                        >
                          Voir tout <ChevronRight size={14} />
                        </button>
                      </div>
                      <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-hide -mx-4 px-4">
                        {PROMOTIONS.map((promo) => (
                          <div 
                            key={promo.id}
                            onClick={() => {
                              setSelectedNetwork(promo.network);
                              setStep('plans');
                            }}
                            className="min-w-[280px] p-4 bg-brand-accent rounded-3xl text-white space-y-3 relative overflow-hidden cursor-pointer group"
                          >
                            <div className="absolute top-0 right-0 w-24 h-24 bg-white/10 rounded-full -mr-12 -mt-12 blur-2xl group-hover:scale-110 transition-transform" />
                            <div className="flex justify-between items-start relative z-10">
                              <div className="w-10 h-10 bg-brand-surface rounded-xl p-1.5">
                                <img src={NETWORKS[promo.network].logo} alt="" className="w-full h-full object-contain" />
                              </div>
                              <div className="bg-white/20 px-2 py-1 rounded-lg text-[10px] font-bold uppercase">
                                Promo
                              </div>
                            </div>
                            <div className="relative z-10">
                              <h3 className="font-bold line-clamp-1">{promo.title}</h3>
                              <p className="text-xs text-white/80 line-clamp-2 mt-1">{promo.description}</p>
                            </div>
                            <div className="flex items-center gap-1 text-[10px] font-bold text-white/90 mt-2">
                              Cliquez pour profiter <ChevronRight size={12} />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Favorites Section */}
                  {uiVisibility.favorites && favorites.length > 0 && (
                    <div className="space-y-4">
                      <h2 className="text-xl font-bold">Mes Favoris</h2>
                      <div className="grid gap-3">
                        {favorites.map(planId => {
                          // Find plan and network
                          let foundPlan: DataPlan | null = null;
                          let foundNetwork: Network | null = null;
                          for (const net in DATA_PLANS) {
                            const plan = DATA_PLANS[net as Network].find(p => p.id === planId);
                            if (plan) {
                              foundPlan = plan;
                              foundNetwork = net as Network;
                              break;
                            }
                          }
                          if (!foundPlan || !foundNetwork) return null;
                          
                          return (
                            <div 
                              key={planId}
                              className="p-4 bg-brand-surface rounded-2xl border border-brand-border flex items-center justify-between group hover:border-brand-accent transition-all cursor-pointer"
                              onClick={() => {
                                setSelectedNetwork(foundNetwork!);
                                setSelectedPlan(foundPlan!);
                                setStep('checkout');
                              }}
                            >
                              <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-brand-bg rounded-xl p-2 border border-brand-border">
                                  <img src={NETWORKS[foundNetwork].logo} alt="" className="w-full h-full object-contain" />
                                </div>
                                <div>
                                  <p className="font-bold text-sm">{foundPlan.volume} - {foundPlan.price}F</p>
                                  <p className="text-[10px] text-brand-muted uppercase font-bold">{foundNetwork} • {foundPlan.validity}</p>
                                </div>
                              </div>
                              <button 
                                onClick={(e) => {
                                  e.stopPropagation();
                                  toggleFavorite(planId);
                                }}
                                className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-full transition-colors"
                              >
                                <Heart size={18} fill="currentColor" />
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  <div className="space-y-4">
                    <h2 className="text-lg font-bold px-1">Tous les opérateurs</h2>
                    <div className="grid gap-3">
                      {(Object.keys(NETWORKS) as Network[]).map((key) => {
                        const network = NETWORKS[key];
                        return (
                          <button
                            key={key}
                            onClick={() => handleNetworkSelect(key)}
                            className="group relative flex items-center gap-4 p-4 bg-brand-surface rounded-2xl border border-brand-border shadow-sm hover:border-brand-accent/50 hover:shadow-md transition-all text-left overflow-hidden active:scale-[0.99]"
                          >
                            <div className="w-14 h-14 rounded-xl bg-brand-bg flex items-center justify-center overflow-hidden border border-brand-border group-hover:border-brand-accent/20 transition-colors">
                              <img 
                                src={network.logo} 
                                alt={network.name} 
                                className="w-10 h-10 object-contain group-hover:scale-110 transition-transform"
                                referrerPolicy="no-referrer"
                              />
                            </div>
                            <div className="flex-1">
                              <h3 className="font-bold text-base text-brand-text">{network.name}</h3>
                              <p className="text-xs text-brand-muted font-medium">
                                {network.type === 'telco' ? 'Forfaits internet 4G/4G+' : 'Transfert & Paiements'}
                              </p>
                            </div>
                            <div className="w-8 h-8 rounded-full bg-brand-bg flex items-center justify-center text-brand-muted group-hover:text-brand-accent group-hover:bg-brand-accent-soft transition-all">
                              <ChevronRight size={18} />
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="p-4 bg-brand-accent-soft rounded-2xl border border-brand-accent-muted flex gap-3">
                    <ShieldCheck className="text-brand-accent shrink-0" />
                    <p className="text-sm text-brand-text">
                      Transactions sécurisées et rechargement instantané 24h/24 et 7j/7.
                    </p>
                  </div>
                </motion.div>
              )}

              {step === 'plans' && selectedNetwork && (
                <motion.div
                  key="plans"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-6"
                >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <button 
                      onClick={handleBack}
                      className="p-2 hover:bg-brand-bg rounded-full transition-colors"
                    >
                      <ArrowLeft size={20} />
                    </button>
                    <div className="flex items-center gap-2">
                      <img 
                        src={NETWORKS[selectedNetwork].logo} 
                        alt={selectedNetwork} 
                        className="w-8 h-8 object-contain"
                        referrerPolicy="no-referrer"
                      />
                      <h2 className="text-xl font-bold">Forfaits {NETWORKS[selectedNetwork].name}</h2>
                    </div>
                  </div>
                  <button className="text-blue-600 dark:text-blue-400 text-sm font-medium hover:underline">
                    Bonus spécial ?
                  </button>
                </div>

                <div className="space-y-6">
                  {['Jour', 'Semaine', 'Mois', 'Transfert', 'Paiement'].map((category) => {
                    const categoryPlans = DATA_PLANS[selectedNetwork].filter(p => p.name === category);
                    if (categoryPlans.length === 0) return null;
                    
                    return (
                      <div key={category} className="space-y-3">
                        <h3 className="text-sm font-bold text-brand-muted uppercase tracking-wider px-1">
                          {category === 'Transfert' || category === 'Paiement' ? category : `Forfaits ${category}`}
                        </h3>
                        <div className="grid gap-2">
                          {categoryPlans.map((plan) => (
                            <div
                              key={plan.id}
                              className="flex items-center justify-between p-4 bg-brand-surface rounded-2xl border border-brand-border shadow-sm hover:border-brand-accent/30 transition-all text-left cursor-pointer group active:scale-[0.99]"
                            >
                              <div 
                                className="flex-1 flex items-center gap-3"
                                onClick={() => handlePlanSelect(plan)}
                              >
                                <div className="w-10 h-10 rounded-xl bg-brand-bg flex items-center justify-center text-brand-accent group-hover:bg-brand-accent-soft transition-colors">
                                  <Zap size={18} />
                                </div>
                                <div>
                                  <p className="font-bold text-sm text-brand-text">{plan.volume}</p>
                                  <p className="text-[10px] text-brand-muted font-bold uppercase">{plan.price}F • {plan.validity}</p>
                                </div>
                              </div>
                              <div className="flex items-center gap-2">
                                <button 
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    toggleFavorite(plan.id);
                                  }}
                                  className={cn(
                                    "p-2 rounded-xl transition-colors",
                                    favorites.includes(plan.id) ? "text-red-500 bg-red-50 dark:bg-red-900/20" : "text-brand-muted hover:bg-brand-bg"
                                  )}
                                >
                                  <Heart size={18} fill={favorites.includes(plan.id) ? "currentColor" : "none"} />
                                </button>
                                <div 
                                  onClick={() => handlePlanSelect(plan)}
                                  className="px-4 py-2 bg-brand-accent text-white text-xs font-bold rounded-xl shadow-lg shadow-brand-accent/20 hover:opacity-90 transition-all flex items-center gap-1"
                                >
                                  Choisir
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>

              <p className="text-[10px] text-brand-muted text-center italic px-4 pt-4">
                Nous déclinons toutes responsabilités si l'opérateur venait à modifier ces offres promotionnelles.
              </p>
            </motion.div>
          )}

          {step === 'checkout' && selectedNetwork && selectedPlan && (
            <motion.div
              key="checkout"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-6"
            >
              <div className="flex items-center gap-4">
                <button 
                  onClick={handleBack}
                  className="p-2 hover:bg-brand-bg rounded-full transition-colors"
                >
                  <ArrowLeft size={20} />
                </button>
                <h2 className="text-xl font-bold">Numéro à recharger</h2>
              </div>

              <form onSubmit={handleCheckoutSubmit} className="space-y-6">
                <div className="bg-brand-surface p-6 rounded-3xl border border-brand-border shadow-sm space-y-6">
                  <div className="flex items-center justify-between pb-4 border-b border-brand-border">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-brand-bg flex items-center justify-center border border-brand-border">
                        <Smartphone size={20} className="text-brand-accent" />
                      </div>
                      <div>
                        <p className="text-xs text-brand-muted uppercase font-bold tracking-wider">Forfait</p>
                        <p className="font-bold">{selectedPlan.volume} - {selectedPlan.name}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-brand-muted uppercase font-bold tracking-wider">Prix</p>
                      <p className="font-bold text-brand-accent">{selectedPlan.price} FCFA</p>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <label className="block space-y-2">
                      <span className="text-sm font-bold">Numéro de téléphone Niger</span>
                      <div className="relative">
                        <div className="absolute left-4 top-1/2 -translate-y-1/2 flex items-center gap-2 text-brand-muted border-r border-brand-border pr-3">
                          <img 
                            src="https://flagcdn.com/w40/ne.png" 
                            alt="Niger" 
                            className="w-5 h-3 object-cover rounded-sm"
                            referrerPolicy="no-referrer"
                          />
                          <span className="font-bold text-sm">+227</span>
                        </div>
                        <input
                          type="tel"
                          required
                          placeholder="80 00 00 00"
                          value={phoneNumber}
                          onChange={(e) => setPhoneNumber(e.target.value)}
                          className="w-full pl-24 pr-4 py-4 bg-brand-bg border border-brand-border rounded-2xl focus:ring-2 focus:ring-brand-accent focus:border-brand-accent outline-none transition-all font-mono text-lg tracking-widest"
                        />
                      </div>
                    </label>

                    <div className="p-4 bg-amber-50 dark:bg-amber-900/20 rounded-2xl border border-amber-100 dark:border-amber-800 flex gap-3">
                      <Phone className="text-amber-600 dark:text-amber-400 shrink-0" size={20} />
                      <p className="text-xs text-amber-800 dark:text-amber-300">
                        Assurez-vous que le numéro appartient au réseau <strong>{NETWORKS[selectedNetwork].name}</strong>.
                      </p>
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={phoneNumber.length < 8}
                  className="w-full py-4 bg-brand-accent hover:opacity-90 text-white rounded-2xl font-bold shadow-lg shadow-brand-accent/20 transition-all flex items-center justify-center gap-2"
                >
                  Vérifier les détails
                  <ChevronRight size={20} />
                </button>
              </form>
            </motion.div>
          )}

          {step === 'confirm' && selectedNetwork && selectedPlan && (
            <motion.div
              key="confirm"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-6"
            >
              <div className="flex items-center gap-4">
                <button 
                  onClick={handleBack}
                  className="p-2 hover:bg-brand-bg rounded-full transition-colors"
                >
                  <ArrowLeft size={20} />
                </button>
                <h2 className="text-xl font-bold">Confirmation</h2>
              </div>

              <div className="bg-brand-surface p-6 rounded-3xl border border-brand-border shadow-sm space-y-6">
                <div className="text-center space-y-2 pb-4 border-b border-brand-border">
                  <div className="w-16 h-16 bg-brand-accent-soft rounded-full flex items-center justify-center mx-auto mb-2">
                    <ShieldCheck size={32} className="text-brand-accent" />
                  </div>
                  <h3 className="font-bold text-lg">Vérifiez votre commande</h3>
                  <p className="text-sm text-brand-muted">Assurez-vous que toutes les informations sont correctes avant de payer.</p>
                </div>

                <div className="space-y-4">
                  <div className="flex justify-between items-center p-3 bg-brand-bg rounded-xl">
                    <span className="text-sm text-brand-muted font-medium">Opérateur</span>
                    <div className="flex items-center gap-2">
                      <img src={NETWORKS[selectedNetwork].logo} alt="" className="w-5 h-5 object-contain" referrerPolicy="no-referrer" />
                      <span className="font-bold">{NETWORKS[selectedNetwork].name}</span>
                    </div>
                  </div>

                  <div className="flex justify-between items-center p-3 bg-brand-bg rounded-xl">
                    <span className="text-sm text-brand-muted font-medium">Forfait</span>
                    <span className="font-bold">{selectedPlan.volume} ({selectedPlan.name})</span>
                  </div>

                  <div className="flex justify-between items-center p-3 bg-brand-bg rounded-xl">
                    <span className="text-sm text-brand-muted font-medium">Numéro</span>
                    <span className="font-bold text-lg tracking-wider">+227 {phoneNumber}</span>
                  </div>

                  <div className="flex justify-between items-center p-3 bg-brand-accent-soft rounded-xl border border-brand-accent-muted">
                    <span className="text-sm text-brand-text font-bold">Total à payer</span>
                    <span className="font-black text-xl text-brand-accent">{selectedPlan.price} FCFA</span>
                  </div>
                </div>
              </div>

              <button
                onClick={handleConfirmSubmit}
                className="w-full py-4 bg-brand-accent hover:opacity-90 text-white rounded-2xl font-bold shadow-lg shadow-brand-accent/20 transition-all flex items-center justify-center gap-2"
              >
                Confirmer et choisir le paiement
                <ChevronRight size={20} />
              </button>
            </motion.div>
          )}

          {step === 'payment' && selectedNetwork && selectedPlan && (
            <motion.div
              key="payment"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-6"
            >
              <div className="flex items-center gap-4">
                <button 
                  onClick={handleBack}
                  className="p-2 hover:bg-brand-bg rounded-full transition-colors"
                >
                  <ArrowLeft size={20} />
                </button>
                <h2 className="text-xl font-bold">Mode de paiement</h2>
              </div>

              <form onSubmit={handlePaymentSubmit} className="space-y-6">
                <div className="grid gap-3">
                  <button
                    type="button"
                    onClick={handlePayWithWallet}
                    disabled={walletBalance < selectedPlan.price || isLoading}
                    className={cn(
                      "flex items-center gap-4 p-4 bg-brand-accent-soft rounded-2xl border transition-all text-left",
                      walletBalance >= selectedPlan.price ? "border-brand-accent/20 hover:border-brand-accent" : "opacity-50 grayscale cursor-not-allowed"
                    )}
                  >
                    <div className="w-12 h-12 rounded-xl bg-brand-surface flex items-center justify-center p-2 border border-brand-accent-muted">
                      <Wallet className="text-brand-accent" size={24} />
                    </div>
                    <div className="flex-1">
                      <p className="font-bold">Mon Portefeuille</p>
                      <p className="text-xs text-brand-accent font-medium">Solde: {walletBalance} FCFA</p>
                    </div>
                    {walletBalance < selectedPlan.price && (
                      <span className="text-[10px] font-bold text-red-500 uppercase">Solde insuffisant</span>
                    )}
                  </button>

                  <div className="relative py-2">
                    <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-brand-border"></div></div>
                    <div className="relative flex justify-center text-xs uppercase"><span className="bg-brand-bg px-2 text-brand-muted font-bold">Ou payer via</span></div>
                  </div>

                  {PAYMENT_METHODS.map((method) => (
                    <button
                      key={method.id}
                      type="button"
                      onClick={() => {
                        setSelectedPaymentMethod(method.id);
                        if (paymentNumber === '') setPaymentNumber(phoneNumber);
                      }}
                      className={cn(
                        "flex items-center gap-4 p-4 bg-brand-surface rounded-2xl border transition-all text-left",
                        selectedPaymentMethod === method.id 
                        ? "border-brand-accent ring-2 ring-brand-accent/20" 
                        : "border-brand-border hover:border-brand-muted"
                      )}
                    >
                      <div className="w-12 h-12 rounded-xl bg-brand-bg flex items-center justify-center p-2 border border-brand-border">
                        <img 
                          src={method.logo} 
                          alt={method.name} 
                          className="w-full h-full object-contain"
                          referrerPolicy="no-referrer"
                        />
                      </div>
                      <div className="flex-1">
                        <p className="font-bold">{method.name}</p>
                        <p className="text-xs text-brand-muted">Paiement mobile sécurisé</p>
                      </div>
                      {selectedPaymentMethod === method.id && (
                        <CheckCircle2 className="text-brand-accent" size={20} />
                      )}
                    </button>
                  ))}
                </div>

                {selectedPaymentMethod && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    className="bg-brand-surface p-6 rounded-3xl border border-brand-border shadow-sm space-y-4"
                  >
                    <label className="block space-y-2">
                      <span className="text-sm font-bold">Numéro de compte {PAYMENT_METHODS.find(m => m.id === selectedPaymentMethod)?.name}</span>
                      <div className="relative">
                        <div className="absolute left-4 top-1/2 -translate-y-1/2 flex items-center gap-2 text-brand-muted border-r border-brand-border pr-3">
                          <span className="font-bold text-sm">+227</span>
                        </div>
                        <input
                          type="tel"
                          required
                          placeholder="80 00 00 00"
                          value={paymentNumber}
                          onChange={(e) => setPaymentNumber(e.target.value)}
                          className="w-full pl-16 pr-4 py-4 bg-brand-bg border border-brand-border rounded-2xl focus:ring-2 focus:ring-brand-accent focus:border-brand-accent outline-none transition-all font-mono text-lg tracking-widest"
                        />
                      </div>
                    </label>
                  </motion.div>
                )}

                <div className="space-y-4">
                  <div className="flex justify-between items-center px-2">
                    <span className="text-brand-muted">Total à payer</span>
                    <span className="text-2xl font-bold text-brand-accent">{selectedPlan.price} FCFA</span>
                  </div>
                  
                  <button
                    type="submit"
                    disabled={isLoading || !selectedPaymentMethod || paymentNumber.length < 8}
                    className={cn(
                      "w-full py-4 rounded-2xl font-bold text-white shadow-lg transition-all flex items-center justify-center gap-2",
                      isLoading 
                        ? "bg-brand-accent/50 cursor-not-allowed" 
                        : "bg-brand-accent hover:opacity-90 active:scale-[0.98] shadow-brand-accent/20"
                    )}
                  >
                    {isLoading ? (
                      <>
                        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        {paymentStatus === 'pending' ? 'Attente de validation...' : 'Vérification...'}
                      </>
                    ) : (
                      <>
                        <ShieldCheck size={20} />
                        Confirmer le paiement
                      </>
                    )}
                  </button>

                  {isLoading && paymentStatus === 'pending' && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-2xl border border-blue-100 dark:border-blue-800 text-center"
                    >
                      <p className="text-sm text-brand-text dark:text-blue-300 font-medium">
                        Un message de confirmation a été envoyé sur votre téléphone. Veuillez saisir votre code PIN pour valider.
                      </p>
                    </motion.div>
                  )}
                </div>
              </form>
            </motion.div>
          )}

          {step === 'success' && selectedPlan && (
            <motion.div
              key="success"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center space-y-8 py-12"
            >
              <div className="relative inline-block">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', damping: 12, stiffness: 200, delay: 0.2 }}
                  className="w-24 h-24 bg-brand-accent-soft rounded-full flex items-center justify-center text-brand-accent mx-auto"
                >
                  <CheckCircle2 size={48} />
                </motion.div>
                <div className="absolute -top-2 -right-2 w-8 h-8 bg-brand-surface rounded-full shadow-md flex items-center justify-center border border-brand-border">
                  <Zap size={16} className="text-amber-500" fill="currentColor" />
                </div>
              </div>

              <div className="space-y-2">
                <h2 className="text-3xl font-bold">Achat Réussi !</h2>
                <p className="text-brand-muted">
                  Le forfait de <strong>{selectedPlan.volume}</strong> a été activé avec succès sur le numéro <strong>+227 {phoneNumber}</strong>.
                </p>
              </div>

              <div className="bg-brand-surface p-6 rounded-3xl border border-brand-border shadow-sm text-left space-y-4">
                <div className="flex justify-between text-sm">
                  <span className="text-brand-muted">Référence</span>
                  <span className="font-mono font-bold">#NDX-{Math.random().toString(36).substring(7).toUpperCase()}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-brand-muted">Date</span>
                  <span className="font-bold">{new Date().toLocaleString('fr-FR')}</span>
                </div>
                <div className="pt-4 border-t border-brand-border flex justify-between items-center">
                  <span className="font-bold">Total Payé</span>
                  <span className="text-xl font-bold text-brand-accent">{selectedPlan.price} FCFA</span>
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => handleShare("Achat Réussi", `Je viens d'acheter un forfait ${selectedPlan.volume} sur Aha_TopUp !`)}
                  className="flex-1 py-4 bg-brand-bg border border-brand-border rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-brand-border transition-colors"
                >
                  <Share2 size={20} />
                  Partager
                </button>
                <button
                  onClick={reset}
                  className="flex-[2] py-4 bg-brand-text text-brand-bg rounded-2xl font-bold hover:opacity-90 transition-all"
                >
                  Retour à l'accueil
                </button>
              </div>
            </motion.div>
          )}
        </div>
      )}
    </AnimatePresence>
  </main>

      {/* Settings Modal */}
      <AnimatePresence>
        {showSettingsModal && (
          <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowSettingsModal(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-md bg-brand-surface rounded-[2.5rem] p-8 shadow-2xl space-y-8 overflow-hidden border border-brand-border"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-brand-accent-soft rounded-2xl flex items-center justify-center text-brand-accent">
                    <Settings size={24} />
                  </div>
                  <h3 className="text-xl font-bold">Paramètres</h3>
                </div>
                <button 
                  onClick={() => setShowSettingsModal(false)}
                  className="p-2 hover:bg-brand-bg rounded-full transition-colors text-brand-muted"
                >
                  <Plus size={24} className="rotate-45" />
                </button>
              </div>

              <div className="space-y-6">
                <div className="space-y-4">
                  <div className="flex items-center gap-2 px-1">
                    <Bell size={18} className="text-brand-accent" />
                    <h4 className="font-bold text-sm uppercase tracking-wider text-brand-muted">Notifications</h4>
                  </div>
                  <div className="bg-brand-bg rounded-3xl p-6 space-y-5 border border-brand-border">
                    {(['AIRTEL', 'MOOV', 'ZAMANI', 'MYNITA', 'AMANATA'] as Network[]).map(net => (
                      <label key={net} className="flex items-center justify-between cursor-pointer group">
                        <div className="flex items-center gap-3">
                          <img src={NETWORKS[net].logo} alt="" className="w-6 h-6 object-contain" />
                          <span className="text-sm font-bold">Offres {NETWORKS[net].name}</span>
                        </div>
                        <div 
                          onClick={() => updateNotificationPrefs(net, !notificationPrefs[net])}
                          className={cn(
                            "w-11 h-6 rounded-full transition-all relative",
                            notificationPrefs[net] ? "bg-brand-accent" : "bg-brand-border"
                          )}
                        >
                          <div className={cn(
                            "absolute top-1 w-4 h-4 bg-white rounded-full transition-all shadow-sm",
                            notificationPrefs[net] ? "left-6" : "left-1"
                          )} />
                        </div>
                      </label>
                    ))}
                    <div className="h-px bg-brand-border mx-2" />
                    <label className="flex items-center justify-between cursor-pointer group">
                      <div className="flex items-center gap-3">
                        <div className="w-6 h-6 bg-brand-accent-soft rounded-lg flex items-center justify-center text-brand-accent">
                          <Tag size={14} />
                        </div>
                        <span className="text-sm font-bold">Promotions générales</span>
                      </div>
                      <div 
                        onClick={() => updateNotificationPrefs('promos', !notificationPrefs.promos)}
                        className={cn(
                          "w-11 h-6 rounded-full transition-all relative",
                          notificationPrefs.promos ? "bg-brand-accent" : "bg-brand-border"
                        )}
                      >
                        <div className={cn(
                          "absolute top-1 w-4 h-4 bg-white rounded-full transition-all shadow-sm",
                          notificationPrefs.promos ? "left-6" : "left-1"
                        )} />
                      </div>
                    </label>
                    <label className="flex items-center justify-between cursor-pointer group">
                      <div className="flex items-center gap-3">
                        <div className="w-6 h-6 bg-blue-100 dark:bg-blue-900/50 rounded-lg flex items-center justify-center text-blue-600 dark:text-blue-400">
                          <Zap size={14} />
                        </div>
                        <span className="text-sm font-bold">Actualités Aha_TopUp</span>
                      </div>
                      <div 
                        onClick={() => updateNotificationPrefs('news', !notificationPrefs.news)}
                        className={cn(
                          "w-11 h-6 rounded-full transition-all relative",
                          notificationPrefs.news ? "bg-brand-accent" : "bg-brand-border"
                        )}
                      >
                        <div className={cn(
                          "absolute top-1 w-4 h-4 bg-white rounded-full transition-all shadow-sm",
                          notificationPrefs.news ? "left-6" : "left-1"
                        )} />
                      </div>
                    </label>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center gap-2 px-1">
                    <Settings size={18} className="text-brand-accent" />
                    <h4 className="font-bold text-sm uppercase tracking-wider text-brand-muted">Personnalisation</h4>
                  </div>
                  <div className="bg-brand-bg rounded-3xl p-6 space-y-6 border border-brand-border">
                    <div className="space-y-3">
                      <p className="text-sm font-bold">Couleur du thème</p>
                      <div className="flex gap-3">
                        {Object.keys(themeColors).map((color) => (
                          <button
                            key={color}
                            onClick={() => setThemeColor(color as any)}
                            className={cn(
                              "w-8 h-8 rounded-full border-2 transition-all",
                              themeColor === color ? "border-brand-text scale-110" : "border-transparent"
                            )}
                            style={{ backgroundColor: themeColors[color as keyof typeof themeColors].main }}
                          />
                        ))}
                      </div>
                    </div>
                    
                    <div className="h-px bg-brand-border" />
                    
                    <div className="space-y-4">
                      <p className="text-sm font-bold">Affichage de l'interface</p>
                      {[
                        { id: 'balance', label: 'Afficher le solde', icon: Wallet },
                        { id: 'promotions', label: 'Afficher les promotions', icon: Tag },
                        { id: 'favorites', label: 'Afficher les favoris', icon: Heart },
                        { id: 'history', label: 'Afficher l\'historique', icon: History },
                        { id: 'locations', label: 'Afficher les agences', icon: MapPin },
                      ].map((item) => (
                        <label key={item.id} className="flex items-center justify-between cursor-pointer group">
                          <div className="flex items-center gap-3">
                            <div className="w-6 h-6 bg-brand-surface rounded-lg flex items-center justify-center text-brand-muted">
                              <item.icon size={14} />
                            </div>
                            <span className="text-sm font-medium">{item.label}</span>
                          </div>
                          <div 
                            onClick={() => setUiVisibility(prev => ({ ...prev, [item.id]: !prev[item.id as keyof typeof uiVisibility] }))}
                            className={cn(
                              "w-11 h-6 rounded-full transition-all relative",
                              uiVisibility[item.id as keyof typeof uiVisibility] ? "bg-brand-accent" : "bg-brand-border"
                            )}
                          >
                            <div className={cn(
                              "absolute top-1 w-4 h-4 bg-white rounded-full transition-all shadow-sm",
                              uiVisibility[item.id as keyof typeof uiVisibility] ? "left-6" : "left-1"
                            )} />
                          </div>
                        </label>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center gap-2 px-1">
                    <User size={18} className="text-brand-accent" />
                    <h4 className="font-bold text-sm uppercase tracking-wider text-brand-muted">Compte</h4>
                  </div>
                  <button className="w-full flex items-center justify-between p-5 bg-brand-bg rounded-3xl border border-brand-border hover:border-brand-accent/30 transition-all group">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-brand-surface rounded-xl flex items-center justify-center text-brand-muted group-hover:text-brand-accent transition-colors">
                        <Smartphone size={20} />
                      </div>
                      <div className="text-left">
                        <p className="text-sm font-bold">Mon Numéro</p>
                        <p className="text-xs text-brand-muted">+227 -- -- -- --</p>
                      </div>
                    </div>
                    <ChevronRight size={18} className="text-brand-muted" />
                  </button>
                </div>
              </div>

              <button 
                onClick={() => setShowSettingsModal(false)}
                className="w-full py-4 bg-brand-text text-brand-bg rounded-2xl font-bold shadow-xl active:scale-[0.98] transition-all"
              >
                Enregistrer les modifications
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Exit Confirmation Modal */}
      <AnimatePresence>
        {showExitConfirm && (
          <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowExitConfirm(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-sm bg-brand-surface rounded-[2.5rem] p-8 shadow-2xl space-y-6 overflow-hidden border border-brand-border"
            >
              <div className="w-16 h-16 bg-amber-50 dark:bg-amber-900/30 rounded-3xl flex items-center justify-center text-amber-500 mx-auto">
                <Bell size={32} />
              </div>
              <div className="text-center space-y-2">
                <h3 className="text-xl font-bold">Quitter l'achat ?</h3>
                <p className="text-brand-muted text-sm">
                  Votre processus d'achat est en cours. Si vous quittez maintenant, vos sélections seront perdues.
                </p>
              </div>
              <div className="flex flex-col gap-3 pt-2">
                <button 
                  onClick={confirmExit}
                  className="w-full py-4 bg-red-50 dark:bg-red-900/10 text-red-600 dark:text-red-400 rounded-2xl font-bold hover:bg-red-100 dark:hover:bg-red-900/20 transition-colors"
                >
                  Oui, abandonner
                </button>
                <button 
                  onClick={() => setShowExitConfirm(false)}
                  className="w-full py-4 bg-brand-text text-brand-bg rounded-2xl font-bold shadow-lg"
                >
                  Continuer l'achat
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-brand-surface/80 backdrop-blur-xl border-t border-brand-border px-6 py-3 flex justify-around items-center max-w-md mx-auto z-50">
        <button 
          onClick={() => handleTabChange('buy')} 
          className={cn("flex flex-col items-center gap-1.5 transition-all active:scale-90", activeTab === 'buy' ? "text-brand-accent" : "text-brand-muted")}
        >
          <div className={cn("p-1.5 rounded-xl transition-colors", activeTab === 'buy' ? "bg-brand-accent-soft" : "bg-transparent")}>
            <Smartphone size={20} />
          </div>
          <span className="text-[10px] font-bold uppercase tracking-widest">Achat</span>
        </button>
        <button 
          onClick={() => handleTabChange('orders')}
          className={cn("flex flex-col items-center gap-1.5 transition-all active:scale-90", activeTab === 'orders' ? "text-brand-accent" : "text-brand-muted")}
        >
          <div className={cn("p-1.5 rounded-xl transition-colors relative", activeTab === 'orders' ? "bg-brand-accent-soft" : "bg-transparent")}>
            <Package size={20} />
            {pendingOrders.length > 0 && (
              <span className="absolute top-1 right-1 w-2 h-2 bg-brand-accent rounded-full border-2 border-brand-surface" />
            )}
          </div>
          <span className="text-[10px] font-bold uppercase tracking-widest">Suivi</span>
        </button>
        <button 
          onClick={() => handleTabChange('wallet')}
          className={cn("flex flex-col items-center gap-1.5 transition-all active:scale-90", activeTab === 'wallet' ? "text-brand-accent" : "text-brand-muted")}
        >
          <div className={cn("p-1.5 rounded-xl transition-colors", activeTab === 'wallet' ? "bg-brand-accent-soft" : "bg-transparent")}>
            <Wallet size={20} />
          </div>
          <span className="text-[10px] font-bold uppercase tracking-widest">Compte</span>
        </button>
        {uiVisibility.promotions && (
          <button 
            onClick={() => handleTabChange('promos')}
            className={cn("flex flex-col items-center gap-1.5 transition-all active:scale-90", activeTab === 'promos' ? "text-brand-accent" : "text-brand-muted")}
          >
            <div className={cn("p-1.5 rounded-xl transition-colors relative", activeTab === 'promos' ? "bg-brand-accent-soft" : "bg-transparent")}>
              <Tag size={20} />
              {unreadPromos > 0 && (
                <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full border-2 border-brand-surface" />
              )}
            </div>
            <span className="text-[10px] font-bold uppercase tracking-widest">Promos</span>
          </button>
        )}
      </nav>
    </div>
  );
}
