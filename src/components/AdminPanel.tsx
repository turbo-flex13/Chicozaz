import React, { useState, useEffect } from 'react';
import { 
  Lock, Settings, ShoppingBag, Layers, MessageSquare, ClipboardList, 
  TrendingUp, Users, Plus, Edit, Trash2, Check, X, Shield, RefreshCw, 
  Calendar, MapPin, Phone, MessageCircle, DollarSign, Upload, Eye
} from 'lucide-react';
import { Product, Review, Order, Color } from '../types';

interface AdminPanelProps {
  onClose: () => void;
  lang: 'en' | 'ar';
  storeInfo: any;
  products: Product[];
  reviews: Review[];
  orders: Order[];
  onRefresh: () => Promise<void>;
}

export default function AdminPanel({
  onClose,
  lang,
  storeInfo: initialStoreInfo,
  products: initialProducts,
  reviews: initialReviews,
  orders: initialOrders,
  onRefresh
}: AdminPanelProps) {
  const [password, setPassword] = useState('');
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [activeTab, setActiveTab] = useState<'dashboard' | 'products' | 'orders' | 'reviews' | 'settings'>('dashboard');

  // Local state mirrored from props/fetched
  const [storeInfo, setStoreInfo] = useState(initialStoreInfo);
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [reviews, setReviews] = useState<Review[]>(initialReviews);
  const [orders, setOrders] = useState<Order[]>(initialOrders);
  
  // Loading & Updating state trackers
  const [isUpdating, setIsUpdating] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  // Editing Product states
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  
  // Product Form states
  const [prodName, setProdName] = useState('');
  const [prodArabicName, setProdArabicName] = useState('');
  const [prodPrice, setProdPrice] = useState(0);
  const [prodCategory, setProdCategory] = useState<'dresses' | 'sets' | 'cardigans'>('dresses');
  const [prodDescription, setProdDescription] = useState('');
  const [prodArabicDescription, setProdArabicDescription] = useState('');
  const [prodImage, setProdImage] = useState('');
  const [prodImages, setProdImages] = useState<string[]>([]);
  const [prodSizes, setProdSizes] = useState<string[]>([]);
  const [prodDetails, setProdDetails] = useState<string[]>([]);
  const [prodArabicDetails, setProdArabicDetails] = useState<string[]>([]);
  const [prodIsBestSeller, setProdIsBestSeller] = useState(false);
  const [prodIsNewArrival, setProdIsNewArrival] = useState(false);

  // Manual Review Form states
  const [newRevName, setNewRevName] = useState('');
  const [newRevCity, setNewRevCity] = useState('Casablanca');
  const [newRevRating, setNewRevRating] = useState(5);
  const [newRevText, setNewRevText] = useState('');
  const [newRevArabicText, setNewRevArabicText] = useState('');
  const [newRevVerified, setNewRevVerified] = useState(true);

  // Authenticate on mount if token is saved
  useEffect(() => {
    const token = localStorage.getItem('chic_zaz_admin_token');
    if (token === 'admin-session-token-valid-chic-zaz') {
      setIsLoggedIn(true);
    }
  }, []);

  // Update states if props change
  useEffect(() => {
    setStoreInfo(initialStoreInfo);
    setProducts(initialProducts);
    setReviews(initialReviews);
    setOrders(initialOrders);
  }, [initialStoreInfo, initialProducts, initialReviews, initialOrders]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password })
      });
      if (res.ok) {
        localStorage.setItem('chic_zaz_admin_token', 'admin-session-token-valid-chic-zaz');
        setIsLoggedIn(true);
      } else {
        const err = await res.json();
        setLoginError(err.message || 'Invalid password');
      }
    } catch (e) {
      setLoginError('Error logging in. Make sure backend is running.');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('chic_zaz_admin_token');
    setIsLoggedIn(false);
  };

  const showSuccess = (msg: string) => {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(''), 4000);
  };

  // Helper to read and convert file to Base64
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>, isGallery = false) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result as string;
      if (isGallery) {
        setProdImages([...prodImages, base64String]);
        if (!prodImage) setProdImage(base64String); // set as main if empty
      } else {
        setProdImage(base64String);
        if (prodImages.length === 0) setProdImages([base64String]);
      }
    };
    reader.readAsDataURL(file);
  };

  // Settings Save
  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsUpdating(true);
    try {
      const res = await fetch('/api/store', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(storeInfo)
      });
      if (res.ok) {
        showSuccess('Store configurations updated successfully!');
        await onRefresh();
      } else {
        const err = await res.json();
        alert(`Failed to save settings: ${err.message || res.statusText}`);
      }
    } catch (err) {
      alert('Failed to save settings. Connection error.');
    } finally {
      setIsUpdating(false);
    }
  };

  // Add/Edit Product handlers
  const openAddProductModal = () => {
    setEditingProduct(null);
    setProdName('');
    setProdArabicName('');
    setProdPrice(199);
    setProdCategory('dresses');
    setProdDescription('');
    setProdArabicDescription('');
    setProdImage('');
    setProdImages([]);
    setProdSizes(['S', 'M', 'L', 'XL']);
    setProdDetails([
      'Fabric: High-quality comfortable fabric',
      'Origin: Proudly crafted in Casablanca, Morocco'
    ]);
    setProdArabicDetails([
      'القماش: ثوب عالي الجودة ومريح جداً',
      'المنشأ: صنع بكل فخر في الدار البيضاء، المغرب'
    ]);
    setProdIsBestSeller(false);
    setProdIsNewArrival(true);
    setIsProductModalOpen(true);
  };

  const openEditProductModal = (product: Product) => {
    setEditingProduct(product);
    setProdName(product.name);
    setProdArabicName(product.arabicName);
    setProdPrice(product.price);
    setProdCategory(product.category);
    setProdDescription(product.description || '');
    setProdArabicDescription(product.arabicDescription || '');
    setProdImage(product.image || '');
    setProdImages(product.images || (product.image ? [product.image] : []));
    setProdSizes(product.sizes || []);
    setProdDetails(product.details || []);
    setProdArabicDetails(product.arabicDetails || []);
    setProdIsBestSeller(!!product.isBestSeller);
    setProdIsNewArrival(!!product.isNewArrival);
    setIsProductModalOpen(true);
  };

  const handleProductSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prodName || !prodArabicName || !prodPrice) {
      alert('Please fill out Name, Arabic Name and Price');
      return;
    }

    const payload = {
      id: editingProduct ? editingProduct.id : undefined,
      name: prodName,
      arabicName: prodArabicName,
      price: Number(prodPrice),
      category: prodCategory,
      description: prodDescription,
      arabicDescription: prodArabicDescription,
      image: prodImage || 'https://picsum.photos/seed/chic/600/800',
      images: prodImages.length > 0 ? prodImages : [prodImage || 'https://picsum.photos/seed/chic/600/800'],
      colors: [],
      sizes: prodSizes,
      details: prodDetails,
      arabicDetails: prodArabicDetails,
      isBestSeller: prodIsBestSeller,
      isNewArrival: prodIsNewArrival
    };

    setIsUpdating(true);
    try {
      const url = editingProduct ? `/api/products/${editingProduct.id}` : '/api/products';
      const method = editingProduct ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        showSuccess(editingProduct ? 'Product updated successfully!' : 'Product added successfully!');
        setIsProductModalOpen(false);
        await onRefresh();
      } else {
        const err = await res.json();
        alert(`Failed to save product: ${err.message || res.statusText}`);
      }
    } catch (e) {
      alert('Failed to save product. Connection error.');
    } finally {
      setIsUpdating(false);
    }
  };

  const handleDeleteProduct = async (id: string) => {
    if (!confirm('Are you absolutely sure you want to delete this product?')) return;
    try {
      const res = await fetch(`/api/products/${id}`, { method: 'DELETE' });
      if (res.ok) {
        showSuccess('Product deleted successfully');
        await onRefresh();
      } else {
        const err = await res.json();
        alert(`Failed to delete product: ${err.message || res.statusText}`);
      }
    } catch (e) {
      alert('Failed to delete product. Connection error.');
    }
  };

  // Order status transitions
  const handleUpdateOrderStatus = async (id: string, currentStatus: string) => {
    let nextStatus: 'pending' | 'confirmed' | 'shipped' = 'pending';
    if (currentStatus === 'pending') nextStatus = 'confirmed';
    else if (currentStatus === 'confirmed') nextStatus = 'shipped';
    else return;

    try {
      const res = await fetch(`/api/orders/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus })
      });
      if (res.ok) {
        showSuccess(`Order status advanced to "${nextStatus}"`);
        await onRefresh();
      } else {
        const err = await res.json();
        alert(`Failed to update status: ${err.message || res.statusText}`);
      }
    } catch (e) {
      alert('Failed to update status. Connection error.');
    }
  };

  const handleDeleteOrder = async (id: string) => {
    if (!confirm('Are you sure you want to delete this order?')) return;
    try {
      const res = await fetch(`/api/orders/${id}`, { method: 'DELETE' });
      if (res.ok) {
        showSuccess('Order removed successfully');
        await onRefresh();
      } else {
        const err = await res.json();
        alert(`Failed to remove order: ${err.message || res.statusText}`);
      }
    } catch (e) {
      alert('Failed to remove order. Connection error.');
    }
  };

  // Review moderator
  const handleToggleReviewVerified = async (review: Review) => {
    try {
      const res = await fetch(`/api/reviews/${review.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ verified: !review.verified })
      });
      if (res.ok) {
        showSuccess('Review verified status updated');
        await onRefresh();
      } else {
        const err = await res.json();
        alert(`Failed to update review status: ${err.message || res.statusText}`);
      }
    } catch (e) {
      alert('Failed to update review status. Connection error.');
    }
  };

  const handleDeleteReview = async (id: string) => {
    if (!confirm('Are you sure you want to delete this review?')) return;
    try {
      const res = await fetch(`/api/reviews/${id}`, { method: 'DELETE' });
      if (res.ok) {
        showSuccess('Review deleted successfully');
        await onRefresh();
      } else {
        const err = await res.json();
        alert(`Failed to delete review: ${err.message || res.statusText}`);
      }
    } catch (e) {
      alert('Failed to delete review. Connection error.');
    }
  };

  const handleAddManualReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRevName || !newRevText) {
      alert('Please fill out reviewer name and review content');
      return;
    }

    const payload = {
      name: newRevName,
      city: newRevCity,
      rating: newRevRating,
      text: newRevText,
      arabicText: newRevArabicText || newRevText,
      verified: newRevVerified,
      date: new Date().toISOString().split('T')[0]
    };

    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        showSuccess('Manual review posted successfully!');
        setNewRevName('');
        setNewRevText('');
        setNewRevArabicText('');
        await onRefresh();
      } else {
        const err = await res.json();
        alert(`Failed to add review: ${err.message || res.statusText}`);
      }
    } catch (e) {
      alert('Failed to add review. Connection error.');
    }
  };

  // Calculations for dashboard
  const totalRevenue = orders
    .filter(o => o.status !== 'pending')
    .reduce((acc, o) => acc + o.total, 0);
  
  const pendingOrdersCount = orders.filter(o => o.status === 'pending').length;
  const averageRating = reviews.length > 0 
    ? (reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length).toFixed(1)
    : '5.0';

  if (!isLoggedIn) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
        <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-md w-full border border-neutral-100 relative">
          <button 
            onClick={onClose}
            className="absolute top-4 right-4 text-neutral-400 hover:text-neutral-600 transition-colors"
          >
            <X size={20} />
          </button>
          
          <div className="text-center mb-6">
            <div className="w-16 h-16 bg-brand-softbg rounded-full flex items-center justify-center text-brand-pink mx-auto mb-3">
              <Shield size={28} />
            </div>
            <h2 className="font-serif text-2xl font-bold text-neutral-900">Admin Login Portal</h2>
            <p className="text-xs text-neutral-400 mt-1">Provide your manager passcode to configure settings, inventory, reviews and orders.</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-neutral-700 uppercase tracking-wider mb-2">Password / Code</label>
              <div className="relative">
                <Lock size={16} className="absolute left-3.5 top-3.5 text-neutral-400" />
                <input 
                  type="password"
                  placeholder="Enter admin password (default: admin)"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-neutral-50 border border-neutral-200 rounded-xl pl-10 pr-4 py-3 text-sm focus:outline-hidden focus:border-brand-pink font-mono"
                  autoFocus
                />
              </div>
            </div>

            {loginError && (
              <p className="text-xs font-semibold text-rose-600 bg-rose-50 p-2.5 rounded-lg border border-rose-100">{loginError}</p>
            )}

            <button 
              type="submit"
              className="w-full py-3 bg-brand-pink hover:bg-brand-pink/90 text-white font-bold rounded-xl text-sm shadow-md transition-all duration-300"
            >
              Sign In to Dashboard
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 bg-neutral-100 flex flex-col overflow-hidden font-sans">
      {/* Admin Top Header */}
      <div className="bg-white border-b border-neutral-200 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="bg-brand-pink text-white p-2 rounded-lg">
            <Shield size={20} />
          </div>
          <div>
            <h1 className="font-serif text-lg font-bold text-neutral-900 flex items-center">
              {storeInfo?.name || "Store"} Management Center
              <span className="ml-2 bg-emerald-50 text-emerald-800 text-[9px] uppercase font-bold px-2 py-0.5 rounded-full border border-emerald-100">Live Backend</span>
            </h1>
            <p className="text-[10px] text-neutral-400">Configure catalog, settings, view customer reviews and orders</p>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          {successMsg && (
            <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-lg border border-emerald-100 mr-2 animate-pulse">
              {successMsg}
            </span>
          )}
          
          <button 
            onClick={async () => {
              setIsUpdating(true);
              await onRefresh();
              setIsUpdating(false);
              showSuccess('Refreshed data!');
            }}
            disabled={isUpdating}
            className="p-2 text-neutral-500 hover:text-neutral-900 hover:bg-neutral-50 rounded-lg transition-all"
            title="Refresh Data"
          >
            <RefreshCw size={18} className={isUpdating ? 'animate-spin' : ''} />
          </button>

          <button 
            onClick={handleLogout}
            className="px-3.5 py-1.5 bg-neutral-100 hover:bg-rose-50 text-neutral-600 hover:text-rose-700 font-bold text-xs rounded-lg transition-all"
          >
            Logout
          </button>
          
          <button 
            onClick={onClose}
            className="px-4 py-1.5 bg-brand-navy hover:bg-neutral-900 text-white font-bold text-xs rounded-lg transition-all"
          >
            View Live Site
          </button>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        {/* Sidebar Controls */}
        <div className="w-64 bg-white border-r border-neutral-200 flex flex-col py-6">
          <nav className="flex-1 px-4 space-y-1">
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${activeTab === 'dashboard' ? 'bg-brand-pink text-white shadow-md' : 'text-neutral-600 hover:bg-neutral-50 hover:text-neutral-900'}`}
            >
              <TrendingUp size={18} />
              <span>Overview Analytics</span>
            </button>
            <button
              onClick={() => setActiveTab('products')}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${activeTab === 'products' ? 'bg-brand-pink text-white shadow-md' : 'text-neutral-600 hover:bg-neutral-50 hover:text-neutral-900'}`}
            >
              <Layers size={18} />
              <span>Products Catalog ({products.length})</span>
            </button>
            <button
              onClick={() => setActiveTab('orders')}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${activeTab === 'orders' ? 'bg-brand-pink text-white shadow-md' : 'text-neutral-600 hover:bg-neutral-50 hover:text-neutral-900'}`}
            >
              <ClipboardList size={18} />
              <span>Store Orders ({orders.length})</span>
              {pendingOrdersCount > 0 && (
                <span className="bg-rose-500 text-white text-[9px] font-bold h-5 w-5 rounded-full flex items-center justify-center ml-auto">
                  {pendingOrdersCount}
                </span>
              )}
            </button>
            <button
              onClick={() => setActiveTab('reviews')}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${activeTab === 'reviews' ? 'bg-brand-pink text-white shadow-md' : 'text-neutral-600 hover:bg-neutral-50 hover:text-neutral-900'}`}
            >
              <MessageSquare size={18} />
              <span>Customer Reviews ({reviews.length})</span>
            </button>
            <button
              onClick={() => setActiveTab('settings')}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${activeTab === 'settings' ? 'bg-brand-pink text-white shadow-md' : 'text-neutral-600 hover:bg-neutral-50 hover:text-neutral-900'}`}
            >
              <Settings size={18} />
              <span>Store Settings</span>
            </button>
          </nav>
          
          <div className="px-6 py-4 border-t border-neutral-100">
            <div className="flex items-center space-x-2.5 text-neutral-400 text-xs">
              <Shield size={14} />
              <span>Secure Connection</span>
            </div>
          </div>
        </div>

        {/* Content Wrapper */}
        <div className="flex-1 bg-neutral-50 overflow-y-auto p-8">
          
          {/* TAB 1: DASHBOARD OVERVIEW */}
          {activeTab === 'dashboard' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
                <div className="bg-white p-6 rounded-2xl border border-neutral-200/85 shadow-xs flex items-center justify-between">
                  <div>
                    <span className="text-neutral-400 text-xs font-bold uppercase tracking-wider">Confirmed Sales</span>
                    <p className="font-serif text-2xl font-black text-neutral-900 mt-1">{totalRevenue} MAD</p>
                  </div>
                  <div className="bg-emerald-50 text-emerald-700 p-3.5 rounded-xl border border-emerald-100">
                    <DollarSign size={20} />
                  </div>
                </div>

                <div className="bg-white p-6 rounded-2xl border border-neutral-200/85 shadow-xs flex items-center justify-between">
                  <div>
                    <span className="text-neutral-400 text-xs font-bold uppercase tracking-wider">Total Orders</span>
                    <p className="font-serif text-2xl font-black text-neutral-900 mt-1">{orders.length}</p>
                  </div>
                  <div className="bg-brand-softbg text-brand-pink p-3.5 rounded-xl border border-brand-lightpink/30">
                    <ClipboardList size={20} />
                  </div>
                </div>

                <div className="bg-white p-6 rounded-2xl border border-neutral-200/85 shadow-xs flex items-center justify-between">
                  <div>
                    <span className="text-neutral-400 text-xs font-bold uppercase tracking-wider">Pending Status</span>
                    <p className="font-serif text-2xl font-black text-rose-600 mt-1">{pendingOrdersCount} Waiting</p>
                  </div>
                  <div className="bg-rose-50 text-rose-700 p-3.5 rounded-xl border border-rose-100">
                    <RefreshCw size={18} className="animate-spin" />
                  </div>
                </div>

                <div className="bg-white p-6 rounded-2xl border border-neutral-200/85 shadow-xs flex items-center justify-between">
                  <div>
                    <span className="text-neutral-400 text-xs font-bold uppercase tracking-wider">Average Rating</span>
                    <p className="font-serif text-2xl font-black text-amber-500 mt-1">{averageRating} / 5.0</p>
                  </div>
                  <div className="bg-amber-50 text-amber-600 p-3.5 rounded-xl border border-amber-100">
                    <MessageSquare size={20} />
                  </div>
                </div>
              </div>

              {/* Order quick stats & overview charts */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                
                {/* Recent Orders List */}
                <div className="bg-white p-6 rounded-2xl border border-neutral-200 shadow-xs">
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="font-serif text-base font-bold text-neutral-900">Recent Customer Orders</h3>
                    <button onClick={() => setActiveTab('orders')} className="text-xs font-bold text-brand-pink hover:underline">View All &rarr;</button>
                  </div>
                  
                  {orders.length === 0 ? (
                    <div className="py-8 text-center text-neutral-400 text-xs">No orders placed yet. Add items and place a test order on the main site!</div>
                  ) : (
                    <div className="divide-y divide-neutral-100">
                      {orders.slice(0, 5).map((ord) => (
                        <div key={ord.id} className="py-3 flex items-center justify-between">
                          <div>
                            <p className="text-sm font-bold text-neutral-900">{ord.customer.fullName}</p>
                            <p className="text-[10px] text-neutral-400">{ord.customer.city} | {ord.date} | {ord.items.length} items</p>
                          </div>
                          <div className="text-right">
                            <span className="text-sm font-bold text-neutral-900">{ord.total} MAD</span>
                            <span className={`block text-[9px] uppercase font-bold mt-0.5 ${ord.status === 'shipped' ? 'text-emerald-700' : ord.status === 'confirmed' ? 'text-brand-pink' : 'text-amber-600'}`}>
                              {ord.status}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Quick Reviews and feedback */}
                <div className="bg-white p-6 rounded-2xl border border-neutral-200 shadow-xs">
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="font-serif text-base font-bold text-neutral-900">Recent Reviews Moderation</h3>
                    <button onClick={() => setActiveTab('reviews')} className="text-xs font-bold text-brand-pink hover:underline">Manage All &rarr;</button>
                  </div>
                  
                  {reviews.length === 0 ? (
                    <div className="py-8 text-center text-neutral-400 text-xs">No customer reviews yet.</div>
                  ) : (
                    <div className="divide-y divide-neutral-100">
                      {reviews.slice(0, 4).map((rev) => (
                        <div key={rev.id} className="py-3.5">
                          <div className="flex justify-between text-xs">
                            <span className="font-bold text-neutral-900">{rev.name} ({rev.city})</span>
                            <span className="text-amber-500 font-bold font-mono">{'★'.repeat(rev.rating)}</span>
                          </div>
                          <p className="text-neutral-500 text-xs mt-1 italic line-clamp-2">"{rev.text}"</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: PRODUCTS CATALOG */}
          {activeTab === 'products' && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <div>
                  <h2 className="font-serif text-xl font-bold text-neutral-900">Catalog Inventory Management</h2>
                  <p className="text-xs text-neutral-400">Add, edit, change pricing, upload Base64 photos, or delete catalog products.</p>
                </div>
                <button
                  onClick={openAddProductModal}
                  className="bg-brand-pink hover:bg-brand-pink/90 text-white font-bold text-xs px-4 py-2.5 rounded-xl shadow-md flex items-center space-x-1.5 transition-all cursor-pointer"
                >
                  <Plus size={15} />
                  <span>Add New Product</span>
                </button>
              </div>

              {/* Products Table/Grid */}
              <div className="bg-white rounded-2xl border border-neutral-200 overflow-hidden shadow-xs">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-neutral-50 border-b border-neutral-200 text-neutral-400 font-bold uppercase tracking-wider">
                        <th className="p-4">Visual Image</th>
                        <th className="p-4">Product Name / Arabic</th>
                        <th className="p-4">Category</th>
                        <th className="p-4">Price (MAD)</th>
                        <th className="p-4">Colors & Sizes</th>
                        <th className="p-4 text-center">Badges</th>
                        <th className="p-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-100">
                      {products.map((p) => (
                        <tr key={p.id} className="hover:bg-neutral-50/50">
                          <td className="p-4">
                            <img 
                              src={p.image} 
                              alt={p.name} 
                              className="w-12 h-14 object-cover rounded-lg border border-neutral-100"
                              referrerPolicy="no-referrer"
                            />
                          </td>
                          <td className="p-4">
                            <p className="font-bold text-sm text-neutral-900">{p.name}</p>
                            <p className="text-[10px] text-neutral-400 font-mono italic mt-0.5">{p.arabicName}</p>
                            <p className="text-[10px] text-neutral-400 mt-0.5">ID: {p.id}</p>
                          </td>
                          <td className="p-4 capitalize font-semibold text-neutral-600">{p.category}</td>
                          <td className="p-4 font-bold text-sm text-brand-pink font-mono">{p.price} MAD</td>
                          <td className="p-4">
                            <div className="flex flex-wrap gap-1 max-w-xs mb-1">
                              {p.colors?.map((col, idx) => (
                                <span key={idx} className="w-4 h-4 rounded-full border border-neutral-200" style={{ backgroundColor: col.hex }} title={col.name} />
                              ))}
                            </div>
                            <p className="text-[10px] font-bold text-neutral-500">{p.sizes?.join(', ')}</p>
                          </td>
                          <td className="p-4 text-center space-y-1">
                            {p.isBestSeller && (
                              <span className="block mx-auto max-w-max bg-brand-softbg text-brand-navy text-[9px] uppercase font-bold px-2 py-0.5 rounded">Best Seller</span>
                            )}
                            {p.isNewArrival && (
                              <span className="block mx-auto max-w-max bg-rose-50 text-rose-700 text-[9px] uppercase font-bold px-2 py-0.5 rounded">New Arrival</span>
                            )}
                          </td>
                          <td className="p-4 text-right">
                            <div className="flex items-center justify-end space-x-1">
                              <button 
                                onClick={() => openEditProductModal(p)}
                                className="p-1.5 text-neutral-500 hover:text-neutral-900 hover:bg-neutral-100 rounded-md"
                                title="Edit Product"
                              >
                                <Edit size={14} />
                              </button>
                              <button 
                                onClick={() => handleDeleteProduct(p.id)}
                                className="p-1.5 text-rose-500 hover:text-rose-700 hover:bg-rose-50 rounded-md"
                                title="Delete Product"
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: STORE ORDERS */}
          {activeTab === 'orders' && (
            <div className="space-y-6">
              <div>
                <h2 className="font-serif text-xl font-bold text-neutral-900">Manage Received Store Orders</h2>
                <p className="text-xs text-neutral-400">View shipping details, confirm order statuses, or remove completed logs.</p>
              </div>

              {orders.length === 0 ? (
                <div className="bg-white p-12 text-center rounded-2xl border border-neutral-200">
                  <ClipboardList size={36} className="text-neutral-300 mx-auto mb-3" />
                  <p className="text-sm font-bold text-neutral-900">No orders logged yet.</p>
                  <p className="text-xs text-neutral-400 mt-1">Orders placed on the main site will appear here in real-time!</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {orders.map((ord) => (
                    <div key={ord.id} className="bg-white rounded-2xl border border-neutral-200/95 overflow-hidden shadow-xs flex flex-col md:flex-row">
                      {/* Left: Client info and notes */}
                      <div className="p-6 md:w-2/5 border-r border-neutral-100 bg-neutral-50/40">
                        <div className="flex justify-between items-start mb-3">
                          <div>
                            <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider">Order #{ord.id}</span>
                            <h4 className="text-sm font-black text-neutral-950 mt-0.5">{ord.customer.fullName}</h4>
                          </div>
                          <span className={`text-[10px] font-bold uppercase px-2 py-1 rounded-sm ${ord.status === 'shipped' ? 'bg-emerald-50 text-emerald-800' : ord.status === 'confirmed' ? 'bg-brand-softbg text-brand-navy' : 'bg-amber-50 text-amber-800'}`}>
                            {ord.status}
                          </span>
                        </div>

                        <div className="space-y-2.5 text-xs text-neutral-600">
                          <p className="flex items-center"><Phone size={14} className="text-neutral-400 mr-2 flex-shrink-0" /> <span className="font-mono">{ord.customer.phone}</span></p>
                          <p className="flex items-center"><MapPin size={14} className="text-neutral-400 mr-2 flex-shrink-0" /> <span>{ord.customer.city}</span></p>
                          <p className="text-neutral-500 font-medium pl-6">{ord.customer.address}</p>
                          {ord.customer.notes && (
                            <div className="bg-amber-50/50 rounded-lg p-2.5 border border-amber-100/50 text-[11px] text-amber-900 italic mt-2">
                              <strong>Client Note:</strong> "{ord.customer.notes}"
                            </div>
                          )}
                        </div>

                        <div className="mt-4 pt-4 border-t border-neutral-100 flex items-center justify-between text-xs">
                          <span className="text-neutral-400">Date Logged:</span>
                          <span className="font-bold text-neutral-700">{ord.date}</span>
                        </div>
                      </div>

                      {/* Right: Items ordered and action buttons */}
                      <div className="p-6 flex-1 flex flex-col justify-between">
                        <div>
                          <h5 className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider mb-3">Ordered Items</h5>
                          <div className="divide-y divide-neutral-100">
                            {ord.items.map((item, idx) => (
                              <div key={idx} className="py-2.5 flex items-center justify-between">
                                <div className="flex items-center space-x-3">
                                  <img 
                                    src={item.product?.image || 'https://picsum.photos/seed/chic/100/100'} 
                                    alt={item.product?.name} 
                                    className="w-8 h-10 object-cover rounded-md border border-neutral-100"
                                    referrerPolicy="no-referrer"
                                  />
                                  <div>
                                    <p className="text-xs font-bold text-neutral-900">{item.product?.name}</p>
                                    <p className="text-[10px] text-neutral-400">
                                      {item.selectedColor && (
                                        <>Color: <span className="font-semibold text-neutral-700">{item.selectedColor.name}</span> | </>
                                      )}
                                      Size: <span className="font-semibold text-neutral-700">{item.selectedSize}</span>
                                    </p>
                                  </div>
                                </div>
                                <div className="text-right text-xs">
                                  <p className="font-bold text-neutral-900">{item.product?.price} MAD</p>
                                  <p className="text-neutral-400">Qty: {item.quantity}</p>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>

                        <div className="mt-6 pt-4 border-t border-neutral-100 flex flex-col sm:flex-row items-center justify-between gap-4">
                          <div className="flex items-baseline space-x-1.5">
                            <span className="text-xs text-neutral-500">Order Grand Total:</span>
                            <span className="text-lg font-black text-brand-pink font-mono">{ord.total} MAD</span>
                            <span className="text-[10px] font-bold text-neutral-400">(Cash on Delivery)</span>
                          </div>

                          <div className="flex items-center space-x-2 w-full sm:w-auto">
                            {ord.status !== 'shipped' && (
                              <button
                                onClick={() => handleUpdateOrderStatus(ord.id, ord.status)}
                                className="flex-1 sm:flex-initial bg-brand-pink hover:bg-brand-pink/90 text-white font-bold text-xs px-4 py-2 rounded-xl shadow-xs flex items-center justify-center space-x-1.5 cursor-pointer"
                              >
                                <Check size={14} />
                                <span>{ord.status === 'pending' ? 'Confirm Order' : 'Mark as Shipped'}</span>
                              </button>
                            )}
                            
                            <a
                              href={`https://wa.me/${ord.customer.phone.replace('+', '').replace(/^0/, '212')}?text=${encodeURIComponent(`Salam ${ord.customer.fullName}, dynamic message from Chic & Zaz shop managers regarding your order #${ord.id}.`)}`}
                              target="_blank"
                              rel="noreferrer"
                              className="bg-emerald-600 hover:bg-emerald-700 text-white p-2 rounded-xl shadow-xs flex items-center justify-center"
                              title="Message Client on WhatsApp"
                            >
                              <MessageCircle size={15} />
                            </a>

                            <button
                              onClick={() => handleDeleteOrder(ord.id)}
                              className="border border-neutral-200 hover:bg-rose-50 hover:border-rose-100 text-neutral-400 hover:text-rose-600 p-2 rounded-xl transition-all cursor-pointer"
                              title="Delete Order"
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 4: REVIEWS MODERATION */}
          {activeTab === 'reviews' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Manual Review Addition */}
                <div className="bg-white p-6 rounded-2xl border border-neutral-200 shadow-xs h-fit space-y-4">
                  <h3 className="font-serif text-base font-bold text-neutral-900">Post Customer Review Manual</h3>
                  <p className="text-[11px] text-neutral-400">You can publish manual reviews yourself to populate the landing page!</p>

                  <form onSubmit={handleAddManualReview} className="space-y-3 text-xs">
                    <div>
                      <label className="block font-bold text-neutral-700 mb-1">Reviewer Name</label>
                      <input 
                        type="text" 
                        placeholder="e.g. Salma Bensouda"
                        value={newRevName}
                        onChange={(e) => setNewRevName(e.target.value)}
                        className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-3 py-2.5 focus:outline-hidden focus:border-brand-pink"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block font-bold text-neutral-700 mb-1">City</label>
                        <select
                          value={newRevCity}
                          onChange={(e) => setNewRevCity(e.target.value)}
                          className="w-full bg-white border border-neutral-200 rounded-xl px-3 py-2.5 focus:outline-hidden focus:border-brand-pink cursor-pointer"
                        >
                          {storeInfo?.cities?.map((c: string) => (
                            <option key={c} value={c}>{c}</option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block font-bold text-neutral-700 mb-1">Stars Rating</label>
                        <select
                          value={newRevRating}
                          onChange={(e) => setNewRevRating(Number(e.target.value))}
                          className="w-full bg-white border border-neutral-200 rounded-xl px-3 py-2.5 focus:outline-hidden focus:border-brand-pink font-bold text-amber-600 cursor-pointer"
                        >
                          <option value="5">★★★★★ (5)</option>
                          <option value="4">★★★★☆ (4)</option>
                          <option value="3">★★★☆☆ (3)</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block font-bold text-neutral-700 mb-1">Review Text (English)</label>
                      <textarea
                        rows={3}
                        placeholder="Wow! High quality dresses..."
                        value={newRevText}
                        onChange={(e) => setNewRevText(e.target.value)}
                        className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-3 py-2 focus:outline-hidden focus:border-brand-pink"
                      />
                    </div>

                    <div>
                      <label className="block font-bold text-neutral-700 mb-1">Review Text (Arabic)</label>
                      <textarea
                        rows={3}
                        placeholder="بصراحة الجودة رائعة جداً..."
                        value={newRevArabicText}
                        onChange={(e) => setNewRevArabicText(e.target.value)}
                        className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-3 py-2 focus:outline-hidden focus:border-brand-pink text-right"
                        dir="rtl"
                      />
                    </div>

                    <div className="flex items-center space-x-2 py-1">
                      <input 
                        type="checkbox" 
                        id="review-verified-toggle"
                        checked={newRevVerified}
                        onChange={(e) => setNewRevVerified(e.target.checked)}
                        className="h-4 w-4 text-brand-pink border-neutral-200 rounded-sm cursor-pointer"
                      />
                      <label htmlFor="review-verified-toggle" className="font-bold text-neutral-700 cursor-pointer">Mark as Verified Purchase</label>
                    </div>

                    <button
                      type="submit"
                      className="w-full py-3 bg-brand-pink hover:bg-brand-pink/90 text-white font-bold rounded-xl shadow-md cursor-pointer transition-all"
                    >
                      Publish Manual Review
                    </button>
                  </form>
                </div>

                {/* Reviews Moderator List */}
                <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-neutral-200 shadow-xs space-y-4">
                  <h3 className="font-serif text-base font-bold text-neutral-900">Moderate Customer Feedback</h3>
                  <p className="text-xs text-neutral-400">View customer inputs, toggle verified badges or delete reviews from catalog.</p>

                  <div className="divide-y divide-neutral-100">
                    {reviews.map((rev) => (
                      <div key={rev.id} className="py-4 flex flex-col sm:flex-row justify-between sm:items-center gap-4 text-xs">
                        <div className="space-y-1 max-w-lg">
                          <div className="flex items-center space-x-2">
                            <span className="font-bold text-neutral-900">{rev.name}</span>
                            <span className="text-neutral-400">({rev.city})</span>
                            <span className="text-amber-500 font-bold font-mono">{'★'.repeat(rev.rating)}</span>
                            {rev.verified && (
                              <span className="bg-emerald-50 text-emerald-800 text-[8px] uppercase font-bold px-1.5 py-0.5 rounded border border-emerald-100">Verified</span>
                            )}
                          </div>
                          <p className="text-neutral-600 italic">"{rev.text}"</p>
                          {rev.arabicText && rev.arabicText !== rev.text && (
                            <p className="text-neutral-400 italic text-right font-medium" dir="rtl">"{rev.arabicText}"</p>
                          )}
                          <p className="text-[10px] text-neutral-400">Posted on: {rev.date}</p>
                        </div>

                        <div className="flex items-center space-x-1.5 self-end sm:self-center">
                          <button
                            onClick={() => handleToggleReviewVerified(rev)}
                            className={`px-2.5 py-1.5 rounded-lg font-bold text-[10px] border transition-all cursor-pointer ${rev.verified ? 'bg-neutral-50 text-neutral-500 border-neutral-200' : 'bg-emerald-50 text-emerald-700 border-emerald-200'}`}
                          >
                            {rev.verified ? 'Unverify' : 'Verify'}
                          </button>
                          <button
                            onClick={() => handleDeleteReview(rev.id)}
                            className="p-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-lg border border-rose-100 transition-all cursor-pointer"
                            title="Delete Feedback"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: STORE SETTINGS */}
          {activeTab === 'settings' && (
            <div className="bg-white p-8 rounded-2xl border border-neutral-200 shadow-xs max-w-3xl">
              <h2 className="font-serif text-xl font-bold text-neutral-900 mb-1">Global Website Settings</h2>
              <p className="text-xs text-neutral-400 mb-6">Modify store metadata, delivery parameters, WhatsApp support links and secure managers credentials.</p>

              <form onSubmit={handleSaveSettings} className="space-y-5 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-bold text-neutral-700 mb-1.5">Store Name</label>
                    <input 
                      type="text" 
                      value={storeInfo.name}
                      onChange={(e) => setStoreInfo({ ...storeInfo, name: e.target.value })}
                      className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-3 focus:outline-hidden focus:border-brand-pink"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-neutral-700 mb-1.5">Store Name (Arabic)</label>
                    <input 
                      type="text" 
                      value={storeInfo.arabicName}
                      onChange={(e) => setStoreInfo({ ...storeInfo, arabicName: e.target.value })}
                      className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-3 focus:outline-hidden focus:border-brand-pink text-right"
                      dir="rtl"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-bold text-neutral-700 mb-1.5">WhatsApp Contact Link (Phone Format)</label>
                    <input 
                      type="text" 
                      value={storeInfo.whatsappNumber}
                      onChange={(e) => setStoreInfo({ ...storeInfo, whatsappNumber: e.target.value })}
                      className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-3 focus:outline-hidden focus:border-brand-pink font-mono"
                      placeholder="e.g. +212668772367"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-neutral-700 mb-1.5">Showroom Voice Line (Phone Number)</label>
                    <input 
                      type="text" 
                      value={storeInfo.phone}
                      onChange={(e) => setStoreInfo({ ...storeInfo, phone: e.target.value })}
                      className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-3 focus:outline-hidden focus:border-brand-pink font-mono"
                      placeholder="e.g. 0668772367"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="sm:col-span-2">
                    <label className="block font-bold text-neutral-700 mb-1.5">Atelier Showroom Address</label>
                    <input 
                      type="text" 
                      value={storeInfo.address}
                      onChange={(e) => setStoreInfo({ ...storeInfo, address: e.target.value })}
                      className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-3 focus:outline-hidden focus:border-brand-pink"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-neutral-700 mb-1.5">Plus Code Map Tag</label>
                    <input 
                      type="text" 
                      value={storeInfo.plusCode}
                      onChange={(e) => setStoreInfo({ ...storeInfo, plusCode: e.target.value })}
                      className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-3 focus:outline-hidden focus:border-brand-pink font-mono"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-bold text-neutral-700 mb-1.5">Casablanca Delivery Cost (MAD)</label>
                    <input 
                      type="number" 
                      value={storeInfo.deliveryFee || 0}
                      onChange={(e) => setStoreInfo({ ...storeInfo, deliveryFee: Number(e.target.value) })}
                      className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-3 focus:outline-hidden focus:border-brand-pink font-mono font-bold"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-neutral-700 mb-1.5">Change Admin Portal Passcode</label>
                    <input 
                      type="text" 
                      value={storeInfo.adminPassword || "admin"}
                      onChange={(e) => setStoreInfo({ ...storeInfo, adminPassword: e.target.value })}
                      className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-3 focus:outline-hidden focus:border-brand-pink font-mono font-bold"
                      placeholder="Code to log in next time"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-neutral-700 mb-1.5">Supported Shipping Cities (Comma-separated)</label>
                  <textarea 
                    rows={2}
                    value={storeInfo.cities?.join(', ')}
                    onChange={(e) => setStoreInfo({ ...storeInfo, cities: e.target.value.split(',').map(s => s.trim()).filter(Boolean) })}
                    className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-3 focus:outline-hidden focus:border-brand-pink font-semibold text-neutral-700"
                  />
                </div>

                <div className="pt-4 border-t border-neutral-100 flex justify-end">
                  <button
                    type="submit"
                    disabled={isUpdating}
                    className="bg-brand-pink hover:bg-brand-pink/90 text-white font-bold text-sm px-6 py-3 rounded-xl shadow-md transition-all cursor-pointer flex items-center space-x-2"
                  >
                    {isUpdating ? <RefreshCw size={15} className="animate-spin" /> : <Check size={15} />}
                    <span>Save Website Configurations</span>
                  </button>
                </div>
              </form>
            </div>
          )}

        </div>
      </div>

      {/* MODAL: ADD / EDIT PRODUCT */}
      {isProductModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-2xl p-6 max-w-2xl w-full border border-neutral-100 max-h-[90vh] overflow-y-auto relative my-8">
            <button 
              onClick={() => setIsProductModalOpen(false)}
              className="absolute top-4 right-4 text-neutral-400 hover:text-neutral-600 transition-colors"
            >
              <X size={20} />
            </button>

            <h3 className="font-serif text-lg font-bold text-neutral-900 mb-4">
              {editingProduct ? `Edit Catalog: ${editingProduct.name}` : 'Introduce New Catalog Product'}
            </h3>

            <form onSubmit={handleProductSubmit} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-neutral-700 mb-1">Product Name (English)</label>
                  <input 
                    type="text" 
                    value={prodName}
                    onChange={(e) => setProdName(e.target.value)}
                    className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-3.5 py-2.5 focus:outline-hidden focus:border-brand-pink"
                    placeholder="e.g. Modern Linen Kaftan"
                  />
                </div>
                <div>
                  <label className="block font-bold text-neutral-700 mb-1">Product Name (Arabic)</label>
                  <input 
                    type="text" 
                    value={prodArabicName}
                    onChange={(e) => setProdArabicName(e.target.value)}
                    className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-3.5 py-2.5 focus:outline-hidden focus:border-brand-pink text-right"
                    dir="rtl"
                    placeholder="مثال: قفطان الكتان العصري"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block font-bold text-neutral-700 mb-1">Price (MAD)</label>
                  <input 
                    type="number" 
                    value={prodPrice}
                    onChange={(e) => setProdPrice(Number(e.target.value))}
                    className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-3.5 py-2.5 focus:outline-hidden focus:border-brand-pink font-mono font-bold text-brand-pink"
                  />
                </div>
                <div>
                  <label className="block font-bold text-neutral-700 mb-1">Category</label>
                  <select
                    value={prodCategory}
                    onChange={(e) => setProdCategory(e.target.value as any)}
                    className="w-full bg-white border border-neutral-200 rounded-xl px-3.5 py-2.5 focus:outline-hidden focus:border-brand-pink cursor-pointer font-bold"
                  >
                    <option value="dresses">Dresses (فساتين)</option>
                    <option value="sets">Sets (أطقم من قطعتين)</option>
                    <option value="cardigans">Cardigans (كارديجان صوف)</option>
                  </select>
                </div>
                <div className="flex items-center space-x-4 self-center pt-4">
                  <label className="flex items-center space-x-1.5 cursor-pointer">
                    <input 
                      type="checkbox" 
                      checked={prodIsBestSeller}
                      onChange={(e) => setProdIsBestSeller(e.target.checked)}
                      className="h-4 w-4 rounded-sm"
                    />
                    <span className="font-bold text-neutral-600">Best Seller</span>
                  </label>
                  <label className="flex items-center space-x-1.5 cursor-pointer">
                    <input 
                      type="checkbox" 
                      checked={prodIsNewArrival}
                      onChange={(e) => setProdIsNewArrival(e.target.checked)}
                      className="h-4 w-4 rounded-sm"
                    />
                    <span className="font-bold text-neutral-600">New Arrival</span>
                  </label>
                </div>
              </div>

              {/* Description inputs */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-neutral-700 mb-1">Description (English)</label>
                  <textarea 
                    rows={3}
                    value={prodDescription}
                    onChange={(e) => setProdDescription(e.target.value)}
                    className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-3.5 py-2 focus:outline-hidden focus:border-brand-pink"
                  />
                </div>
                <div>
                  <label className="block font-bold text-neutral-700 mb-1">Description (Arabic)</label>
                  <textarea 
                    rows={3}
                    value={prodArabicDescription}
                    onChange={(e) => setProdArabicDescription(e.target.value)}
                    className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-3.5 py-2 focus:outline-hidden focus:border-brand-pink text-right"
                    dir="rtl"
                  />
                </div>
              </div>

              {/* Photo selector (Url or manual base64 file upload) */}
              <div className="bg-neutral-50 p-4 rounded-xl border border-neutral-200/60 space-y-3">
                <span className="block font-black text-neutral-700 uppercase tracking-wider text-[10px] mb-1">Product Visual Assets</span>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-bold text-neutral-600 mb-1">Image Asset (Public URL)</label>
                    <input 
                      type="text" 
                      value={prodImage}
                      onChange={(e) => {
                        setProdImage(e.target.value);
                        if (prodImages.length === 0) setProdImages([e.target.value]);
                      }}
                      className="w-full bg-white border border-neutral-200 rounded-xl px-3.5 py-2 focus:outline-hidden focus:border-brand-pink"
                      placeholder="https://images.unsplash.com/..."
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-neutral-600 mb-1">Upload File (Local disk - Converts to Base64)</label>
                    <div className="relative flex items-center justify-center border-2 border-dashed border-neutral-300 rounded-xl p-2.5 bg-white hover:bg-neutral-50 transition-all">
                      <input 
                        type="file" 
                        accept="image/*"
                        onChange={(e) => handleImageUpload(e, false)}
                        className="absolute inset-0 opacity-0 cursor-pointer"
                      />
                      <div className="flex items-center space-x-1.5 text-neutral-500 font-bold">
                        <Upload size={14} />
                        <span>Browse local picture...</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Display active image previews */}
                {prodImage && (
                  <div className="flex items-center space-x-3.5 pt-2">
                    <img src={prodImage} alt="main preview" className="w-16 h-20 object-cover rounded-lg border border-neutral-200" referrerPolicy="no-referrer" />
                    <div className="text-[10px] text-neutral-400">
                      <span className="font-bold text-neutral-700 block">Main Image loaded</span>
                      {prodImage.startsWith('data:') ? 'Stored as Base64 in JSON database.' : 'Referenced from remote URL.'}
                    </div>
                  </div>
                )}
              </div>

              {/* Product Images Gallery (CMS) */}
              <div className="bg-neutral-50 p-4 rounded-xl border border-neutral-200/60 space-y-3">
                <div className="flex justify-between items-center">
                  <span className="block font-black text-neutral-700 uppercase tracking-wider text-[10px]">Product Gallery (Multiple Images Support)</span>
                  <span className="text-[10px] text-neutral-400 font-bold">{prodImages.length} Images</span>
                </div>

                {/* Gallery Images Grid */}
                {prodImages.length > 0 ? (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {prodImages.map((img, idx) => {
                      const isMain = img === prodImage;
                      return (
                        <div key={idx} className="relative aspect-3/4 rounded-lg overflow-hidden border border-neutral-200 bg-white group shadow-xs">
                          <img 
                            src={img} 
                            alt={`Gallery ${idx}`} 
                            className="w-full h-full object-cover object-top" 
                            referrerPolicy="no-referrer"
                          />
                          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-between p-1.5 animate-fade-in">
                            <button
                              type="button"
                              onClick={() => {
                                const updated = prodImages.filter((_, i) => i !== idx);
                                setProdImages(updated);
                                if (isMain && updated.length > 0) {
                                  setProdImage(updated[0]);
                                } else if (updated.length === 0) {
                                  setProdImage('');
                                }
                              }}
                              className="self-end bg-rose-600 hover:bg-rose-700 text-white p-1 rounded-md transition-colors cursor-pointer"
                              title="Delete from gallery"
                            >
                              <Trash2 size={12} />
                            </button>
                            <button
                              type="button"
                              onClick={() => setProdImage(img)}
                              className={`w-full py-1 rounded-md text-[9px] font-bold text-center transition-all cursor-pointer ${isMain ? 'bg-amber-500 text-white' : 'bg-white hover:bg-neutral-100 text-neutral-800'}`}
                            >
                              {isMain ? '★ Main Image' : 'Set as Main'}
                            </button>
                          </div>
                          {isMain && (
                            <span className="absolute top-1.5 left-1.5 bg-amber-500 text-white text-[8px] font-bold px-1.5 py-0.5 rounded-sm shadow-sm">
                              MAIN
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="text-center py-4 text-neutral-400 text-xs">No gallery images added yet. Upload or add a URL below!</div>
                )}

                {/* Add to Gallery Helpers */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-neutral-200">
                  <div>
                    <label className="block text-neutral-500 mb-1 font-bold text-[10px]">Add Image URL to Gallery</label>
                    <div className="flex space-x-1.5">
                      <input 
                        type="text" 
                        placeholder="Paste image URL..."
                        id="new-gallery-url-input"
                        className="flex-1 bg-white border border-neutral-200 rounded-xl px-3 py-2 text-xs focus:outline-hidden focus:border-brand-pink"
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            const val = (e.target as HTMLInputElement).value.trim();
                            if (val) {
                              setProdImages([...prodImages, val]);
                              if (!prodImage) setProdImage(val);
                              (e.target as HTMLInputElement).value = '';
                            }
                          }
                        }}
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const el = document.getElementById('new-gallery-url-input') as HTMLInputElement;
                          const val = el?.value.trim();
                          if (val) {
                            setProdImages([...prodImages, val]);
                            if (!prodImage) setProdImage(val);
                            el.value = '';
                          }
                        }}
                        className="px-3 bg-brand-navy hover:bg-neutral-900 text-white font-bold rounded-xl text-[10px] transition-all cursor-pointer"
                      >
                        Add
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-neutral-500 mb-1 font-bold text-[10px]">Upload Gallery Image (Base64)</label>
                    <div className="relative flex items-center justify-center border-2 border-dashed border-neutral-300 rounded-xl p-2 bg-white hover:bg-neutral-50 transition-all">
                      <input 
                        type="file" 
                        accept="image/*"
                        onChange={(e) => handleImageUpload(e, true)}
                        className="absolute inset-0 opacity-0 cursor-pointer"
                      />
                      <div className="flex items-center space-x-1 text-neutral-500 font-bold text-[10px]">
                        <Upload size={12} />
                        <span>Browse file to gallery...</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Supported Sizes */}
              <div className="bg-neutral-50 p-4 rounded-xl border border-neutral-200/60 space-y-3">
                <span className="block font-black text-neutral-700 uppercase tracking-wider text-[10px]">Supported Sizes</span>
                
                {/* Standard size chips */}
                <div className="flex flex-wrap gap-2">
                  {['XS', 'S', 'M', 'L', 'XL', 'XXL', 'Standard'].map((sz) => {
                    const isSelected = prodSizes.includes(sz);
                    return (
                      <button
                        type="button"
                        key={sz}
                        onClick={() => {
                          if (isSelected) {
                            setProdSizes(prodSizes.filter(s => s !== sz));
                          } else {
                            setProdSizes([...prodSizes, sz]);
                          }
                        }}
                        className={`px-3 py-1.5 rounded-lg border text-[10px] font-bold transition-all cursor-pointer ${isSelected ? 'bg-brand-pink text-white border-brand-pink' : 'bg-white text-neutral-600 border-neutral-200 hover:border-neutral-400'}`}
                      >
                        {sz}
                      </button>
                    );
                  })}
                </div>

                <div>
                  <label className="block text-neutral-500 mb-1 font-bold text-[10px]">Custom Size Input (Comma separated if multiple)</label>
                  <input 
                    type="text" 
                    value={prodSizes.join(', ')}
                    onChange={(e) => setProdSizes(e.target.value.split(',').map(s => s.trim()).filter(Boolean))}
                    className="w-full bg-white border border-neutral-200 rounded-xl px-3.5 py-2 text-xs focus:outline-hidden focus:border-brand-pink font-bold"
                    placeholder="e.g. S, M, L, XL"
                  />
                </div>
              </div>

              {/* Key Highlights Details */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-neutral-700 mb-1">Bullet Specifications (English - One per line)</label>
                  <textarea 
                    rows={3}
                    value={prodDetails.join('\n')}
                    onChange={(e) => setProdDetails(e.target.value.split('\n').filter(Boolean))}
                    className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-3.5 py-2 focus:outline-hidden focus:border-brand-pink font-medium leading-relaxed"
                    placeholder="Fabric: Premium Linen&#10;Made in Casablanca, Morocco"
                  />
                </div>
                <div>
                  <label className="block font-bold text-neutral-700 mb-1">Bullet Specifications (Arabic - One per line)</label>
                  <textarea 
                    rows={3}
                    value={prodArabicDetails.join('\n')}
                    onChange={(e) => setProdArabicDetails(e.target.value.split('\n').filter(Boolean))}
                    className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-3.5 py-2 focus:outline-hidden focus:border-brand-pink text-right font-medium leading-relaxed"
                    dir="rtl"
                    placeholder="القماش: كتان فاخر&#10;صنع بكل فخر بالدار البيضاء"
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-neutral-100 flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setIsProductModalOpen(false)}
                  className="px-4 py-2.5 border border-neutral-200 hover:bg-neutral-50 rounded-xl font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isUpdating}
                  className="bg-brand-pink hover:bg-brand-pink/90 text-white font-bold px-6 py-2.5 rounded-xl shadow-md cursor-pointer transition-all flex items-center space-x-1.5"
                >
                  {isUpdating ? <RefreshCw size={13} className="animate-spin" /> : <Check size={13} />}
                  <span>{editingProduct ? 'Save Product Details' : 'Introduce Product'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
