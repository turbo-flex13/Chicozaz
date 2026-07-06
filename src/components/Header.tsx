import React, { useState } from 'react';
import { ShoppingBag, Menu, X, Globe, Phone } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { STORE_INFO } from '../data';

interface HeaderProps {
  lang: 'en' | 'ar';
  setLang: (lang: 'en' | 'ar') => void;
  cartCount: number;
  onCartClick: () => void;
  onNavigate: (section: string) => void;
  storeInfo?: any;
}

export default function Header({ lang, setLang, cartCount, onCartClick, onNavigate, storeInfo }: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const info = storeInfo || STORE_INFO;
  const isRtl = lang === 'ar';

  const menuItems = [
    { id: 'home', label: 'Home', arabic: 'الرئيسية' },
    { id: 'products', label: 'Shop Catalog', arabic: 'كتالوج التسوق' },
    { id: 'reviews', label: 'Reviews', arabic: 'آراء الزبناء' },
    { id: 'contact', label: 'Find Us', arabic: 'موقعنا واتصالنا' }
  ];

  const toggleLanguage = () => {
    setLang(lang === 'en' ? 'ar' : 'en');
  };

  const announcement = {
    en: "🚚 Cash on Delivery Across Morocco | Free Casablanca Delivery!",
    ar: "🚚 الدفع عند الاستلام في جميع أنحاء المغرب | التوصيل مجاني في الدار البيضاء!"
  };

  return (
    <header className="sticky top-0 z-40 w-full" id="site-header">
      {/* Announcement Bar */}
      <div className="bg-brand-navy text-neutral-100 text-xs py-2 px-4 text-center font-medium tracking-wide">
        <p dir={isRtl ? 'rtl' : 'ltr'}>{announcement[lang]}</p>
      </div>

      {/* Main Navigation */}
      <nav className="bg-white/85 backdrop-blur-md border-b border-brand-lightpink/40 py-3 px-4 sm:px-6 lg:px-8 shadow-xs">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          
          {/* Mobile Menu Trigger */}
          <button
            id="mobile-menu-btn"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 text-neutral-700 hover:text-brand-pink transition-colors"
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>

          {/* Logo & Brand Name */}
          <div className="flex items-center space-x-2 md:space-x-3 cursor-pointer" onClick={() => onNavigate('home')}>
            <div className="relative h-10 w-10 overflow-hidden rounded-full border border-brand-lightpink/50 bg-brand-softbg">
              <img
                src="/src/assets/images/brand_logo.jpg"
                alt="Chic&Zaz Logo"
                className="h-full w-full object-cover"
                referrerPolicy="no-referrer"
              />
            </div>
            <div className="flex flex-col text-left">
              <span className="font-serif text-lg md:text-xl font-bold tracking-tight text-brand-navy leading-none">
                {info.name}
              </span>
              <span className="text-[10px] font-medium tracking-wider text-brand-pink uppercase leading-none mt-1">
                Moroccan Brand
              </span>
            </div>
          </div>

          {/* Desktop Navigation Links */}
          <div className="hidden md:flex items-center space-x-8">
            {menuItems.map((item) => (
              <button
                key={item.id}
                id={`nav-${item.id}`}
                onClick={() => onNavigate(item.id)}
                className="text-sm font-medium text-neutral-600 hover:text-brand-pink transition-all duration-200 cursor-pointer hover:translate-y-[-1px]"
              >
                {isRtl ? item.arabic : item.label}
              </button>
            ))}
          </div>

          {/* Actions: Phone Quick Call, Language, Cart */}
          <div className="flex items-center space-x-2 md:space-x-4">
            {/* Quick Phone Call (Desktop/Mobile) */}
            <a
              href={`tel:${info.phone}`}
              className="hidden lg:flex items-center space-x-1.5 text-xs text-neutral-600 hover:text-brand-pink border border-brand-lightpink/30 rounded-full px-3 py-1.5 transition-colors bg-brand-softbg"
              id="header-phone-link"
            >
              <Phone size={13} className="text-brand-navy" />
              <span>{info.phone}</span>
            </a>

            {/* Language Toggle Button */}
            <button
              id="lang-toggle-btn"
              onClick={toggleLanguage}
              className="flex items-center space-x-1 p-2 text-neutral-700 hover:text-brand-pink transition-colors border border-brand-lightpink/30 rounded-full bg-brand-softbg hover:bg-brand-lightpink/10 text-xs font-semibold px-3"
            >
              <Globe size={15} className="text-brand-navy" />
              <span>{lang === 'en' ? 'العربية' : 'EN'}</span>
            </button>

            {/* Cart Button */}
            <button
              id="header-cart-btn"
              onClick={onCartClick}
              className="relative p-2 text-neutral-700 hover:text-brand-pink transition-colors border border-brand-lightpink/30 rounded-full bg-brand-softbg hover:bg-brand-lightpink/10"
            >
              <ShoppingBag size={20} />
              <AnimatePresence>
                {cartCount > 0 && (
                  <motion.span
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    exit={{ scale: 0 }}
                    className="absolute -top-1 -right-1 bg-brand-pink text-white text-[10px] font-bold rounded-full h-5 w-5 flex items-center justify-center shadow-md"
                  >
                    {cartCount}
                  </motion.span>
                )}
              </AnimatePresence>
            </button>
          </div>

        </div>
      </nav>

      {/* Mobile Drawer Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden w-full bg-white border-b border-brand-lightpink/40 shadow-lg overflow-hidden"
            id="mobile-drawer"
          >
            <div className="px-4 py-4 space-y-3 flex flex-col">
              {menuItems.map((item) => (
                <button
                  key={item.id}
                  id={`mobile-nav-${item.id}`}
                  onClick={() => {
                    onNavigate(item.id);
                    setMobileMenuOpen(false);
                  }}
                  className="w-full text-left py-2.5 px-3 rounded-lg text-sm font-medium text-neutral-700 hover:bg-brand-softbg hover:text-brand-pink transition-colors"
                >
                  {isRtl ? item.arabic : item.label}
                </button>
              ))}
              <div className="border-t border-brand-lightpink/20 pt-3 flex items-center justify-between px-3">
                <span className="text-xs text-neutral-500">{isRtl ? "مساعدة؟ اتصل بنا" : "Need help? Call us"}</span>
                <a
                  href={`tel:${info.phone}`}
                  className="flex items-center space-x-1.5 text-sm font-bold text-brand-navy bg-brand-lightpink/30 px-3 py-1.5 rounded-full"
                >
                  <Phone size={14} />
                  <span>{info.phone}</span>
                </a>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
