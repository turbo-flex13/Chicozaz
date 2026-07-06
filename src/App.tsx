import React, { useState, useEffect } from 'react';
import { 
  Phone, MapPin, MessageSquare, Star, Search, ArrowRight, 
  Clock, Heart, Sparkles, TrendingUp, Send, CheckCircle, Package, ArrowUpRight
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

import { STORE_INFO, PRODUCTS, REVIEWS } from './data';
import { Product, CartItem, Order, Review, Color } from './types';

// Component imports
import Header from './components/Header';
import Footer from './components/Footer';
import ProductCard from './components/ProductCard';
import ProductDetailsModal from './components/ProductDetailsModal';
import CartDrawer from './components/CartDrawer';
import CheckoutModal from './components/CheckoutModal';
import AdminPanel from './components/AdminPanel';

export default function App() {
  const [lang, setLang] = useState<'en' | 'ar'>('en');
  const [activeSection, setActiveSection] = useState<string>('home');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  
  // Dynamic Database State Loaded from Server
  const [productsList, setProductsList] = useState<Product[]>(PRODUCTS);
  const [storeInfo, setStoreInfo] = useState<typeof STORE_INFO>(STORE_INFO);
  const [reviewsList, setReviewsList] = useState<Review[]>(REVIEWS);
  const [allOrdersList, setAllOrdersList] = useState<Order[]>([]); // for AdminPanel
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Admin Panel Portal Toggle
  const [isAdminOpen, setIsAdminOpen] = useState(false);

  // Cart & Orders State
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [shippingCity, setShippingCity] = useState<string>('Casablanca');
  
  // Review State
  const [newReviewName, setNewReviewName] = useState('');
  const [newReviewCity, setNewReviewCity] = useState('Casablanca');
  const [newReviewText, setNewReviewText] = useState('');
  const [newReviewRating, setNewReviewRating] = useState(5);
  const [reviewSubmitted, setReviewSubmitted] = useState(false);

  // Contact Form State
  const [contactName, setContactName] = useState('');
  const [contactMessage, setContactMessage] = useState('');
  const [contactSubmitted, setContactSubmitted] = useState(false);

  // Modals & Drawers Toggles
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isQuickViewOpen, setIsQuickViewOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);

  const isRtl = lang === 'ar';

  const fetchAllData = async () => {
    try {
      const res = await fetch('/api/db');
      if (res.ok) {
        const data = await res.json();
        if (data.products) setProductsList(data.products);
        if (data.storeInfo) setStoreInfo(data.storeInfo);
        if (data.reviews) setReviewsList(data.reviews);
        if (data.orders) setAllOrdersList(data.orders);
      }
    } catch (e) {
      console.error("Failed to load live store data from Express backend", e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAllData();
  }, []);

  // Load cart from localStorage on mount (for persistent experience)
  useEffect(() => {
    try {
      const storedCart = localStorage.getItem('chic_zaz_cart');
      if (storedCart) {
        setCartItems(JSON.parse(storedCart));
      }
      const storedOrders = localStorage.getItem('chic_zaz_orders');
      if (storedOrders) {
        setOrders(JSON.parse(storedOrders));
      }
    } catch (e) {
      console.error("Could not load local storage", e);
    }
  }, []);

  // Save cart to localStorage on changes
  const saveCart = (items: CartItem[]) => {
    setCartItems(items);
    try {
      localStorage.setItem('chic_zaz_cart', JSON.stringify(items));
    } catch (e) {
      console.error(e);
    }
  };

  // Add to Cart handler
  const handleAddToCart = (product: Product, size: string, qty: number) => {
    const existingIndex = cartItems.findIndex(
      item => item.product.id === product.id && 
              item.selectedSize === size
    );

    let updatedCart = [...cartItems];
    if (existingIndex > -1) {
      updatedCart[existingIndex].quantity += qty;
    } else {
      updatedCart.push({
        product,
        selectedSize: size,
        quantity: qty
      });
    }
    saveCart(updatedCart);
  };

  // Cart actions
  const handleUpdateQty = (index: number, newQty: number) => {
    if (newQty < 1) return;
    let updatedCart = [...cartItems];
    updatedCart[index].quantity = newQty;
    saveCart(updatedCart);
  };

  const handleRemoveItem = (index: number) => {
    let updatedCart = cartItems.filter((_, idx) => idx !== index);
    saveCart(updatedCart);
  };

  const handleOrderCompleted = (order: Order) => {
    const updatedOrders = [order, ...orders];
    setOrders(updatedOrders);
    try {
      localStorage.setItem('chic_zaz_orders', JSON.stringify(updatedOrders));
    } catch (e) {
      console.error(e);
    }

    // Save order on Express database server
    fetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(order)
    })
      .then(res => res.json())
      .then(() => fetchAllData())
      .catch(err => console.error("Failed to persist order to backend server", err));

    // Clear cart
    saveCart([]);
    setIsCheckoutOpen(false);
    setIsCartOpen(false);
    
    // Switch view to see order history status
    setTimeout(() => {
      setActiveSection('orders');
    }, 1500);
  };

  // Quick view triggers
  const handleQuickView = (product: Product) => {
    setSelectedProduct(product);
    setIsQuickViewOpen(true);
  };

  // Submit Review
  const handleAddReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newReviewName.trim() || !newReviewText.trim()) return;

    const newRev: Review = {
      id: `rev-custom-${Date.now()}`,
      name: newReviewName,
      city: newReviewCity,
      rating: newReviewRating,
      text: newReviewText,
      arabicText: newReviewText,
      date: new Date().toISOString().split('T')[0],
      verified: true
    };

    // Save review on Express database server
    fetch('/api/reviews', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newRev)
    })
      .then(res => res.json())
      .then(() => fetchAllData())
      .catch(err => console.error("Failed to persist review to backend server", err));

    const updatedReviews = [newRev, ...reviewsList];
    setReviewsList(updatedReviews);
    setReviewSubmitted(true);
    
    // Reset form
    setNewReviewName('');
    setNewReviewText('');
    setNewReviewRating(5);
    setTimeout(() => setReviewSubmitted(false), 3000);
  };

  // Navigation router helper
  const handleNavigate = (sectionId: string) => {
    setActiveSection(sectionId);
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  // Filter products based on categories & search text
  const filteredProducts = productsList.filter(product => {
    const matchesCategory = categoryFilter === 'all' || product.category === categoryFilter;
    const matchesSearch = 
      product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.arabicName.includes(searchQuery) ||
      product.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.arabicDescription.includes(searchQuery);
    return matchesCategory && matchesSearch;
  });

  const cartCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);

  // Translation dictionaries
  const dict = {
    heroTag: { en: "CASABLANCA MODEST COUTURE", ar: "أزياء محتشمة من قلب الدار البيضاء" },
    heroTitle: { en: "Where Modesty Meets Modern Sophistication", ar: "حين تلتقي الحشمة بالأناقة العصرية" },
    heroSub: { en: "Chic & Zaz offers custom curated, ethically crafted dresses, kaftans, and knitted sets. Designed in Casablanca for the stylish, contemporary woman.", ar: "تقدم شيكوزاز قطعاً مصممة بعناية، ومصنوعة بأيدي أمهر الخياطين في الدار البيضاء. فساتين، قفاطين، وأطقم ريبد دافئة تناسب أسلوب حياتك الراقي." },
    ctaExplore: { en: "Explore Catalog", ar: "تصفحي الكتالوج" },
    ctaWhatsapp: { en: "Order via WhatsApp", ar: "اطلبي عبر الواتساب" },
    searchPlace: { en: "Search elegant dresses, matching sets...", ar: "ابحثي عن فساتين، أطقم محبوكة، كارديجان..." },
    catAll: { en: "All Collections", ar: "كل المجموعات" },
    catDresses: { en: "Elegant Dresses", ar: "الفساتين الأنيقة" },
    catSets: { en: "Cozy Ribbed Sets", ar: "الأطقم المريحة" },
    catCardigans: { en: "Cozy Cardigans", ar: "الكارديجان والجاكيتات" },
    bestSellersTitle: { en: "Flagship Best Sellers", ar: "القطع الأكثر مبيعاً ورواجاً" },
    bestSellersSub: { en: "Beloved by our boutique clients in Casablanca and across Morocco.", ar: "القطع المفضلة لدى زبنائنا في كازا وجميع مدن المغرب." },
    reviewsHeader: { en: "Customer Testimonials", ar: "ماذا يقول زبناؤنا؟" },
    reviewsSub: { en: "Real verified feedback from women who love our fabrics and tailoring.", ar: "آراء حقيقية من نساء جربن جودة الأقمشة وخياطة شيكوزاز الممتازة." },
    leaveReview: { en: "Write a Review", ar: "شاركينا رأيك وتجربتك" },
    revName: { en: "Your Name *", ar: "اسمك الكريم *" },
    revCity: { en: "City *", ar: "المدينة *" },
    revRating: { en: "Rating", ar: "التقييم" },
    revText: { en: "Tell us about your experience with our fabric/size...", ar: "اكتبي لنا عن جودة الثوب والمقاسات والتوصيل..." },
    revSuccess: { en: "Review submitted! Thank you so much.", ar: "تم إرسال تقييمك بنجاح! شكراً جزيلاً لكِ." },
    submitReviewBtn: { en: "Publish Review", ar: "نشر التقييم" },
    contactHeader: { en: "Visit or Call Us", ar: "زورونا أو تواصلوا معنا" },
    contactSub: { en: "Find us in Hay Smara, Casablanca, or call us for custom orders and sizing questions.", ar: "تفضلي بزيارتنا في حي سمارة بالدار البيضاء، أو اتصلي بنا لأي استفسار بخصوص المقاسات والطلبات." },
    contactFormTitle: { en: "Send us a Message", ar: "راسلينا مباشرة" },
    contactFormName: { en: "Name", ar: "الاسم" },
    contactFormMsg: { en: "Message / Question", ar: "الرسالة أو الاستفسار" },
    contactFormBtn: { en: "Send Message", ar: "إرسال الرسالة" },
    contactFormSuccess: { en: "Thank you! We will contact you on WhatsApp or phone shortly.", ar: "شكراً لكِ! سنتواصل معكِ فورا عبر الهاتف أو الواتساب." },
    addressCard: { en: "Our Address", ar: "عنوان المعرض" },
    phoneCard: { en: "Phone Number", ar: "رقم الهاتف والواتساب" },
    shippingCasa: { en: "Free Shipping Casa", ar: "شحن مجاني كازا" },
    shippingMorocco: { en: "Cash on Delivery", ar: "الدفع عند الاستلام" },
    
    // Order History tracking
    trackTitle: { en: "Your Order History", ar: "طلبياتكِ السابقة" },
    trackSub: { en: "Track and manage the orders you placed during this browser session.", ar: "تابعي حالة الطلبيات التي قمتِ بتأكيدها في هذه الجلسة." },
    orderReceived: { en: "Received", ar: "تم الاستلام" },
    orderVerifying: { en: "Confirming Call", ar: "في انتظار تأكيد الهاتف" },
    orderDispatched: { en: "Dispatched", ar: "خرجت للشحن" },
    noOrders: { en: "No orders placed yet.", ar: "لم تقومي بطلب أي قطعة بعد." },
    trackOrdersBtn: { en: "View Orders History", ar: "تتبع طلبياتي" }
  };

  return (
    <div className="min-h-screen bg-neutral-50 flex flex-col font-sans selection:bg-emerald-100 text-neutral-800" id="site-root" dir={isRtl ? 'rtl' : 'ltr'}>
      {/* Header element */}
      <Header
        lang={lang}
        setLang={setLang}
        cartCount={cartCount}
        onCartClick={() => setIsCartOpen(true)}
        onNavigate={handleNavigate}
        storeInfo={storeInfo}
      />

      {/* Hero Banner Section */}
      <section id="home" className="relative bg-[#f4ece3] overflow-hidden py-16 md:py-24 border-b border-[#e6dfd5]/50">
        {/* Subtle decorative background circles matching user palette */}
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-[#ca9533]/10 rounded-full filter blur-3xl pointer-events-none" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-[#ae7d21]/10 rounded-full filter blur-3xl pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center">
            
            {/* Left side: Typography content */}
            <div className={`lg:col-span-7 flex flex-col justify-center ${isRtl ? 'lg:text-right text-center lg:order-2' : 'lg:text-left text-center lg:order-1'}`}>
              
              {/* Visual highlight badge */}
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="inline-flex items-center space-x-2 bg-white/80 backdrop-blur-md border border-[#ca9533]/25 rounded-full px-4.5 py-1.5 mb-6 w-max mx-auto lg:mx-0 shadow-xs"
              >
                <Sparkles size={14} className="text-[#ca9533]" />
                <span className={`text-[10px] font-bold uppercase tracking-widest text-[#ca9533] ${isRtl ? 'mr-1.5' : 'ml-1.5'}`}>
                  {dict.heroTag[lang]}
                </span>
              </motion.div>

              {/* Main Title */}
              <motion.h1
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.15 }}
                className="font-serif text-4xl sm:text-5xl md:text-6xl font-black tracking-tight leading-[1.1] text-brand-navy"
              >
                {lang === 'en' ? (
                  <>
                    Discover Your <br className="hidden sm:inline" />
                    <span className="text-[#ca9533] underline decoration-[#ca9533]/30 decoration-wavy">Style Today!</span>
                  </>
                ) : (
                  <>
                    اكتشفي بريق <br className="hidden sm:inline" />
                    <span className="text-[#ca9533]">أناقتكِ اليوم!</span>
                  </>
                )}
              </motion.h1>

              {/* Sub-explanation */}
              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.25 }}
                className="text-sm sm:text-base text-neutral-600 mt-6 leading-relaxed max-w-xl mx-auto lg:mx-0"
              >
                {dict.heroSub[lang]}
              </motion.p>

              {/* Core Action Call buttons */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.35 }}
                className="flex flex-wrap gap-4 mt-8 justify-center lg:justify-start"
              >
                <button
                  onClick={() => handleNavigate('products')}
                  className="bg-[#ca9533] hover:bg-[#ae7d21] text-white font-extrabold text-xs tracking-wider uppercase px-8 py-4 rounded-full shadow-md hover:shadow-lg transition-all transform hover:scale-[1.01] flex items-center space-x-2 cursor-pointer"
                >
                  <span>{isRtl ? "تسوقي الآن" : "SHOP NOW"}</span>
                  <ArrowRight size={15} className={isRtl ? "rotate-180" : ""} />
                </button>

                <a
                  href={`https://wa.me/${storeInfo.whatsappNumber.replace('+', '')}`}
                  target="_blank"
                  rel="noreferrer"
                  className="bg-white hover:bg-neutral-50 text-brand-navy font-bold text-xs tracking-wide px-7 py-4 rounded-full transition-all border border-[#ca9533]/30 flex items-center space-x-2 shadow-xs"
                >
                  <MessageSquare size={15} className="text-[#ca9533]" />
                  <span>{dict.ctaWhatsapp[lang]}</span>
                </a>
              </motion.div>

            </div>

            {/* Right side: Elegant framed model image */}
            <div className={`lg:col-span-5 relative flex justify-center ${isRtl ? 'order-1 lg:order-1' : 'order-2 lg:order-2'}`}>
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.6 }}
                className="relative w-full max-w-sm sm:max-w-md aspect-3/4 rounded-[2rem] overflow-hidden border-8 border-white shadow-2xl"
              >
                <img
                  src="/src/assets/images/chic_model_hero.jpg"
                  alt="High Fashion Modest Model"
                  className="w-full h-full object-cover object-top hover:scale-[1.03] transition-transform duration-[1.2s] ease-out"
                  referrerPolicy="no-referrer"
                />
                
                {/* Subtle overlay gradient */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent pointer-events-none" />
              </motion.div>
              
              {/* Absolute gold decorative badge */}
              <div className="absolute -bottom-4 -right-4 bg-[#ca9533] text-white p-4.5 rounded-2xl shadow-xl hidden sm:block transform rotate-6 z-20">
                <p className="text-[9px] font-bold uppercase tracking-widest text-[#f3eee6]">Exclusive Brand</p>
                <h5 className="font-serif font-black text-sm">{storeInfo.name}</h5>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* Categories & High-End Feature Row */}
      <section className="bg-[#f3eee6] py-12 border-b border-[#e6dfd5]/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            
            {/* Left Block: White Premium Branding Block */}
            <div className="bg-white rounded-[1.5rem] border border-[#e6dfd5]/60 p-8 flex flex-col items-center justify-between text-center shadow-xs hover:shadow-md transition-all h-64">
              <div className="flex flex-col items-center mt-2">
                {/* Modern Minimalist Emblem */}
                <div className="w-12 h-12 rounded-full border border-[#ca9533]/40 flex items-center justify-center mb-4">
                  <span className="font-serif text-[#ca9533] text-sm font-bold tracking-widest">CZ</span>
                </div>
                <h4 className="font-serif text-base font-bold tracking-widest text-brand-navy">
                  {isRtl ? "الخياطة الرفيعة" : "CHIC COUTURE"}
                </h4>
                <p className="text-[11px] text-neutral-400 font-medium uppercase tracking-wider mt-1.5">
                  {isRtl ? "جودة الأقمشة والقصة المغربية" : "Premium fabrics & fit"}
                </p>
              </div>
              <button 
                onClick={() => handleNavigate('products')}
                className="text-xs font-bold text-[#ca9533] hover:text-[#ae7d21] underline underline-offset-4 tracking-wider uppercase mt-4 cursor-pointer"
              >
                {isRtl ? "اكتشفي المزيد" : "EXPLORE MORE"}
              </button>
            </div>

            {/* Middle Block: Matte Charcoal "Spring Collection" Call to Action */}
            <div className="bg-brand-navy text-white rounded-[1.5rem] p-8 flex flex-col items-center justify-between text-center shadow-lg relative overflow-hidden group h-64">
              {/* Ambient light ring */}
              <div className="absolute -top-10 -right-10 w-32 h-32 bg-[#ca9533]/15 rounded-full filter blur-xl pointer-events-none group-hover:scale-110 transition-transform duration-500" />
              
              <div className="flex flex-col items-center mt-2 z-10">
                <span className="text-[10px] font-bold text-[#ca9533] uppercase tracking-widest mb-1.5">
                  {isRtl ? "الموسم الجديد" : "NEW ARRIVALS"}
                </span>
                <h4 className="font-serif text-xl font-bold tracking-tight text-[#f3eee6]">
                  {isRtl ? "تشكيلة الربيع الدافئة" : "Spring Collection"}
                </h4>
                <p className="text-xs text-neutral-400 mt-2 max-w-[200px]">
                  {isRtl ? "فساتين وأطقم مريحة تناسب ذوقكِ" : "Cozy ribbed sets & elegant abaya dresses."}
                </p>
              </div>

              <button
                onClick={() => {
                  setCategoryFilter('all');
                  handleNavigate('products');
                }}
                className="bg-[#ca9533] hover:bg-[#ae7d21] text-white text-[11px] font-black tracking-widest uppercase px-6 py-3 rounded-full transition-all shadow-md hover:shadow-lg transform hover:scale-[1.01] z-10 cursor-pointer"
              >
                {isRtl ? "تسوقي الآن" : "SHOP NOW"}
              </button>
            </div>

            {/* Right Block: White Elegant "Exclusive Collections" Block */}
            <div className="bg-white rounded-[1.5rem] border border-[#e6dfd5]/60 p-8 flex flex-col items-center justify-between text-center shadow-xs hover:shadow-md transition-all h-64">
              <div className="flex flex-col items-center mt-2">
                <div className="w-12 h-12 rounded-full border border-[#ca9533]/40 flex items-center justify-center mb-4">
                  <Sparkles size={18} className="text-[#ca9533]" />
                </div>
                <h4 className="font-serif text-base font-bold tracking-widest text-brand-navy">
                  {isRtl ? "تصاميم حصرية" : "EXCLUSIVE LINE"}
                </h4>
                <p className="text-[11px] text-neutral-400 font-medium uppercase tracking-wider mt-1.5">
                  {isRtl ? "صنعت بكل حب في الدار البيضاء" : "Casablanca atelier creations"}
                </p>
              </div>
              <button 
                onClick={() => {
                  setCategoryFilter('sets');
                  handleNavigate('products');
                }}
                className="text-xs font-bold text-[#ca9533] hover:text-[#ae7d21] underline underline-offset-4 tracking-wider uppercase mt-4 cursor-pointer"
              >
                {isRtl ? "تصفحي الأطقم" : "VIEW COLLECTIONS"}
              </button>
            </div>

          </div>
        </div>
      </section>

      {/* Main Catalog Showcase section */}
      <main id="products" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
        
        {/* Title */}
        <div className={`mb-12 ${isRtl ? 'text-right' : 'text-left'}`}>
          <div className="inline-flex items-center space-x-1.5 bg-brand-softbg text-brand-navy text-[10px] font-bold uppercase tracking-widest px-3 py-1 rounded-full mb-3">
            <TrendingUp size={12} className="text-brand-pink" />
            <span>{isRtl ? "تصفحي قطعنا" : "Our Collection"}</span>
          </div>
          <h2 className="font-serif text-2xl md:text-3xl font-black text-neutral-950">
            {dict.bestSellersTitle[lang]}
          </h2>
          <p className="text-sm text-neutral-500 mt-2 leading-relaxed">
            {dict.bestSellersSub[lang]}
          </p>
        </div>

        {/* Dynamic Filters & Search Bars */}
        <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4 mb-10 pb-6 border-b border-neutral-100" dir={isRtl ? 'rtl' : 'ltr'}>
          
          {/* Search Box */}
          <div className="relative flex-1 max-w-md">
            <Search size={16} className={`absolute top-1/2 -translate-y-1/2 text-neutral-400 ${isRtl ? 'right-4.5' : 'left-4.5'}`} />
            <input
              type="text"
              id="catalog-search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={dict.searchPlace[lang]}
              className={`w-full bg-white border border-neutral-300 rounded-xl py-2.5 text-sm focus:outline-hidden focus:border-brand-pink focus:ring-1 focus:ring-brand-pink/30 ${isRtl ? 'pr-11 pl-4 text-right' : 'pl-11 pr-4'}`}
            />
          </div>

          {/* Category Filtering Swatches */}
          <div className="flex flex-wrap gap-2 justify-start">
            {[
              { id: 'all', label: dict.catAll[lang] },
              { id: 'dresses', label: dict.catDresses[lang] },
              { id: 'sets', label: dict.catSets[lang] },
              { id: 'cardigans', label: dict.catCardigans[lang] }
            ].map((cat) => (
              <button
                key={cat.id}
                id={`filter-btn-${cat.id}`}
                onClick={() => setCategoryFilter(cat.id)}
                className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${categoryFilter === cat.id ? 'bg-brand-navy text-white shadow-md scale-[1.02]' : 'bg-white text-neutral-700 border border-neutral-200 hover:border-brand-pink'}`}
              >
                {cat.label}
              </button>
            ))}
          </div>

        </div>

        {/* Catalog Grid */}
        {filteredProducts.length === 0 ? (
          <div className="text-center py-24 bg-white rounded-2xl border border-neutral-100 p-8">
            <p className="text-sm text-neutral-500">
              {isRtl ? "عذراً، لم نجد أي قطع تطابق بحثك حالياً." : "No apparel items found matching your search."}
            </p>
            <button
              onClick={() => {
                setSearchQuery('');
                setCategoryFilter('all');
              }}
              className="text-brand-navy text-xs font-semibold mt-4 hover:underline"
            >
              {isRtl ? "عرض كل المجموعات" : "Clear all filters"}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {filteredProducts.flatMap((prod, idx) => {
              const cards = [];
              
              if (idx === 2) {
                cards.push(
                  <motion.div
                    key="promo-card"
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-50px" }}
                    className="bg-[#faf7f2] rounded-2xl border-2 border-dashed border-[#ca9533]/30 p-8 flex flex-col justify-between items-center text-center shadow-xs relative overflow-hidden h-full min-h-[350px] group"
                  >
                    {/* Tiny decorative accents matching the reference image style */}
                    <div className="absolute top-4 text-[9px] text-[#ca9533] uppercase tracking-widest font-black">
                      - {isRtl ? "عرض الربيع الحصري" : "Spring Special Offering"} -
                    </div>
                    
                    <div className="flex flex-col items-center my-auto space-y-4">
                      <span className="text-[#ca9533] text-[10px] font-bold tracking-widest uppercase">Limited Time Offer</span>
                      <h3 className="font-serif text-4xl font-black text-brand-navy leading-none">
                        30% <span className="text-[#ca9533] block mt-1">OFF</span>
                      </h3>
                      <p className="text-[11px] text-neutral-500 font-medium max-w-[180px] leading-relaxed">
                        {isRtl ? "خصم مميز على قطع مختارة هذا الأسبوع فقط" : "Special atelier discounts on selected luxury matching sets."}
                      </p>
                    </div>

                    <button
                      onClick={() => {
                        setCategoryFilter('all');
                        handleNavigate('products');
                      }}
                      className="w-full bg-[#ca9533] hover:bg-[#ae7d21] text-white text-[11px] font-black tracking-widest uppercase py-3 rounded-full transition-all shadow-md transform hover:scale-[1.01] cursor-pointer"
                    >
                      {isRtl ? "اكتشفي العروض" : "SHOP NOW"}
                    </button>
                  </motion.div>
                );
              }
              
              cards.push(
                <ProductCard
                  key={prod.id}
                  product={prod}
                  lang={lang}
                  onQuickView={handleQuickView}
                />
              );
              
              return cards;
            })}
          </div>
        )}

      </main>

      {/* Order History tracking display (Only if orders exist in session!) */}
      {orders.length > 0 && (
        <section id="orders" className="bg-brand-softbg/60 py-16 border-t border-b border-brand-lightpink/30">
          <div className="max-w-4xl mx-auto px-4 sm:px-6">
            
            <div className={`mb-8 ${isRtl ? 'text-right' : 'text-left'}`}>
              <div className="inline-flex items-center space-x-1 bg-brand-lightpink text-brand-navy text-[9px] uppercase tracking-wider font-extrabold px-2.5 py-0.5 rounded">
                <Package size={11} className="mr-1" />
                <span>Live Order Tracker</span>
              </div>
              <h3 className="font-serif text-xl md:text-2xl font-black text-neutral-950 mt-1">
                {dict.trackTitle[lang]}
              </h3>
              <p className="text-xs text-neutral-500 mt-1">
                {dict.trackSub[lang]}
              </p>
            </div>

            <div className="space-y-4">
              {orders.map((ord, idx) => (
                <div key={ord.id} className="bg-white border border-brand-lightpink/30 rounded-2xl p-5 shadow-xs flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
                  
                  {/* Order Meta details */}
                  <div className={isRtl ? 'text-right' : 'text-left'}>
                    <span className="text-[10px] bg-neutral-100 font-mono font-bold text-neutral-700 px-2 py-0.5 rounded">
                      Ref: {ord.id}
                    </span>
                    <h5 className="font-bold text-sm text-neutral-900 mt-1.5">
                      {ord.customer.fullName} ({ord.customer.city})
                    </h5>
                    <p className="text-[11px] text-neutral-500 mt-0.5">
                      {ord.items.length} clothes ordered | Total: <span className="font-bold text-neutral-900">{ord.total} MAD</span>
                    </p>
                  </div>

                  {/* Shipment progress tracking */}
                  <div className="flex items-center space-x-6 relative">
                    <div className="flex items-center">
                      <span className="w-2.5 h-2.5 bg-brand-pink rounded-full flex-shrink-0" />
                      <span className={`text-xs font-bold text-neutral-900 ${isRtl ? 'mr-1.5' : 'ml-1.5'}`}>{dict.orderReceived[lang]}</span>
                    </div>
                    <div className="flex items-center opacity-45">
                      <span className="w-2.5 h-2.5 bg-neutral-300 rounded-full flex-shrink-0" />
                      <span className={`text-xs font-bold text-neutral-500 ${isRtl ? 'mr-1.5' : 'ml-1.5'}`}>{dict.orderVerifying[lang]}</span>
                    </div>
                  </div>

                  {/* Actions to re-send summary */}
                  <div>
                    <button
                      onClick={() => {
                        // Quick re-trigger WhatsApp
                        let text = `✨ *Chic&Zaz Boutique - RE-CONFIRM ORDER* ✨\n`;
                        text += `🆔 *Order Reference:* ${ord.id}\n`;
                        text += `👤 *Client:* ${ord.customer.fullName}\n`;
                        text += `💰 *Total to Pay:* *${ord.total} MAD*\n`;
                        text += `Please process my modest fashion shipment.`;
                        window.open(`https://wa.me/${storeInfo.whatsappNumber.replace('+', '')}?text=${encodeURIComponent(text)}`, '_blank');
                      }}
                      className="bg-brand-softbg hover:bg-brand-lightpink/20 text-brand-navy text-xs font-bold px-4 py-2 rounded-xl transition-colors inline-flex items-center space-x-1 cursor-pointer"
                    >
                      <MessageSquare size={13} className="text-brand-pink" />
                      <span>{isRtl ? "إرسال تذكير في WhatsApp" : "Re-send on WhatsApp"}</span>
                    </button>
                  </div>

                </div>
              ))}
            </div>

          </div>
        </section>
      )}

      {/* Testimonials & Verified Reviews Section */}
      <section id="reviews" className="bg-white py-16 md:py-24 border-t border-b border-neutral-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          {/* Header */}
          <div className={`mb-12 ${isRtl ? 'text-right' : 'text-left'}`}>
            <div className="inline-flex items-center space-x-1.5 bg-brand-softbg text-brand-navy text-[10px] font-bold uppercase tracking-widest px-3 py-1 rounded-full mb-3">
              <Star size={12} className="text-brand-pink fill-brand-pink" />
              <span>{isRtl ? "تقييمات زبنائنا" : "Happy Client Reviews"}</span>
            </div>
            <h2 className="font-serif text-2xl md:text-3xl font-black text-neutral-950">
              {dict.reviewsHeader[lang]}
            </h2>
            <p className="text-sm text-neutral-500 mt-2">
              {dict.reviewsSub[lang]}
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start" dir={isRtl ? 'rtl' : 'ltr'}>
            
            {/* Left side: Interactive feedback publish form (5 cols) */}
            <div className="lg:col-span-5 bg-brand-softbg/50 p-6 md:p-8 rounded-3xl border border-brand-lightpink/30 shadow-xs">
              <h3 className="font-serif text-lg font-bold text-neutral-950 mb-5 flex items-center space-x-1">
                <span>{dict.leaveReview[lang]}</span>
              </h3>

              {reviewSubmitted ? (
                <div className="p-6 bg-brand-softbg border border-brand-lightpink/30 rounded-2xl text-center space-y-3">
                  <CheckCircle size={32} className="text-brand-pink mx-auto" />
                  <p className="text-sm font-bold text-brand-navy">{dict.revSuccess[lang]}</p>
                </div>
              ) : (
                <form onSubmit={handleAddReview} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] font-bold text-neutral-800 uppercase tracking-wider mb-1.5">
                        {dict.revName[lang]}
                      </label>
                      <input
                        type="text"
                        required
                        value={newReviewName}
                        onChange={(e) => setNewReviewName(e.target.value)}
                        placeholder="Amina B."
                        className="w-full bg-white border border-neutral-300 rounded-xl px-3.5 py-2.5 text-xs focus:outline-hidden focus:border-brand-pink"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-neutral-800 uppercase tracking-wider mb-1.5">
                        {dict.revCity[lang]}
                      </label>
                      <select
                        value={newReviewCity}
                        onChange={(e) => setNewReviewCity(e.target.value)}
                        className="w-full bg-white border border-neutral-300 rounded-xl px-3.5 py-2.5 text-xs focus:outline-hidden focus:border-brand-pink cursor-pointer"
                      >
                        <option value="Casablanca">Casablanca</option>
                        {storeInfo.cities.filter((c: string) => c !== 'Casablanca').map((c: string) => (
                          <option key={c} value={c}>{c}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Rating selector */}
                  <div>
                    <label className="block text-[10px] font-bold text-neutral-800 uppercase tracking-wider mb-1.5">
                      {dict.revRating[lang]}
                    </label>
                    <div className="flex items-center space-x-1.5 justify-start">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setNewReviewRating(star)}
                          className="p-1 rounded-sm focus:outline-hidden transition-all cursor-pointer hover:scale-110"
                        >
                          <Star
                            size={18}
                            className={star <= newReviewRating ? "text-amber-500 fill-amber-500" : "text-neutral-300"}
                          />
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Feedback text */}
                  <div>
                    <label className="block text-[10px] font-bold text-neutral-800 uppercase tracking-wider mb-1.5">
                      {isRtl ? "ملاحظتك الكريمة *" : "Review Text *"}
                    </label>
                    <textarea
                      required
                      rows={3}
                      value={newReviewText}
                      onChange={(e) => setNewReviewText(e.target.value)}
                      placeholder={dict.revText[lang]}
                      className="w-full bg-white border border-neutral-300 rounded-xl px-3.5 py-2.5 text-xs focus:outline-hidden focus:border-brand-pink"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3 bg-brand-navy hover:bg-brand-slate text-white rounded-xl font-bold text-xs tracking-wider uppercase shadow-md transition-colors cursor-pointer"
                  >
                    {dict.submitReviewBtn[lang]}
                  </button>
                </form>
              )}
            </div>

            {/* Right side: Scannable list of reviews (7 cols) */}
            <div className="lg:col-span-7 space-y-6">
              {reviewsList.map((rev) => (
                <div key={rev.id} className="bg-neutral-50/45 p-6 rounded-2xl border border-neutral-100 flex flex-col space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="font-bold text-sm text-neutral-900">{rev.name}</span>
                      <span className="text-[10px] text-neutral-400 block mt-0.5">{rev.city} | {rev.date}</span>
                    </div>
                    {/* Star presentation */}
                    <div className="flex items-center space-x-0.5">
                      {Array.from({ length: 5 }).map((_, idx) => (
                        <Star
                          key={idx}
                          size={13}
                          className={idx < rev.rating ? "text-amber-500 fill-amber-500" : "text-neutral-300"}
                        />
                      ))}
                    </div>
                  </div>
                  <p className="text-xs text-neutral-600 leading-relaxed font-normal">
                    {isRtl && rev.arabicText ? rev.arabicText : rev.text}
                  </p>
                  {rev.verified && (
                    <span className="inline-flex items-center text-[9px] font-bold text-brand-pink bg-brand-lightpink/30 px-2 py-0.5 rounded w-max">
                      ✓ Verified Buyer
                    </span>
                  )}
                </div>
              ))}
            </div>

          </div>

        </div>
      </section>

      {/* Find Us, Contact and Location Section */}
      <section id="contact" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
        
        {/* Header */}
        <div className={`mb-12 ${isRtl ? 'text-right' : 'text-left'}`}>
          <div className="inline-flex items-center space-x-1.5 bg-brand-softbg text-brand-navy text-[10px] font-bold uppercase tracking-widest px-3 py-1 rounded-full mb-3">
            <MapPin size={12} className="text-brand-pink" />
            <span>{isRtl ? "موقع ورشتنا واتصالنا" : "Contact & Visit Us"}</span>
          </div>
          <h2 className="font-serif text-2xl md:text-3xl font-black text-neutral-950">
            {dict.contactHeader[lang]}
          </h2>
          <p className="text-sm text-neutral-500 mt-2 leading-relaxed">
            {dict.contactSub[lang]}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch" dir={isRtl ? 'rtl' : 'ltr'}>
          
          {/* Left Side: Contact Form (6 cols) */}
          <div className="lg:col-span-6 bg-white p-6 md:p-8 rounded-3xl border border-neutral-100 shadow-xs flex flex-col">
            <h3 className="font-serif text-lg font-bold text-neutral-950 mb-5">
              {dict.contactFormTitle[lang]}
            </h3>

            {contactSubmitted ? (
              <div className="flex-1 flex flex-col items-center justify-center p-6 bg-brand-softbg border border-brand-lightpink/30 rounded-2xl text-center space-y-3">
                <CheckCircle size={32} className="text-brand-pink" />
                <p className="text-sm font-bold text-brand-navy">{dict.contactFormSuccess[lang]}</p>
                <button
                  onClick={() => setContactSubmitted(false)}
                  className="text-xs text-neutral-600 hover:underline mt-2"
                >
                  {isRtl ? "إرسال رسالة أخرى" : "Send another message"}
                </button>
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!contactName.trim() || !contactMessage.trim()) return;
                  setContactSubmitted(true);
                  setContactName('');
                  setContactMessage('');
                }}
                className="space-y-4 flex-1 flex flex-col"
              >
                <div>
                  <label className="block text-[10px] font-bold text-neutral-800 uppercase tracking-wider mb-1.5">
                    {dict.contactFormName[lang]}
                  </label>
                  <input
                    type="text"
                    required
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    placeholder="Siham A."
                    className="w-full bg-neutral-50 border border-neutral-300 rounded-xl px-3.5 py-3 text-xs focus:outline-hidden focus:border-brand-pink"
                  />
                </div>

                <div className="flex-1 flex flex-col">
                  <label className="block text-[10px] font-bold text-neutral-800 uppercase tracking-wider mb-1.5">
                    {dict.contactFormMsg[lang]}
                  </label>
                  <textarea
                    required
                    rows={4}
                    value={contactMessage}
                    onChange={(e) => setContactMessage(e.target.value)}
                    placeholder="Sizing help, custom colors..."
                    className="w-full bg-neutral-50 border border-neutral-300 rounded-xl px-3.5 py-3 text-xs focus:outline-hidden focus:border-brand-pink flex-1 min-h-[120px]"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3.5 bg-brand-navy hover:bg-brand-slate text-white rounded-xl font-bold text-xs tracking-wider uppercase shadow-md transition-colors cursor-pointer mt-4"
                >
                  {dict.contactFormBtn[lang]}
                </button>
              </form>
            )}
          </div>

          {/* Right Side: Maps information card and Location Coordinates (6 cols) */}
          <div className="lg:col-span-6 flex flex-col justify-between space-y-6">
            
            {/* Direct Information details */}
            <div className="bg-neutral-50 p-6 rounded-3xl border border-neutral-100 shadow-xs space-y-5">
              
              {/* Address card */}
              <div className="flex items-start space-x-3.5 justify-start">
                <MapPin size={22} className="text-emerald-700 flex-shrink-0 mt-0.5" />
                <div className={isRtl ? 'mr-3 text-right' : 'text-left'}>
                  <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider">Showroom Address</span>
                  <h4 className="font-bold text-sm text-neutral-900 mt-0.5">{storeInfo.name} Boutique</h4>
                  <p className="text-xs text-neutral-600 mt-1.5 leading-relaxed">
                    {storeInfo.address}
                  </p>
                  <p className="text-[11px] font-mono font-semibold text-emerald-800 mt-2">
                    📍 Coordinates Plus Code: {storeInfo.plusCode}
                  </p>
                </div>
              </div>

              {/* Call details */}
              <div className="flex items-start space-x-3.5 justify-start pt-3 border-t border-neutral-100">
                <Phone size={20} className="text-emerald-700 flex-shrink-0 mt-0.5" />
                <div className={isRtl ? 'mr-3 text-right' : 'text-left'}>
                  <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider">Phone & WhatsApp Support</span>
                  <p className="text-xs text-neutral-600 mt-0.5">Call us or text us for instant answers</p>
                  <div className="flex flex-wrap items-center gap-3 mt-2.5">
                    <a
                      href={`tel:${storeInfo.phone}`}
                      className="bg-white border border-neutral-200 px-3 py-1.5 rounded-lg text-xs font-bold text-neutral-800 hover:bg-neutral-100 inline-flex items-center space-x-1"
                    >
                      <Phone size={12} className="text-brand-pink" />
                      <span>{storeInfo.phone}</span>
                    </a>
                    <a
                      href={`https://wa.me/${storeInfo.whatsappNumber.replace('+', '')}`}
                      target="_blank"
                      rel="noreferrer"
                      className="bg-brand-pink text-white px-3 py-1.5 rounded-lg text-xs font-bold hover:bg-brand-pink/90 inline-flex items-center space-x-1"
                    >
                      <MessageSquare size={12} />
                      <span>{isRtl ? "تواصل واتساب" : "WhatsApp Chat"}</span>
                    </a>
                  </div>
                </div>
              </div>

            </div>

            {/* Decorative Map Card to prompt direct Google Maps navigation */}
            <div className="flex-1 bg-gradient-to-br from-brand-navy to-brand-darkest p-6 rounded-3xl text-white relative overflow-hidden flex flex-col justify-between shadow-lg">
              
              {/* Background Map lines vector art decor */}
              <div className="absolute inset-0 z-0 opacity-15 bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:16px_16px]" />

              <div className="relative z-10" dir={isRtl ? 'rtl' : 'ltr'}>
                <span className="text-[9px] font-bold uppercase tracking-widest text-brand-lightpink">Google Maps Integration</span>
                <h4 className="font-serif text-lg font-bold tracking-tight mt-1">Easy Casablanca Location</h4>
                <p className="text-xs text-neutral-300 mt-2 max-w-sm leading-relaxed">
                  We are situated in the heart of Hay Smara. You can click below to open exact walking or driving directions on your phone's GPS.
                </p>
              </div>

              <div className="relative z-10 pt-6 flex justify-start">
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(storeInfo.address)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="bg-white text-neutral-900 hover:bg-brand-lightpink/20 px-4 py-2.5 rounded-xl text-xs font-bold shadow-md inline-flex items-center space-x-1.5 transition-colors"
                >
                  <span>{isRtl ? "الحصول على الاتجاهات" : "Get Driving Directions"}</span>
                  <ArrowUpRight size={14} className="text-brand-pink" />
                </a>
              </div>

            </div>

          </div>

        </div>

      </section>

      {/* Footer element */}
      <Footer 
        lang={lang} 
        storeInfo={storeInfo} 
        onAdminClick={() => setIsAdminOpen(true)} 
      />

      {/* --- Overlay Modals & Sidebar Drawers --- */}

      {/* Cart Drawer */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cartItems={cartItems}
        lang={lang}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        shippingCity={shippingCity}
        setShippingCity={setShippingCity}
        storeInfo={storeInfo}
        onCheckout={() => {
          setIsCartOpen(false);
          setIsCheckoutOpen(true);
        }}
      />

      {/* Product Quick View Details Modal */}
      <ProductDetailsModal
        product={selectedProduct}
        isOpen={isQuickViewOpen}
        onClose={() => setIsQuickViewOpen(false)}
        lang={lang}
        onAddToCart={handleAddToCart}
      />

      {/* Checkout form Modal */}
      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        cartItems={cartItems}
        lang={lang}
        shippingCity={shippingCity}
        onOrderCompleted={handleOrderCompleted}
        storeInfo={storeInfo}
      />

      {/* Admin Panel Portal */}
      {isAdminOpen && (
        <AdminPanel
          onClose={() => setIsAdminOpen(false)}
          lang={lang}
          storeInfo={storeInfo}
          products={productsList}
          reviews={reviewsList}
          orders={allOrdersList}
          onRefresh={fetchAllData}
        />
      )}

    </div>
  );
}

