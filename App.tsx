
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { supabase } from './supabase';
import { 
  UserRole, Product, Supplier, PurchaseRequest, PriceOffer, Order 
} from './types';
import { 
  LayoutDashboard, Package, Truck, ShoppingCart, TrendingUp, Tag, LogOut, 
  ChefHat, Search, Filter, Plus, Trash2, Edit, CheckCircle, Clock, Archive, 
  Copy, Check, FileText, ChevronDown, ChevronRight, Star, AlertCircle, ShoppingBag
} from 'lucide-react';

// --- Helper Components ---

const LoginScreen: React.FC<{ onLogin: (role: UserRole) => void }> = ({ onLogin }) => {
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');

  const handleLogin = () => {
    if (pin === '111111') {
      onLogin('SATINALMA');
    } else if (pin === '222222') {
      onLogin('MUTFAK');
    } else {
      setError('Geçersiz Şifre!');
      setPin('');
    }
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-slate-900 bg-opacity-95 overflow-hidden">
      <div className="absolute inset-0 opacity-40 pointer-events-none">
        {/* Updated Background Image to match the provided cutting board prep aesthetic */}
        <div className="w-full h-full bg-[url('https://images.unsplash.com/photo-1547592166-23ac45744acd?q=80&w=2071&auto=format&fit=crop')] bg-cover bg-center"></div>
      </div>
      
      <div className="relative z-10 w-full max-w-md p-10 glass rounded-[2.5rem] border border-white/20 shadow-2xl text-center">
        <h1 className="text-6xl font-black text-slate-800 tracking-tighter mb-2">DURU</h1>
        <div className="flex justify-center mb-6">
          <ChefHat size={80} className="text-orange-500" />
        </div>
        
        <p className="text-slate-500 mb-10 font-medium italic text-lg">"Mutfaktan Sofraya Profesyonel Yönetim"</p>
        
        <div className="space-y-6">
          <input
            type="password"
            maxLength={6}
            value={pin}
            onChange={(e) => setPin(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleLogin()}
            className="w-full text-center text-5xl tracking-widest py-5 rounded-3xl border-2 border-slate-200 focus:border-orange-500 outline-none transition-all font-mono bg-white shadow-inner"
            placeholder="••••••"
            autoFocus
          />
          {error && <p className="text-red-500 font-bold animate-pulse text-lg">{error}</p>}
          <button
            onClick={handleLogin}
            className="w-full bg-slate-800 text-white py-5 rounded-3xl font-black text-xl hover:bg-slate-700 active:scale-95 transition-all shadow-xl flex items-center justify-center gap-4 group"
          >
            SİSTEME GİRİŞ YAP <ChevronRight size={24} className="group-hover:translate-x-1 transition-transform" />
          </button>
          <div className="flex justify-center gap-6 mt-6 opacity-40 text-[10px] font-black text-slate-500 tracking-widest">
            <span>MUTFAK: 222222</span>
            <span>SATIN ALMA: 111111</span>
          </div>
        </div>
      </div>
    </div>
  );
};

const SidebarItem: React.FC<{ 
  icon: React.ReactNode; 
  label: string; 
  active: boolean; 
  onClick: () => void;
  isAdminOnly?: boolean;
  userRole: UserRole;
  neonColor: string;
}> = ({ icon, label, active, onClick, isAdminOnly, userRole, neonColor }) => {
  if (isAdminOnly && userRole !== 'SATINALMA') return null;

  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center gap-4 px-6 py-7 rounded-2xl transition-all mb-3 group ${
        active 
          ? 'bg-orange-500 text-white shadow-2xl translate-x-2 scale-105' 
          : 'text-black bg-white hover:bg-slate-50 hover:-translate-y-1 hover:shadow-lg'
      }`}
    >
      <span style={{ color: active ? 'white' : neonColor }} className="transition-colors drop-shadow-[0_0_8px_rgba(0,0,0,0.15)] shrink-0">
        {React.cloneElement(icon as React.ReactElement<{ size?: number }>, { size: 28 })}
      </span>
      <span className={`text-lg font-black uppercase tracking-tight ${active ? 'text-white' : 'text-black'}`}>
        {label}
      </span>
    </button>
  );
};

// --- Panels ---

const DashboardPanel: React.FC<{
  stats: {
    products: number;
    suppliers: number;
    pending: number;
    ordered: number;
    received: number;
  }
}> = ({ stats }) => {
  const items = [
    { label: 'Ürün Kartı', value: stats.products, icon: <Package />, color: 'bg-blue-500' },
    { label: 'Aktif Tedarikçi', value: stats.suppliers, icon: <Truck />, color: 'bg-indigo-500' },
    { label: 'Bekleyen Talep', value: stats.pending, icon: <Clock />, color: 'bg-orange-500' },
    { label: 'Verilen Sipariş', value: stats.ordered, icon: <ShoppingBag />, color: 'bg-emerald-500' },
    { label: 'Son Teslimatlar', value: stats.received, icon: <Archive />, color: 'bg-purple-500' }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-10">
      {items.map((stat, i) => (
        <div key={i} className="bg-white p-7 rounded-[2.5rem] shadow-sm border border-slate-100 flex items-center gap-6 hover:shadow-xl transition-all hover:-translate-y-1">
          <div className={`${stat.color} text-white p-4 rounded-2xl shadow-lg ring-4 ring-slate-50`}>
            {stat.icon}
          </div>
          <div>
            <p className="text-xs font-black text-slate-400 uppercase tracking-widest mb-1">{stat.label}</p>
            <p className="text-3xl font-black text-slate-800 leading-none">{stat.value}</p>
          </div>
        </div>
      ))}
    </div>
  );
};

// --- Main App Component ---

const App: React.FC = () => {
  const [role, setRole] = useState<UserRole | null>(null);
  const [activeTab, setActiveTab] = useState('DASHBOARD');
  
  // State for data
  const [products, setProducts] = useState<Product[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [requests, setRequests] = useState<PurchaseRequest[]>([]);
  const [offers, setOffers] = useState<PriceOffer[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);

  // Form states
  const [productForm, setProductForm] = useState({ name: '', unit: 'kg' as any });
  const [supplierForm, setSupplierForm] = useState({ 
    name: '', phone: '', person: '', email: '', address: '', categories: [] as string[] 
  });
  const [requestForm, setRequestForm] = useState({
    product_id: '', quantity: 0, brand: '', features: '', note: ''
  });
  const [offerForm, setOfferForm] = useState({
    product_id: '', supplier_id: '', price: 0, brand: '', features: '', note: ''
  });

  // UI state
  const [isLoading, setIsLoading] = useState(false);
  const [copyNote, setCopyNote] = useState<string | null>(null);
  const [deliveryPrices, setDeliveryPrices] = useState<Record<string, number>>({});
  const [deliveryQuantities, setDeliveryQuantities] = useState<Record<string, number>>({});

  // Accordion UI state
  const [expandedDeliverySuppliers, setExpandedDeliverySuppliers] = useState<Record<string, boolean>>({});
  const [expandedArchiveDates, setExpandedArchiveDates] = useState<Record<string, boolean>>({});
  const [expandedArchiveSuppliers, setExpandedArchiveSuppliers] = useState<Record<string, boolean>>({});
  const [expandedOfferSuppliers, setExpandedOfferSuppliers] = useState<Record<string, boolean>>({});

  // Fiyat Analizi Seçim State
  const [analysisSelection, setAnalysisSelection] = useState<Record<string, string>>({}); // RequestId -> SupplierId

  const fetchData = useCallback(async () => {
    setIsLoading(true);
    try {
      const [p, s, r, o, ord] = await Promise.all([
        supabase.from('products').select('*').order('name'),
        supabase.from('suppliers').select('*').order('name'),
        supabase.from('purchase_requests').select('*, product:products(*), supplier:suppliers(*)').order('created_at', { ascending: false }),
        supabase.from('price_offers').select('*, product:products(*), supplier:suppliers(*)').order('created_at', { ascending: false }),
        supabase.from('orders').select('*, product:products(*), supplier:suppliers(*)').order('received_at', { ascending: false })
      ]);

      if (p.data) setProducts(p.data);
      if (s.data) setSuppliers(s.data);
      if (r.data) setRequests(r.data);
      if (o.data) setOffers(o.data);
      if (ord.data) setOrders(ord.data);
      
      // Sync delivery quantities and pre-fill prices from order data
      if (r.data) {
        const initialQtys: Record<string, number> = {};
        const initialPrices: Record<string, number> = {};
        r.data.filter(req => req.status === 'sipariş verildi').forEach(req => {
          initialQtys[req.id] = req.quantity;
          if (req.price) initialPrices[req.id] = req.price;
        });
        setDeliveryQuantities(prev => ({ ...initialQtys, ...prev }));
        setDeliveryPrices(prev => ({ ...initialPrices, ...prev }));
      }
    } catch (error) {
      console.error('Data fetch error:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (role) fetchData();
  }, [role, fetchData]);

  // Fiyat Analizi Verileri (Memoized)
  const pendingRequests = useMemo(() => requests.filter(r => r.status === 'beklemede'), [requests]);

  const priceMatrix = useMemo(() => {
    const matrix: Record<string, Record<string, number>> = {}; // RequestId -> SupplierId -> Price
    pendingRequests.forEach(req => {
      matrix[req.id] = {};
      suppliers.forEach(sup => {
        const offer = offers.find(o => o.product_id === req.product_id && o.supplier_id === sup.id);
        const order = orders.find(o => o.product_id === req.product_id && o.supplier_id === sup.id);
        const price = offer?.price || order?.price;
        if (price) matrix[req.id][sup.id] = price;
      });
    });
    return matrix;
  }, [pendingRequests, suppliers, offers, orders]);

  const winnersMap = useMemo<Record<string, { supplierId: string, price: number }>>(() => {
    const winners: Record<string, { supplierId: string, price: number }> = {};
    pendingRequests.forEach(req => {
      const supplierPrices = priceMatrix[req.id];
      const supplierIds = Object.keys(supplierPrices);
      if (supplierIds.length > 0) {
        let minPrice = Infinity;
        let winnerId = '';
        supplierIds.forEach(sid => {
          if (supplierPrices[sid] < minPrice) {
            minPrice = supplierPrices[sid];
            winnerId = sid;
          }
        });
        winners[req.id] = { supplierId: winnerId, price: minPrice };
      }
    });
    return winners;
  }, [pendingRequests, priceMatrix]);

  // Otomatik seçim: winnersMap değiştiğinde en ucuzları seç
  useEffect(() => {
    const initialSelection: Record<string, string> = {};
    Object.keys(winnersMap).forEach(reqId => {
      initialSelection[reqId] = winnersMap[reqId].supplierId;
    });
    setAnalysisSelection(initialSelection);
  }, [winnersMap]);

  const visibleSuppliers = useMemo<Supplier[]>(() => {
    const values = Object.values(winnersMap) as { supplierId: string; price: number }[];
    const winningSupplierIds = new Set(values.map(w => w.supplierId));
    return suppliers.filter(s => winningSupplierIds.has(s.id));
  }, [suppliers, winnersMap]);

  const costs = useMemo(() => {
    let totalCheapest = 0;
    let totalSelected = 0;

    pendingRequests.forEach(req => {
      const winner = winnersMap[req.id];
      const selectedId = analysisSelection[req.id];
      const selectedPrice = selectedId ? priceMatrix[req.id][selectedId] : null;

      if (winner) totalCheapest += winner.price * req.quantity;
      if (selectedPrice) totalSelected += selectedPrice * req.quantity;
    });

    return { 
      cheapest: totalCheapest, 
      selected: totalSelected, 
      loss: totalSelected - totalCheapest 
    };
  }, [pendingRequests, winnersMap, analysisSelection, priceMatrix]);

  // Handlers
  const addProduct = async () => {
    if (!productForm.name) return alert('İsim gerekli');
    const existing = products.find(p => p.name.toLowerCase() === productForm.name.toLowerCase());
    if (existing) return alert('Bu ürün zaten kayıtlı!');

    const { error } = await supabase.from('products').insert([productForm]);
    if (!error) {
      setProductForm({ name: '', unit: 'kg' });
      fetchData();
    }
  };

  const addSupplier = async () => {
    if (!supplierForm.name) return alert('İsim gerekli');
    const existing = suppliers.find(s => s.name.toLowerCase() === supplierForm.name.toLowerCase());
    if (existing) return alert('Bu tedarikçi zaten kayıtlı!');

    const { error } = await supabase.from('suppliers').insert([supplierForm]);
    if (!error) {
      setSupplierForm({ name: '', phone: '', person: '', email: '', address: '', categories: [] });
      fetchData();
    }
  };

  const addRequest = async () => {
    if (!requestForm.product_id || !requestForm.quantity) return alert('Ürün ve miktar gerekli');
    const { error } = await supabase.from('purchase_requests').insert([requestForm]);
    if (!error) {
      setRequestForm({ product_id: '', quantity: 0, brand: '', features: '', note: '' });
      fetchData();
      alert('Talep başarıyla gönderildi.');
    }
  };

  const addOffer = async () => {
    if (!offerForm.product_id || !offerForm.supplier_id || !offerForm.price) return alert('Zorunlu alanları doldurun');
    const { error } = await supabase.from('price_offers').insert([offerForm]);
    if (!error) {
      setOfferForm({ product_id: '', supplier_id: '', price: 0, brand: '', features: '', note: '' });
      fetchData();
    }
  };

  const orderProductsBulk = async (supplierId: string, requestIds: string[]) => {
    if (requestIds.length === 0) return alert('Bu tedarikçiden seçilmiş ürün bulunamadı.');
    
    setIsLoading(true);
    
    const updates = requestIds.map(rid => {
      const selectedPrice = priceMatrix[rid][supplierId];
      return supabase
        .from('purchase_requests')
        .update({ 
          status: 'sipariş verildi', 
          supplier_id: supplierId,
          price: selectedPrice,
          ordered_at: new Date().toISOString()
        })
        .eq('id', rid);
    });

    const results = await Promise.all(updates);
    const hasError = results.some(res => res.error);

    if (!hasError) {
      const supplier = suppliers.find(s => s.id === supplierId);
      const orderedItems = requests.filter(r => requestIds.includes(r.id));
      let note = `SİPARİŞ FİŞİ\n------------------\nFirma: ${supplier?.name}\nTarih: ${new Date().toLocaleDateString('tr-TR')}\n\nÜrünler:\n`;
      orderedItems.forEach(item => {
        note += `- ${item.product?.name}: ${item.quantity} ${item.product?.unit} (Marka: ${item.brand || '-'}, Not: ${item.note || '-'})\n`;
      });
      setCopyNote(note);
      fetchData();
    } else {
      alert('Sipariş verilirken hata oluştu.');
    }
    setIsLoading(false);
  };

  const receiveOrderBulk = async (supplierId: string) => {
    const supplierRequests = requests.filter(r => r.status === 'sipariş verildi' && r.supplier_id === supplierId);
    if (supplierRequests.length === 0) return;

    const missingPrices = supplierRequests.filter(r => !deliveryPrices[r.id] || deliveryPrices[r.id] <= 0);
    if (missingPrices.length > 0) {
      return alert('Lütfen tüm ürünlerin birim fiyatlarını (TL) giriniz.');
    }

    setIsLoading(true);
    try {
      const orderInserts = supplierRequests.map(req => ({
        request_id: req.id,
        product_id: req.product_id,
        supplier_id: req.supplier_id,
        quantity: deliveryQuantities[req.id] || req.quantity,
        price: deliveryPrices[req.id],
        brand: req.brand,
        received_at: new Date().toISOString()
      }));

      const { error: orderError } = await supabase.from('orders').insert(orderInserts);
      if (orderError) throw orderError;

      for (const req of supplierRequests) {
        await supabase.from('purchase_requests').update({ 
          status: 'teslim alındı',
          received_at: new Date().toISOString(),
          price: deliveryPrices[req.id],
          quantity: deliveryQuantities[req.id] || req.quantity
        }).eq('id', req.id);
      }

      fetchData();
      alert('Tedarikçi bazlı tüm ürünler başarıyla teslim alındı ve arşivlendi.');
    } catch (err: any) {
      alert('Teslimat işlemleri sırasında hata: ' + err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const deleteItem = async (table: string, id: string) => {
    if (confirm('Bu kaydı sistemden kalıcı olarak silmek istediğinize emin misiniz?')) {
      const { error } = await supabase.from(table).delete().eq('id', id);
      if (!error) fetchData();
    }
  };

  const stats = useMemo(() => ({
    products: products.length,
    suppliers: suppliers.length,
    pending: requests.filter(r => r.status === 'beklemede').length,
    ordered: requests.filter(r => r.status === 'sipariş verildi').length,
    received: orders.length
  }), [products, suppliers, requests, orders]);

  if (!role) return <LoginScreen onLogin={setRole} />;

  return (
    <div className="flex min-h-screen bg-[#FDFDFF] text-slate-800">
      {/* Sidebar - Widened to 21rem as per user request */}
      <div className="w-[21rem] bg-white shadow-2xl flex flex-col p-6 sticky top-0 h-screen border-r border-slate-100 shrink-0 z-50">
        <div className="mb-12 pt-4 flex flex-row items-center justify-center gap-4">
          <ChefHat size={50} className="text-orange-500 shrink-0" />
          <h2 className="text-5xl font-black text-slate-800 tracking-tighter leading-none">DURU</h2>
        </div>

        <nav className="flex-1 overflow-y-auto pr-1 custom-scrollbar space-y-4">
          <SidebarItem 
            userRole={role} icon={<LayoutDashboard />} label="Ana Panel" 
            active={activeTab === 'DASHBOARD'} onClick={() => setActiveTab('DASHBOARD')} 
            neonColor="#00E5FF" 
          />
          <SidebarItem 
            userRole={role} icon={<Package />} label="Ürün Tanımları" 
            active={activeTab === 'PRODUCTS'} onClick={() => setActiveTab('PRODUCTS')} 
            neonColor="#FF007F" 
          />
          <SidebarItem 
            userRole={role} icon={<Truck />} label="Tedarikçiler" 
            active={activeTab === 'SUPPLIERS'} onClick={() => setActiveTab('SUPPLIERS')} 
            neonColor="#39FF14" 
          />
          <SidebarItem 
            userRole={role} icon={<FileText />} label="Talep & Takip" 
            active={activeTab === 'REQUESTS'} onClick={() => setActiveTab('REQUESTS')} 
            neonColor="#FF5F1F" 
          />
          <SidebarItem 
            userRole={role} icon={<TrendingUp />} label="Fiyat Analizi" 
            active={activeTab === 'RECOMMENDATIONS'} onClick={() => setActiveTab('RECOMMENDATIONS')} 
            isAdminOnly 
            neonColor="#BF00FF" 
          />
          <SidebarItem 
            userRole={role} icon={<Tag />} label="Fiyat Teklifleri" 
            active={activeTab === 'OFFERS'} onClick={() => setActiveTab('OFFERS')} 
            isAdminOnly 
            neonColor="#FFD700" 
          />
        </nav>

        <button 
          onClick={() => setRole(null)}
          className="mt-6 flex items-center gap-4 px-6 py-6 text-red-500 font-black hover:bg-red-50 rounded-2xl transition-all group shrink-0"
        >
          <LogOut size={26} className="group-hover:-translate-x-1 transition-transform" /> ÇIKIŞ
        </button>
      </div>

      {/* Main Content */}
      <main className="flex-1 p-12 overflow-x-hidden relative">
        {isLoading && (
          <div className="fixed top-8 right-8 flex items-center gap-4 bg-white px-8 py-4 rounded-full shadow-2xl border border-slate-100 z-[60] animate-in slide-in-from-top-4">
            <div className="w-6 h-6 border-4 border-orange-500 border-t-transparent rounded-full animate-spin"></div>
            <span className="text-sm font-black text-slate-500 tracking-widest">VERİLER GÜNCELLENİYOR...</span>
          </div>
        )}

        {activeTab === 'DASHBOARD' && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <h1 className="text-5xl font-black mb-10 text-slate-800 tracking-tight uppercase">Sistem Özeti</h1>
            <DashboardPanel stats={stats} />
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
              <div className="bg-white p-10 rounded-[3rem] shadow-sm border border-slate-100">
                <h3 className="text-2xl font-black mb-8 flex items-center gap-4">
                  <Clock className="text-orange-500" size={32} /> Bekleyen Talepler
                </h3>
                <div className="space-y-5">
                  {requests.filter(r => r.status === 'beklemede').length === 0 ? (
                    <div className="text-center py-16 text-slate-300 font-bold text-lg">Aktif talep bulunmuyor.</div>
                  ) : (
                    requests.filter(r => r.status === 'beklemede').slice(0, 5).map(req => (
                      <div key={req.id} className="flex items-center justify-between p-6 bg-slate-50/50 rounded-3xl border border-slate-100 hover:bg-white hover:shadow-lg transition-all">
                        <div className="flex items-center gap-6">
                          <div className="w-14 h-14 rounded-2xl bg-orange-100 text-orange-600 flex items-center justify-center font-black text-xl shadow-inner">
                            {req.product?.name?.[0].toUpperCase()}
                          </div>
                          <div>
                            <p className="font-black text-slate-800 text-lg">{req.product?.name}</p>
                            <p className="text-xs text-slate-400 font-bold uppercase mt-1 tracking-wider">{req.quantity} {req.product?.unit} • {new Date(req.created_at).toLocaleDateString('tr-TR')}</p>
                          </div>
                        </div>
                        <span className="px-5 py-2 rounded-full text-[10px] font-black uppercase bg-orange-500 text-white shadow-md">BEKLEMEDE</span>
                      </div>
                    ))
                  )}
                </div>
              </div>

              <div className="bg-white p-10 rounded-[3rem] shadow-sm border border-slate-100">
                <h3 className="text-2xl font-black mb-8 flex items-center gap-4">
                  <Archive className="text-purple-500" size={32} /> Son Teslimatlar
                </h3>
                <div className="space-y-5">
                  {orders.length === 0 ? (
                    <div className="text-center py-16 text-slate-300 font-bold text-lg text-center">Henüz teslimat kaydı yok.</div>
                  ) : (
                    orders.slice(0, 5).map(ord => (
                      <div key={ord.id} className="flex items-center justify-between p-6 bg-slate-50/50 rounded-3xl border border-slate-100 hover:bg-white hover:shadow-lg transition-all">
                        <div className="flex items-center gap-6">
                          <div className="w-14 h-14 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center font-black shadow-inner">
                            <Check size={28} />
                          </div>
                          <div>
                            <p className="font-black text-slate-800 text-lg">{ord.product?.name}</p>
                            <p className="text-xs text-slate-400 font-bold uppercase mt-1 tracking-wider">{ord.supplier?.name} • {ord.quantity} {ord.product?.unit}</p>
                          </div>
                        </div>
                        <p className="font-black text-slate-800 text-2xl">{(ord.price * ord.quantity).toLocaleString('tr-TR')} TL</p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'PRODUCTS' && (
          <div className="max-w-4xl mx-auto animate-in fade-in duration-500">
            <h1 className="text-5xl font-black mb-10 text-slate-800 tracking-tight uppercase">Ürün Tanımları</h1>
            <div className="bg-white p-10 rounded-[3rem] shadow-xl border border-slate-100 mb-10">
              <h3 className="text-2xl font-black mb-8">Sisteme Yeni Ürün Kaydı</h3>
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase ml-4 tracking-[0.2em]">Ürün Adı</label>
                  <input
                    type="text" placeholder="Örn: Osmancık Pirinç"
                    value={productForm.name} onChange={e => setProductForm({...productForm, name: e.target.value})}
                    className="w-full p-5 rounded-2xl border-2 border-slate-100 focus:border-orange-500 focus:ring-4 focus:ring-orange-50/50 outline-none transition-all font-bold"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase ml-4 tracking-[0.2em]">Birim</label>
                  <select
                    value={productForm.unit} onChange={e => setProductForm({...productForm, unit: e.target.value as any})}
                    className="w-full p-5 rounded-2xl border-2 border-slate-100 focus:border-orange-500 outline-none appearance-none font-bold bg-white"
                  >
                    <option value="kg">Kilogram (kg)</option>
                    <option value="gr">Gram (gr)</option>
                    <option value="lt">Litre (lt)</option>
                    <option value="adet">Adet</option>
                    <option value="paket">Paket</option>
                    <option value="kutu">Kutu</option>
                    <option value="koli">Koli</option>
                    <option value="çuval">Çuval</option>
                    <option value="kova">Kova</option>
                    <option value="kavanoz">Kavanoz</option>
                  </select>
                </div>
                <button onClick={addProduct} className="col-span-2 bg-slate-800 text-white p-5 rounded-2xl font-black text-xl hover:bg-slate-700 transition-all shadow-xl active:scale-[0.98]">
                  ÜRÜNÜ SİSTEME EKLE
                </button>
              </div>
            </div>

            <div className="bg-white rounded-[3rem] shadow-sm border border-slate-100 overflow-hidden">
              <table className="w-full text-left">
                <thead className="bg-slate-50 border-b border-slate-100">
                  <tr>
                    <th className="px-8 py-5 font-black text-slate-400 text-[10px] uppercase tracking-widest">Ürün Adı</th>
                    <th className="px-8 py-5 font-black text-slate-400 text-[10px] uppercase tracking-widest">Birim</th>
                    <th className="px-8 py-5 font-black text-slate-400 text-[10px] uppercase tracking-widest text-right">İşlemler</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map(p => (
                    <tr key={p.id} className="border-b border-slate-50 hover:bg-slate-50/50 transition-all group">
                      <td className="px-8 py-5 font-black text-slate-700 text-lg">{p.name}</td>
                      <td className="px-8 py-5 text-slate-500 uppercase font-black text-xs">{p.unit}</td>
                      <td className="px-8 py-5 text-right">
                        <button onClick={() => deleteItem('products', p.id)} className="text-slate-300 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100">
                          <Trash2 size={24} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'SUPPLIERS' && (
          <div className="max-w-6xl mx-auto animate-in fade-in duration-500">
            <h1 className="text-5xl font-black mb-10 text-slate-800 tracking-tight uppercase">Tedarikçi Yönetimi</h1>
            <div className="bg-white p-10 rounded-[3rem] shadow-xl border border-slate-100 mb-10">
              <h3 className="text-2xl font-black mb-8">Yeni Firma Kaydı</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <input
                  type="text" placeholder="Firma Adı"
                  value={supplierForm.name} onChange={e => setSupplierForm({...supplierForm, name: e.target.value})}
                  className="p-5 rounded-2xl border-2 border-slate-100 outline-none font-bold focus:border-orange-500"
                />
                <input
                  type="text" placeholder="Telefon"
                  value={supplierForm.phone} onChange={e => setSupplierForm({...supplierForm, phone: e.target.value})}
                  className="p-5 rounded-2xl border-2 border-slate-100 outline-none font-bold focus:border-orange-500"
                />
                <input
                  type="text" placeholder="Muhatap Kişi"
                  value={supplierForm.person} onChange={e => setSupplierForm({...supplierForm, person: e.target.value})}
                  className="p-5 rounded-2xl border-2 border-slate-100 outline-none font-bold focus:border-orange-500"
                />
                <input
                  type="email" placeholder="E-Posta"
                  value={supplierForm.email} onChange={e => setSupplierForm({...supplierForm, email: e.target.value})}
                  className="p-5 rounded-2xl border-2 border-slate-100 outline-none font-bold focus:border-orange-500"
                />
                <textarea
                  placeholder="Açık Adres"
                  value={supplierForm.address} onChange={e => setSupplierForm({...supplierForm, address: e.target.value})}
                  className="p-5 rounded-2xl border-2 border-slate-100 outline-none md:col-span-2 h-20 font-bold focus:border-orange-500"
                />
                <div className="col-span-full">
                  <p className="text-[10px] font-black text-slate-400 uppercase mb-4 ml-4 tracking-widest">Tedarik Kategorileri</p>
                  <div className="flex flex-wrap gap-3">
                    {['Taze Sebze', 'Meyve', 'Bakliyat', 'Donuk Gıda', 'Et Ürünleri', 'Süt Ürünleri', 'Pastacılık', 'Unlu Mamul', 'Temizlik', 'Kahvaltılık', 'Yağ Grubu'].map(cat => (
                      <button
                        key={cat}
                        onClick={() => {
                          const cats = supplierForm.categories.includes(cat)
                            ? supplierForm.categories.filter(c => c !== cat)
                            : [...supplierForm.categories, cat];
                          setSupplierForm({...supplierForm, categories: cats});
                        }}
                        className={`px-5 py-2.5 rounded-full text-[11px] font-black uppercase tracking-tight transition-all border ${
                          supplierForm.categories.includes(cat) 
                          ? 'bg-slate-800 text-white border-slate-800 shadow-lg scale-105' 
                          : 'bg-white text-slate-400 border-slate-200 hover:border-slate-400'
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>
                <button onClick={addSupplier} className="col-span-full bg-slate-800 text-white p-5 rounded-2xl font-black text-xl hover:bg-slate-700 transition-all shadow-xl active:scale-[0.98] mt-4">
                  TEDARİKÇİ KAYDINI TAMAMLA
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {suppliers.map(s => (
                <div key={s.id} className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100 flex items-center justify-between hover:shadow-2xl transition-all group hover:-translate-y-1">
                  <div className="flex items-center gap-8">
                    <div className="w-20 h-20 bg-slate-100 rounded-3xl flex items-center justify-center text-slate-400 group-hover:bg-orange-100 group-hover:text-orange-500 transition-all shadow-inner">
                      <Truck size={40} />
                    </div>
                    <div>
                      <h4 className="text-2xl font-black text-slate-800 leading-tight tracking-tight">{s.name}</h4>
                      <p className="text-sm text-slate-400 font-bold mt-1 uppercase tracking-wider">{s.person} • {s.phone}</p>
                      <div className="flex gap-2 mt-3">
                        {s.categories.map(c => (
                          <span key={c} className="text-[9px] font-black uppercase bg-slate-50 border border-slate-100 px-3 py-1 rounded-lg text-slate-500">
                            {c}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                  <button onClick={() => deleteItem('suppliers', s.id)} className="p-3 text-slate-200 hover:text-red-500 hover:bg-red-50 rounded-2xl transition-all opacity-0 group-hover:opacity-100">
                    <Trash2 size={24} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'REQUESTS' && (
          <div className="max-w-6xl mx-auto animate-in fade-in duration-500">
            <h1 className="text-5xl font-black mb-10 text-slate-800 tracking-tight uppercase">Talep & Sipariş Takibi</h1>
            
            <div className="bg-white p-10 rounded-[3rem] shadow-xl border border-slate-100 mb-16">
              <h3 className="text-2xl font-black mb-8 flex items-center gap-4 text-orange-600">
                <Plus size={32} /> Yeni Mutfak Talebi Oluştur
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase ml-4 tracking-widest">Ürün</label>
                  <select
                    value={requestForm.product_id}
                    onChange={e => setRequestForm({...requestForm, product_id: e.target.value})}
                    className="w-full p-5 rounded-2xl border-2 border-slate-100 outline-none appearance-none font-bold bg-white"
                  >
                    <option value="">Ürün Seçiniz...</option>
                    {products.map(p => <option key={p.id} value={p.id}>{p.name} ({p.unit})</option>)}
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase ml-4 tracking-widest">Miktar</label>
                  <input
                    type="number" placeholder="0.00"
                    value={requestForm.quantity || ''} onChange={e => setRequestForm({...requestForm, quantity: Number(e.target.value)})}
                    className="w-full p-5 rounded-2xl border-2 border-slate-100 outline-none font-black text-lg focus:border-orange-500"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase ml-4 tracking-widest">Tercih Marka</label>
                  <input
                    type="text" placeholder="Örn: Tat"
                    value={requestForm.brand} onChange={e => setRequestForm({...requestForm, brand: e.target.value})}
                    className="w-full p-5 rounded-2xl border-2 border-slate-100 outline-none font-bold"
                  />
                </div>
                <div className="space-y-2 lg:col-span-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase ml-4 tracking-widest">Özel Not</label>
                  <input
                    type="text" placeholder="Örn: Acil İhtiyaç"
                    value={requestForm.note} onChange={e => setRequestForm({...requestForm, note: e.target.value})}
                    className="w-full p-5 rounded-2xl border-2 border-slate-100 outline-none font-bold"
                  />
                </div>
                <button onClick={addRequest} className="col-span-full bg-orange-500 text-white p-6 rounded-3xl font-black text-2xl hover:bg-orange-600 active:scale-95 transition-all shadow-xl flex items-center justify-center gap-4 mt-2">
                  TALEBİ MERKEZE İLET <ShoppingCart size={28} />
                </button>
              </div>
            </div>

            <div className="space-y-20">
              <section>
                <div className="flex items-center gap-4 mb-8">
                  <div className="w-14 h-14 bg-orange-500 text-white rounded-3xl flex items-center justify-center font-black text-2xl shadow-xl">1</div>
                  <div>
                    <h2 className="text-3xl font-black text-slate-800 uppercase tracking-tighter leading-none">Bekleyen Mutfak Talepleri</h2>
                    <p className="text-sm font-bold text-slate-400 mt-1 uppercase tracking-widest">Sipariş verilmeyi bekleyen havuz</p>
                  </div>
                </div>
                <div className="bg-white rounded-[3rem] shadow-sm border border-slate-100 overflow-hidden">
                  <table className="w-full text-left">
                    <thead className="bg-slate-100 text-slate-800 text-[11px] font-black uppercase tracking-widest border-b border-slate-200">
                      <tr>
                        <th className="px-8 py-6">Ürün Detayı</th>
                        <th className="px-8 py-6">Miktar</th>
                        <th className="px-8 py-6">Marka / Özellik</th>
                        <th className="px-8 py-6">Oluşturma</th>
                        <th className="px-8 py-6 text-right">İşlem</th>
                      </tr>
                    </thead>
                    <tbody>
                      {requests.filter(r => r.status === 'beklemede').length === 0 ? (
                        <tr><td colSpan={5} className="p-20 text-center text-slate-300 font-black italic text-xl uppercase tracking-widest">Talep Havuzu Boş</td></tr>
                      ) : (
                        requests.filter(r => r.status === 'beklemede').map(r => (
                          <tr key={r.id} className="border-b last:border-0 hover:bg-slate-50/50 transition-all group">
                            <td className="px-8 py-6">
                              <div className="flex items-center gap-4">
                                <p className="font-black text-slate-800 text-xl tracking-tight">{r.product?.name}</p>
                                <span className="bg-orange-100 text-orange-600 px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest border border-orange-200 shadow-sm">BEKLEMEDE</span>
                              </div>
                            </td>
                            <td className="px-8 py-6 font-black text-slate-500 text-lg uppercase tracking-tight">{r.quantity} {r.product?.unit}</td>
                            <td className="px-8 py-6">
                              <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-1">{r.brand || 'STANDART'}</p>
                              <p className="text-sm text-slate-600 font-bold italic">"{r.note || '-'}"</p>
                            </td>
                            <td className="px-8 py-6 text-xs text-slate-400 font-black uppercase tracking-widest">{new Date(r.created_at).toLocaleDateString('tr-TR')}</td>
                            <td className="px-8 py-6 text-right">
                              <button onClick={() => deleteItem('purchase_requests', r.id)} className="text-slate-200 hover:text-red-500 group-hover:opacity-100 transition-all">
                                <Trash2 size={24} />
                              </button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </section>

              <section>
                <div className="flex items-center gap-4 mb-8">
                  <div className="w-14 h-14 bg-emerald-500 text-white rounded-3xl flex items-center justify-center font-black text-2xl shadow-xl">2</div>
                  <div>
                    <h2 className="text-3xl font-black text-slate-800 uppercase tracking-tighter leading-none">Tedarikçi Teslimat Takibi</h2>
                    <p className="text-sm font-bold text-emerald-600/80 mt-1 uppercase tracking-widest">Siparişi geçilmiş ve sevkiyat beklenen ürünler</p>
                  </div>
                </div>
                <div className="space-y-6">
                  {(() => {
                    const activeSupplierIds = Array.from(new Set(
                      requests
                        .filter(r => r.status === 'sipariş verildi' && r.supplier_id)
                        .map(r => r.supplier_id as string)
                    ));

                    if (activeSupplierIds.length === 0) {
                      return (
                        <div className="bg-white p-20 rounded-[3rem] border border-dashed border-slate-200 text-center text-slate-300 font-black italic text-xl uppercase tracking-widest">
                          Aktif sevkiyat bulunmuyor.
                        </div>
                      );
                    }

                    return activeSupplierIds.map(sId => {
                      const supplierRequests = requests.filter(r => r.status === 'sipariş verildi' && r.supplier_id === sId);
                      const supplier = suppliers.find(s => s.id === sId);
                      const isExpanded = expandedDeliverySuppliers[sId] || false;
                      
                      return (
                        <div key={sId} className="bg-white rounded-[3.5rem] shadow-xl border border-emerald-100 overflow-hidden transition-all duration-300">
                          <div 
                            onClick={() => setExpandedDeliverySuppliers({...expandedDeliverySuppliers, [sId]: !isExpanded})}
                            className="bg-emerald-50/60 px-10 py-7 flex items-center justify-between border-b border-emerald-100 cursor-pointer hover:bg-emerald-100/40 transition-all"
                          >
                            <div className="flex items-center gap-6">
                              <div className="p-4 bg-white rounded-2xl shadow-md ring-4 ring-emerald-100/50">
                                <Truck className="text-emerald-500" size={28} />
                              </div>
                              <div>
                                <h4 className="font-black text-emerald-950 text-2xl leading-none tracking-tight uppercase">{supplier?.name}</h4>
                                <p className="text-xs text-emerald-600 font-black mt-2 uppercase tracking-[0.2em]">{supplierRequests.length} KALEM ÜRÜN BEKLENİYOR</p>
                              </div>
                            </div>
                            <div className="flex items-center gap-6">
                               <button 
                                onClick={(e) => { e.stopPropagation(); receiveOrderBulk(sId); }}
                                className="bg-emerald-600 text-white px-8 py-3 rounded-2xl font-black text-sm hover:bg-emerald-700 transition-all shadow-lg active:scale-95 flex items-center gap-2 uppercase tracking-widest"
                              >
                                <CheckCircle size={18} /> TESLİM AL
                              </button>
                              <div className={`text-emerald-400 transition-transform duration-300 ${isExpanded ? 'rotate-180' : ''}`}>
                                <ChevronDown size={32} />
                              </div>
                            </div>
                          </div>

                          {isExpanded && (
                            <div className="p-4 bg-white animate-in slide-in-from-top-4 duration-300">
                              <table className="w-full text-left">
                                <thead>
                                  <tr className="text-[10px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-50">
                                    <th className="px-6 py-5">Ürün</th>
                                    <th className="px-6 py-5 text-center">Mutfak Talebi</th>
                                    <th className="px-6 py-5 text-center">Fiili Gelen</th>
                                    <th className="px-6 py-5 text-center">Birim Fiyat (TL)</th>
                                    <th className="px-6 py-5 text-right">Ara Toplam</th>
                                  </tr>
                                </thead>
                                <tbody>
                                  {supplierRequests.map(sr => (
                                    <tr key={sr.id} className="border-b border-slate-50 last:border-0 hover:bg-slate-50 transition-all group">
                                      <td className="px-6 py-6">
                                        <p className="font-black text-slate-800 text-xl tracking-tighter leading-none">{sr.product?.name}</p>
                                        <p className="text-[10px] text-slate-400 font-black mt-2 uppercase tracking-widest">{sr.brand || 'Standart'}</p>
                                      </td>
                                      <td className="px-6 py-6 text-center font-black text-slate-300 italic text-lg">
                                        {sr.quantity} {sr.product?.unit}
                                      </td>
                                      <td className="px-6 py-6 text-center">
                                        <input 
                                          type="number" 
                                          className="w-28 p-3 font-black text-center text-xl border-2 border-slate-100 rounded-2xl focus:border-emerald-500 outline-none transition-all shadow-inner" 
                                          value={deliveryQuantities[sr.id] ?? sr.quantity} 
                                          onChange={(e) => setDeliveryQuantities({...deliveryQuantities, [sr.id]: Number(e.target.value)})}
                                        />
                                      </td>
                                      <td className="px-6 py-6 text-center">
                                        <div className="relative inline-block">
                                          <input 
                                            type="number" 
                                            className="w-36 p-3 pl-4 font-black text-center text-xl border-2 border-emerald-100 bg-emerald-50/20 rounded-2xl focus:border-emerald-500 outline-none transition-all placeholder:text-emerald-100" 
                                            placeholder="0.00"
                                            value={deliveryPrices[sr.id] ?? ''}
                                            onChange={(e) => setDeliveryPrices({...deliveryPrices, [sr.id]: Number(e.target.value)})}
                                          />
                                          <span className="absolute right-4 top-4 text-[10px] font-black text-emerald-300">TL</span>
                                        </div>
                                      </td>
                                      <td className="px-6 py-6 text-right font-black text-slate-900 text-2xl tracking-tighter">
                                        {((deliveryPrices[sr.id] || 0) * (deliveryQuantities[sr.id] ?? sr.quantity)).toLocaleString('tr-TR')} TL
                                      </td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                              <div className="bg-slate-50 px-12 py-8 mt-4 rounded-3xl border-t border-slate-100 flex justify-end items-center gap-10">
                                <span className="text-sm font-black text-slate-400 uppercase tracking-[0.3em]">TOPLAM:</span>
                                <span className="text-5xl font-black text-slate-900 tracking-tighter">
                                  {supplierRequests.reduce((sum, sr) => sum + ((deliveryPrices[sr.id] || 0) * (deliveryQuantities[sr.id] ?? sr.quantity)), 0).toLocaleString('tr-TR')} TL
                                </span>
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    });
                  })()}
                </div>
              </section>

              <section>
                <div className="flex items-center gap-4 mb-8">
                  <div className="w-14 h-14 bg-slate-800 text-white rounded-3xl flex items-center justify-center font-black text-2xl shadow-xl">3</div>
                  <div>
                    <h2 className="text-3xl font-black text-slate-800 uppercase tracking-tighter leading-none">Satın Alma Arşivi</h2>
                    <p className="text-sm font-bold text-slate-400 mt-1 uppercase tracking-widest">Teslim alınmış geçmiş sipariş kayıtları</p>
                  </div>
                </div>
                <div className="space-y-5">
                  {Array.from(new Set(orders.map(o => new Date(o.received_at).toLocaleDateString()))).length === 0 ? (
                    <div className="bg-white p-20 rounded-[3rem] text-center text-slate-300 italic font-black uppercase tracking-widest text-lg border border-slate-100">Arşiv henüz boş.</div>
                  ) : (
                    Array.from(new Set(orders.map(o => new Date(o.received_at).toLocaleDateString()))).map(dateStr => {
                      const dateOrders = orders.filter(o => new Date(o.received_at).toLocaleDateString() === dateStr);
                      const isDateExpanded = expandedArchiveDates[dateStr] || false;
                      const supplierIds = Array.from(new Set(dateOrders.map(o => o.supplier_id)));
                      const dateTotal = dateOrders.reduce((sum, o) => sum + (o.quantity * o.price), 0);

                      return (
                        <div key={dateStr} className="group overflow-hidden bg-white rounded-[3rem] border border-slate-100 shadow-sm transition-all duration-500">
                          {/* LEVEL 1: DATE HEADER */}
                          <div 
                            onClick={() => setExpandedArchiveDates({...expandedArchiveDates, [dateStr]: !isDateExpanded})}
                            className={`px-10 py-7 flex items-center justify-between cursor-pointer transition-all ${isDateExpanded ? 'bg-slate-900 text-white' : 'hover:bg-slate-100 text-slate-700'}`}
                          >
                            <div className="flex items-center gap-6">
                              <Archive className={isDateExpanded ? 'text-white' : 'text-slate-400'} size={28} />
                              <h4 className="font-black uppercase tracking-widest text-xl">{dateStr} Arşiv Kayıtları</h4>
                            </div>
                            <div className="flex items-center gap-6">
                              <div className="flex items-center gap-3">
                                <span className={`text-[10px] font-black px-4 py-2 rounded-xl shadow-sm tracking-widest uppercase shrink-0 ${isDateExpanded ? 'bg-slate-800 text-white' : 'bg-slate-200 text-slate-600'}`}>
                                  {supplierIds.length} TEDARİKÇİ
                                </span>
                                <span className={`text-xl font-black px-6 py-2 rounded-xl shadow-md border-2 border-emerald-400/30 whitespace-nowrap ${isDateExpanded ? 'bg-emerald-600 text-white' : 'bg-emerald-50 text-emerald-600'}`}>
                                  TOPLAM: {dateTotal.toLocaleString('tr-TR')} TL
                                </span>
                              </div>
                              <div className={`transition-transform duration-300 ${isDateExpanded ? 'rotate-180' : ''}`}>
                                <ChevronDown size={32} />
                              </div>
                            </div>
                          </div>

                          {/* LEVEL 2: SUPPLIER HEADERS */}
                          {isDateExpanded && (
                            <div className="p-8 space-y-4 bg-slate-50/50 animate-in fade-in slide-in-from-top-2 duration-300">
                              {supplierIds.map(sId => {
                                const supplierOrders = dateOrders.filter(o => o.supplier_id === sId);
                                const supplier = suppliers.find(s => s.id === sId);
                                const isSupExpanded = expandedArchiveSuppliers[`${dateStr}-${sId}`] || false;
                                const supplierTotal = supplierOrders.reduce((sum, o) => sum + (o.quantity * o.price), 0);
                                
                                return (
                                  <div key={`${dateStr}-${sId}`} className="bg-white rounded-[2.5rem] border border-slate-200 overflow-hidden shadow-sm">
                                    <div 
                                      onClick={() => setExpandedArchiveSuppliers({...expandedArchiveSuppliers, [`${dateStr}-${sId}`]: !isSupExpanded})}
                                      className={`px-8 py-6 flex items-center justify-between cursor-pointer transition-all duration-300 ${isSupExpanded ? 'bg-slate-50' : 'hover:bg-white hover:-translate-y-1 hover:shadow-lg'}`}
                                    >
                                      <div className="flex items-center gap-5">
                                        <div className="w-12 h-12 bg-slate-100 rounded-2xl flex items-center justify-center text-slate-400 group-hover:bg-orange-100 transition-colors">
                                          <Truck size={24} />
                                        </div>
                                        <h5 className="font-black text-slate-800 text-lg uppercase tracking-tight">{supplier?.name}</h5>
                                      </div>
                                      <div className="flex items-center gap-6">
                                        <div className="flex items-center gap-3">
                                          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-3 py-1 bg-slate-100 rounded-lg">{supplierOrders.length} KALEM ÜRÜN</span>
                                          <span className="text-xl font-black text-emerald-600 bg-white border border-emerald-100 px-5 py-2 rounded-xl shadow-sm">
                                            TUTAR: {supplierTotal.toLocaleString('tr-TR')} TL
                                          </span>
                                        </div>
                                        <div className={`transition-transform duration-300 text-slate-300 ${isSupExpanded ? 'rotate-180' : ''}`}>
                                          <ChevronDown size={24} />
                                        </div>
                                      </div>
                                    </div>

                                    {/* LEVEL 3: PRODUCT DETAILS */}
                                    {isSupExpanded && (
                                      <div className="px-8 py-4 border-t border-slate-100 space-y-3 animate-in fade-in duration-300">
                                        {supplierOrders.map(o => (
                                          <div key={o.id} className="p-5 bg-slate-50 rounded-2xl border border-slate-100 flex items-center justify-between hover:bg-white transition-all">
                                            <div>
                                              <p className="font-black text-slate-800 text-xl tracking-tighter leading-none">{o.product?.name}</p>
                                              <div className="flex items-center gap-3 mt-2">
                                                <span className="text-xs text-slate-500 font-bold uppercase tracking-tight">
                                                  {o.quantity} {o.product?.unit} • {o.price.toLocaleString('tr-TR')} TL / Birim
                                                </span>
                                              </div>
                                            </div>
                                            <div className="text-right">
                                              <p className="font-black text-slate-950 text-2xl tracking-tighter">
                                                {(o.quantity * o.price).toLocaleString('tr-TR')} TL
                                              </p>
                                              <p className="text-[9px] font-black text-emerald-500 tracking-[0.2em] uppercase mt-1">ARŞİVLENDİ</p>
                                            </div>
                                          </div>
                                        ))}
                                      </div>
                                    )}
                                  </div>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      );
                    })
                  )}
                </div>
              </section>
            </div>
          </div>
        )}

        {activeTab === 'RECOMMENDATIONS' && (
          <div className="max-w-7xl mx-auto animate-in fade-in duration-500">
            <h1 className="text-5xl font-black mb-10 text-slate-800 tracking-tight uppercase">Fiyat Analiz Merkezi</h1>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
              <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100 flex items-center gap-6">
                <div className="w-16 h-16 bg-emerald-500 text-white rounded-2xl flex items-center justify-center shadow-lg">
                  <TrendingUp size={32} />
                </div>
                <div>
                  <p className="text-xs font-black text-slate-400 uppercase tracking-widest mb-1">Mümkün Olan En Ucuz Toplam</p>
                  <p className="text-4xl font-black text-slate-800 leading-none">{costs.cheapest.toLocaleString('tr-TR')} TL</p>
                </div>
              </div>
              
              <div className={`p-8 rounded-[2.5rem] shadow-sm border flex items-center gap-6 transition-all ${costs.loss > 0 ? 'bg-red-50 border-red-100' : 'bg-blue-50 border-blue-100'}`}>
                <div className={`w-16 h-16 rounded-2xl flex items-center justify-center shadow-lg ${costs.loss > 0 ? 'bg-red-500 text-white' : 'bg-blue-500 text-white'}`}>
                  {costs.loss > 0 ? <AlertCircle size={32} /> : <Check size={32} />}
                </div>
                <div>
                  <p className="text-xs font-black uppercase tracking-widest mb-1">{costs.loss > 0 ? 'Mevcut Seçimden Kaybedilen Tutar' : 'Optimum Seçim Yapıldı'}</p>
                  <p className={`text-4xl font-black leading-none ${costs.loss > 0 ? 'text-red-600' : 'text-blue-600'}`}>
                    {costs.loss > 0 ? `+ ${costs.loss.toLocaleString('tr-TR')} TL` : '0 TL'}
                  </p>
                  {costs.loss > 0 && <p className="text-[10px] font-black text-red-400 uppercase mt-2">Daha pahalı tedarikçiler seçildi.</p>}
                </div>
              </div>
            </div>

            <div className="bg-white p-2 rounded-[4rem] shadow-2xl border border-slate-100 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[1000px]">
                  <thead>
                    <tr className="bg-slate-50/50">
                      <th className="px-10 py-12 w-[350px] border-r border-slate-100/50">
                        <span className="text-slate-400 text-[10px] font-black uppercase tracking-[0.4em] block mb-4">TALEP MATRİSİ</span>
                        <div className="h-2 w-16 bg-orange-500 rounded-full"></div>
                      </th>
                      {visibleSuppliers.map((s) => (
                        <th key={s.id} className="px-8 py-12 text-center border-r border-slate-100/50 last:border-0 group relative overflow-hidden">
                          <div className="flex flex-col items-center relative z-10">
                            <div className="w-16 h-16 bg-white rounded-3xl shadow-xl flex items-center justify-center text-slate-300 mb-6 border border-slate-100 group-hover:text-orange-500 transition-all">
                              <Truck size={32} />
                            </div>
                            <p className="font-black text-slate-900 text-xl tracking-tighter truncate max-w-[200px] leading-none mb-4 uppercase">{s.name}</p>
                            <button 
                              onClick={() => {
                                const selectedForThisSupplier = Object.keys(analysisSelection).filter(
                                  reqId => analysisSelection[reqId] === s.id
                                );
                                orderProductsBulk(s.id as string, selectedForThisSupplier);
                              }}
                              className="bg-slate-900 text-white px-8 py-3.5 rounded-2xl text-[10px] font-black hover:bg-orange-500 transition-all shadow-xl active:scale-95 uppercase tracking-[0.2em] w-full"
                            >
                              SEÇİLİLERİ SİPARİŞ VER
                            </button>
                          </div>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {pendingRequests.length === 0 ? (
                      <tr>
                        <td colSpan={visibleSuppliers.length + 1} className="py-40 text-center">
                          <div className="flex flex-col items-center gap-6 text-slate-200">
                            <ShoppingBag size={100} strokeWidth={1} />
                            <p className="font-black text-3xl uppercase tracking-widest text-slate-300">Analiz Edilecek Bekleyen Talep Yok</p>
                          </div>
                        </td>
                      </tr>
                    ) : (
                      pendingRequests.map((req: PurchaseRequest) => {
                        return (
                          <tr key={req.id} className="border-b border-slate-50 hover:bg-slate-50/50 transition-all group">
                            <td className="px-10 py-10 border-r border-slate-100/50">
                              <div className="flex flex-col">
                                <span className="text-[10px] font-black text-orange-500 uppercase tracking-widest mb-2">TALEP: {req.quantity} {req.product?.unit}</span>
                                <p className="font-black text-slate-900 text-2xl tracking-tighter leading-none">{req.product?.name}</p>
                                <p className="text-xs text-slate-400 font-bold mt-4 uppercase italic tracking-wider leading-relaxed">"{req.note || 'Talep notu yok'}"</p>
                              </div>
                            </td>
                            {visibleSuppliers.map(sup => {
                              const price = priceMatrix[req.id][sup.id];
                              const isWinner = winnersMap[req.id]?.supplierId === sup.id;
                              const isSelected = analysisSelection[req.id] === sup.id;

                              return (
                                <td 
                                  key={sup.id} 
                                  onClick={() => price && setAnalysisSelection({...analysisSelection, [req.id]: sup.id})}
                                  className={`px-8 py-10 text-center border-r border-slate-100/50 last:border-0 transition-all cursor-pointer ${isSelected ? 'bg-orange-50/30' : 'hover:bg-white/50'}`}
                                >
                                  {price ? (
                                    <div className={`relative inline-flex flex-col items-center p-6 rounded-[2rem] border-2 transition-all shadow-lg hover:scale-105 ${isSelected ? 'border-orange-500 bg-white ring-4 ring-orange-50' : isWinner ? 'bg-emerald-50 border-emerald-100' : 'bg-slate-50 border-slate-100'}`}>
                                      {isWinner && (
                                        <div className="absolute -top-3 -right-3 w-8 h-8 bg-yellow-400 text-white rounded-full flex items-center justify-center shadow-md animate-bounce">
                                          <Star size={16} fill="white" />
                                        </div>
                                      )}
                                      <p className="font-black text-slate-950 text-3xl tracking-tighter leading-none">{price} <span className="text-sm">TL</span></p>
                                      <span className={`text-[10px] font-black uppercase tracking-widest mt-3 ${isSelected ? 'text-orange-500' : isWinner ? 'text-emerald-500' : 'text-slate-400'}`}>
                                        {isSelected ? 'SEÇİLİ ÜRÜN' : isWinner ? 'EN UCUZ FİYAT' : 'ALTERNATİF'}
                                      </span>
                                    </div>
                                  ) : (
                                    <div className="text-slate-100 font-black flex flex-col items-center">
                                      <div className="w-10 h-1.5 bg-slate-50 rounded-full mb-2"></div>
                                      <span className="text-[9px] uppercase tracking-widest">Kayıt Bulunamadı</span>
                                    </div>
                                  )}
                                </td>
                              );
                            })}
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                  <tfoot className="bg-slate-900 text-white">
                    <tr>
                      <td className="px-10 py-10 border-r border-slate-800">
                        <span className="text-[10px] font-black uppercase tracking-[0.3em]">KOLON TOPLAMLARI</span>
                      </td>
                      {visibleSuppliers.map(sup => {
                        const supplierTotal = pendingRequests.reduce((sum, req) => {
                          if (analysisSelection[req.id] === sup.id) {
                            const p = priceMatrix[req.id][sup.id];
                            return sum + (p ? p * req.quantity : 0);
                          }
                          return sum;
                        }, 0);

                        return (
                          <td key={sup.id} className="px-8 py-10 text-center border-r border-slate-800 last:border-0">
                            <p className="text-3xl font-black tracking-tighter leading-none">{supplierTotal.toLocaleString('tr-TR')} TL</p>
                            <p className="text-[9px] font-black text-slate-500 tracking-widest mt-2 uppercase">SEÇİLİ KALEM TUTARI</p>
                          </td>
                        );
                      })}
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'OFFERS' && (
          <div className="max-w-5xl mx-auto animate-in fade-in duration-500">
            <h1 className="text-5xl font-black mb-10 text-slate-800 tracking-tight uppercase">Piyasa Teklif Havuzu</h1>
            
            <div className="bg-white p-10 rounded-[3rem] shadow-xl border border-slate-100 mb-16">
              <h3 className="text-2xl font-black mb-8">Dış Tedarikçi Teklif Kaydı</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                   <label className="text-[10px] font-black text-slate-400 uppercase ml-4 tracking-widest">Ürün</label>
                   <select
                    value={offerForm.product_id}
                    onChange={e => setOfferForm({...offerForm, product_id: e.target.value})}
                    className="w-full p-5 rounded-2xl border-2 border-slate-100 outline-none font-bold bg-white focus:border-orange-500"
                  >
                    <option value="">Seçiniz...</option>
                    {products.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                  </select>
                </div>
                <div className="space-y-2">
                   <label className="text-[10px] font-black text-slate-400 uppercase ml-4 tracking-widest">Tedarikçi</label>
                   <select
                    value={offerForm.supplier_id}
                    onChange={e => setOfferForm({...offerForm, supplier_id: e.target.value})}
                    className="w-full p-5 rounded-2xl border-2 border-slate-100 outline-none font-bold bg-white focus:border-orange-500"
                  >
                    <option value="">Seçiniz...</option>
                    {suppliers.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                  </select>
                </div>
                <div className="space-y-2">
                   <label className="text-[10px] font-black text-slate-400 uppercase ml-4 tracking-widest">Birim Fiyat (TL)</label>
                   <input
                    type="number" placeholder="0.00"
                    value={offerForm.price || ''} onChange={e => setOfferForm({...offerForm, price: Number(e.target.value)})}
                    className="w-full p-5 rounded-2xl border-2 border-slate-100 outline-none font-black text-2xl focus:border-orange-500"
                  />
                </div>
                <div className="space-y-2">
                   <label className="text-[10px] font-black text-slate-400 uppercase ml-4 tracking-widest">Marka Detayı</label>
                   <input
                    type="text" placeholder="Örn: Tat Gıda"
                    value={offerForm.brand} onChange={e => setOfferForm({...offerForm, brand: e.target.value})}
                    className="w-full p-5 rounded-2xl border-2 border-slate-100 outline-none font-bold focus:border-orange-500"
                  />
                </div>
                <button onClick={addOffer} className="col-span-full bg-slate-800 text-white p-6 rounded-3xl font-black text-2xl hover:bg-slate-700 transition-all shadow-xl active:scale-[0.98] mt-4">
                  TEKLİFİ SİSTEME DAHİL ET
                </button>
              </div>
            </div>

            <div className="space-y-6">
              <h3 className="text-xs font-black text-slate-400 uppercase tracking-[0.3em] ml-6 mb-4">Kayıtlı Teklifler (Tedarikçi Bazlı)</h3>
              
              {(() => {
                const uniqueOfferSuppliers = Array.from(new Set(offers.filter(o => o.supplier_id).map(o => o.supplier_id as string)));
                
                if (uniqueOfferSuppliers.length === 0) {
                  return (
                    <div className="bg-white p-20 rounded-[3rem] text-center text-slate-300 italic font-bold text-xl uppercase tracking-widest border border-slate-100">Henüz teklif kaydı bulunamadı.</div>
                  );
                }

                return uniqueOfferSuppliers.map(sId => {
                  const supplierOffers = offers.filter(o => o.supplier_id === sId);
                  const supplier = suppliers.find(s => s.id === sId);
                  const isExpanded = expandedOfferSuppliers[sId] || false;

                  return (
                    <div key={sId} className="group overflow-hidden bg-white rounded-[3rem] border border-slate-100 shadow-sm transition-all duration-300">
                      <div 
                        onClick={() => setExpandedOfferSuppliers({...expandedOfferSuppliers, [sId]: !isExpanded})}
                        className={`px-10 py-7 flex items-center justify-between cursor-pointer transition-all ${isExpanded ? 'bg-slate-900 text-white shadow-2xl' : 'hover:bg-slate-100 text-slate-700'}`}
                      >
                        <div className="flex items-center gap-6">
                          <div className={`p-4 rounded-2xl shadow-inner transition-colors ${isExpanded ? 'bg-slate-800 text-yellow-400' : 'bg-slate-50 text-slate-400'}`}>
                            <Tag size={28} style={{ color: !isExpanded ? '#FFD700' : '' }} />
                          </div>
                          <h4 className="font-black uppercase tracking-tight text-xl">{supplier?.name || 'Bilinmeyen Tedarikçi'}</h4>
                        </div>
                        <div className="flex items-center gap-6">
                          <span className={`text-[10px] font-black px-6 py-2 rounded-full shadow-sm tracking-widest uppercase ${isExpanded ? 'bg-slate-800 text-white' : 'bg-white text-slate-500'}`}>
                            {supplierOffers.length} AKTİF TEKLİF
                          </span>
                          <div className={`transition-transform duration-300 ${isExpanded ? 'rotate-180' : ''}`}>
                            <ChevronDown size={32} />
                          </div>
                        </div>
                      </div>

                      {isExpanded && (
                        <div className="p-8 space-y-4 bg-slate-50/50 animate-in fade-in slide-in-from-top-2 duration-300">
                          {supplierOffers.map(off => (
                            <div key={off.id} className="bg-white p-7 rounded-[2.5rem] border border-slate-200 flex items-center justify-between shadow-sm hover:shadow-xl transition-all group/item">
                              <div className="flex items-center gap-6">
                                <div className="w-14 h-14 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-300 group-hover/item:text-orange-500 transition-colors">
                                  <Package size={28} />
                                </div>
                                <div>
                                  <p className="font-black text-slate-800 text-2xl tracking-tighter leading-none">{off.product?.name}</p>
                                  <p className="text-[10px] text-slate-400 font-black mt-2 uppercase tracking-widest italic">{off.brand || 'Standart Marka'}</p>
                                </div>
                              </div>
                              <div className="flex items-center gap-10">
                                <div className="text-right">
                                  <p className="text-4xl font-black text-slate-950 tracking-tighter leading-none">{off.price} TL</p>
                                  <p className="text-[9px] font-black text-slate-300 tracking-widest mt-2 uppercase">GÜNCELLEME: {new Date(off.created_at).toLocaleDateString('tr-TR')}</p>
                                </div>
                                <button onClick={() => deleteItem('price_offers', off.id)} className="p-3 text-slate-200 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all opacity-0 group-hover/item:opacity-100">
                                  <Trash2 size={24} />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                });
              })()}
            </div>
          </div>
        )}
      </main>

      {/* Bulk Order Copy Modal */}
      {copyNote && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-xl flex items-center justify-center z-[100] p-6 animate-in fade-in duration-500">
          <div className="bg-white rounded-[4rem] shadow-2xl w-full max-w-2xl p-12 animate-in slide-in-from-bottom-12 duration-700">
            <div className="flex justify-center mb-10">
              <div className="w-24 h-24 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center shadow-inner ring-8 ring-emerald-50">
                <CheckCircle size={56} />
              </div>
            </div>
            <h3 className="text-4xl font-black text-center mb-3 text-slate-800 tracking-tighter uppercase leading-none">Sipariş Onaylandı</h3>
            <p className="text-center text-slate-400 font-bold mb-10 text-lg">Tedarikçi bazlı sipariş kaydı tamamlandı. Aşağıdaki metni kopyalayıp firmaya iletin.</p>
            
            <div className="bg-slate-900 p-10 rounded-[2.5rem] mb-10 relative group overflow-hidden shadow-2xl ring-4 ring-slate-100">
              <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:opacity-10 transition-opacity pointer-events-none">
                <Copy size={160} />
              </div>
              <pre className="text-lg font-mono text-emerald-400 whitespace-pre-wrap leading-relaxed relative z-10 selection:bg-emerald-500/30">
                {copyNote}
              </pre>
            </div>
            
            <div className="grid grid-cols-2 gap-6">
              <button 
                onClick={() => {
                  navigator.clipboard.writeText(copyNote);
                  alert('Sipariş fişi panoya kopyalandı! Şimdi istediğiniz platforma yapıştırıp gönderebilirsiniz.');
                }}
                className="bg-emerald-600 text-white py-6 rounded-3xl font-black text-xl flex items-center justify-center gap-4 hover:bg-emerald-700 transition-all shadow-xl active:scale-95 group"
              >
                <Copy size={28} className="group-hover:scale-110 transition-transform" /> METNİ KOPYALA
              </button>
              <button 
                onClick={() => setCopyNote(null)}
                className="bg-slate-100 text-slate-800 py-6 rounded-3xl font-black text-xl hover:bg-slate-200 transition-all active:scale-95"
              >
                MASAYA DÖN
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
