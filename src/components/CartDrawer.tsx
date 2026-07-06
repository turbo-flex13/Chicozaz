import React from 'react';
import { X, Plus, Minus, Trash2, ArrowRight, ShoppingBag } from 'lucide-react';
import { CartItem } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { STORE_INFO } from '../data';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems: CartItem[];
  lang: 'en' | 'ar';
  onUpdateQty: (index: number, newQty: number) => void;
  onRemoveItem: (index: number) => void;
  onCheckout: () => void;
  shippingCity: string;
  setShippingCity: (city: string) => void;
  storeInfo?: any;
}

export default function CartDrawer({
  isOpen,
  onClose,
  cartItems,
  lang,
  onUpdateQty,
  onRemoveItem,
  onCheckout,
  shippingCity,
  setShippingCity,
  storeInfo
}: CartDrawerProps) {
  const isRtl = lang === 'ar';
  const info = storeInfo || STORE_INFO;

  // Subtotal Calculation
  const subtotal = cartItems.reduce((acc, item) => acc + item.product.price * item.quantity, 0);

  // Dynamic Shipping Fee (Free in Casablanca, 35 MAD elsewhere)
  const shippingFee = shippingCity === 'Casablanca' || shippingCity === '' ? 0 : 35;
  const total = subtotal > 0 ? subtotal + shippingFee : 0;

  const t = {
    title: { en: "Your Bag", ar: "سلة التسوق الخاصة بك" },
    empty: { en: "Your bag is empty", ar: "سلة التسوق فارغة حالياً" },
    emptySub: { en: "Browse our elegant dresses and sets to add items.", ar: "تصفحي مجموعاتنا الراقية لإضافة قطع أنيقة لسلتك." },
    subtotal: { en: "Subtotal", ar: "المجموع الفرعي" },
    shipping: { en: "Delivery Fee", ar: "تكلفة التوصيل" },
    shippingSub: { en: "(Free in Casablanca)", ar: "(مجاني في الدار البيضاء)" },
    shippingCasa: { en: "Casablanca", ar: "الدار البيضاء" },
    shippingOther: { en: "Other Cities (Rabat, etc.)", ar: "مدن أخرى (+35 د.م.)" },
    total: { en: "Total Amount", ar: "المجموع الإجمالي" },
    checkoutBtn: { en: "Proceed to Checkout", ar: "الذهاب لتأكيد الطلب" },
    itemCount: { en: "items", ar: "قطع" },
    currency: { en: "MAD", ar: "د.م." },
    selectCity: { en: "Delivery City", ar: "مدينة التوصيل" }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 overflow-hidden" id="cart-drawer-container">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/60 backdrop-blur-xs"
          />

          {/* Drawer Panel */}
          <div className={`absolute inset-y-0 max-w-full flex ${isRtl ? 'left-0' : 'right-0'}`}>
            <motion.div
              initial={{ x: isRtl ? '-100%' : '100%' }}
              animate={{ x: 0 }}
              exit={{ x: isRtl ? '-100%' : '100%' }}
              transition={{ type: 'tween', duration: 0.35, ease: 'easeInOut' }}
              className="w-screen max-w-md bg-white shadow-2xl flex flex-col h-full border-l border-neutral-100"
            >
              {/* Header */}
              <div className="px-5 py-5 border-b border-neutral-100 flex items-center justify-between" dir={isRtl ? 'rtl' : 'ltr'}>
                <div className="flex items-center space-x-2.5">
                  <ShoppingBag size={20} className="text-brand-pink" />
                  <h2 className="font-serif text-lg font-bold text-neutral-950">
                    {t.title[lang]} ({cartItems.length})
                  </h2>
                </div>
                <button
                  id="cart-drawer-close"
                  onClick={onClose}
                  className="p-1.5 rounded-full hover:bg-neutral-100 text-neutral-500 transition-colors cursor-pointer"
                >
                  <X size={20} />
                </button>
              </div>

              {/* Cart List */}
              <div className="flex-1 overflow-y-auto p-5 space-y-4" dir={isRtl ? 'rtl' : 'ltr'}>
                {cartItems.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-center p-6">
                    <div className="w-16 h-16 bg-brand-softbg rounded-full flex items-center justify-center text-brand-pink mb-4 animate-pulse">
                      <ShoppingBag size={28} />
                    </div>
                    <p className="font-serif text-base font-semibold text-neutral-900">{t.empty[lang]}</p>
                    <p className="text-xs text-neutral-400 mt-2 max-w-[240px] leading-relaxed">
                      {t.emptySub[lang]}
                    </p>
                  </div>
                ) : (
                  cartItems.map((item, idx) => (
                    <motion.div
                      key={idx}
                      layout
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="flex items-start space-x-4 p-3 rounded-xl border border-neutral-100 bg-neutral-50/50"
                      id={`cart-item-${idx}`}
                    >
                      {/* Thumbnail */}
                      <div className="w-20 aspect-3/4 rounded-lg overflow-hidden bg-neutral-100 flex-shrink-0 border border-neutral-200">
                        <img
                          src={(item.selectedColor && item.selectedColor.previewImage) || item.product.image}
                          alt={item.product.name}
                          className="h-full w-full object-cover object-top"
                          referrerPolicy="no-referrer"
                        />
                      </div>

                      {/* Item Details */}
                      <div className={`flex-1 min-w-0 ${isRtl ? 'mr-3' : 'ml-3'}`}>
                        <h3 className="text-sm font-semibold text-neutral-900 truncate leading-tight">
                          {isRtl ? item.product.arabicName : item.product.name}
                        </h3>
                        <div className="flex flex-wrap items-center gap-2 mt-1.5">
                          {/* Size Tag */}
                          <span className="inline-block px-2 py-0.5 bg-neutral-200 text-neutral-700 text-[10px] font-bold rounded-sm uppercase">
                            {item.selectedSize}
                          </span>
                        </div>

                        {/* Price & Quantity Adjuster */}
                        <div className="flex items-center justify-between mt-3">
                          <div className="flex items-center space-x-2 border border-neutral-200 rounded-md p-0.5 bg-white scale-90">
                            <button
                              onClick={() => onUpdateQty(idx, item.quantity - 1)}
                              className="p-1 rounded-sm hover:bg-neutral-100 text-neutral-600 transition-colors cursor-pointer"
                            >
                              <Minus size={11} />
                            </button>
                            <span className="text-xs font-bold text-neutral-800 font-mono w-5 text-center">
                              {item.quantity}
                            </span>
                            <button
                              onClick={() => onUpdateQty(idx, item.quantity + 1)}
                              className="p-1 rounded-sm hover:bg-neutral-100 text-neutral-600 transition-colors cursor-pointer"
                            >
                              <Plus size={11} />
                            </button>
                          </div>

                          <span className="font-serif text-sm font-black text-neutral-950">
                            {item.product.price * item.quantity} {t.currency[lang]}
                          </span>
                        </div>
                      </div>

                      {/* Trash button */}
                      <button
                        onClick={() => onRemoveItem(idx)}
                        className="text-neutral-400 hover:text-red-600 p-1 rounded-md transition-colors cursor-pointer"
                        aria-label="Remove item"
                      >
                        <Trash2 size={15} />
                      </button>
                    </motion.div>
                  ))
                )}
              </div>

              {/* Footer pricing section */}
              {cartItems.length > 0 && (
                <div className="p-5 border-t border-neutral-100 bg-neutral-50" dir={isRtl ? 'rtl' : 'ltr'}>
                  
                  {/* Delivery City Selector */}
                  <div className="mb-4">
                    <label className="block text-xs font-bold text-neutral-700 uppercase tracking-wider mb-1.5">
                      {t.selectCity[lang]}
                    </label>
                    <select
                      id="cart-city-select"
                      value={shippingCity}
                      onChange={(e) => setShippingCity(e.target.value)}
                      className="w-full bg-white border border-neutral-300 rounded-lg px-3 py-2 text-xs font-semibold focus:outline-hidden focus:border-brand-pink cursor-pointer"
                    >
                      <option value="Casablanca">{isRtl ? "الدار البيضاء (توصيل مجاني)" : "Casablanca (Free Delivery)"}</option>
                      {info.cities.filter((c: string) => c !== 'Casablanca').map((city: string) => (
                        <option key={city} value={city}>
                          {city} (+35 MAD)
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Calculations */}
                  <div className="space-y-2 text-sm text-neutral-600 pb-4 border-b border-neutral-200">
                    <div className="flex justify-between">
                      <span>{t.subtotal[lang]}</span>
                      <span className="font-bold text-neutral-900">{subtotal} {t.currency[lang]}</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="flex items-center">
                        {t.shipping[lang]}
                        {shippingCity === 'Casablanca' && (
                          <span className="text-[10px] text-brand-pink font-bold ml-1">{t.shippingSub[lang]}</span>
                        )}
                      </span>
                      {shippingFee === 0 ? (
                        <span className="text-brand-pink font-bold">{isRtl ? "مجاني" : "Free"}</span>
                      ) : (
                        <span className="font-bold text-neutral-900">+{shippingFee} {t.currency[lang]}</span>
                      )}
                    </div>
                  </div>

                  {/* Total */}
                  <div className="flex justify-between items-baseline py-4">
                    <span className="text-base font-bold text-neutral-900">{t.total[lang]}</span>
                    <div className="flex items-baseline space-x-0.5">
                      <span className="font-serif text-xl font-black text-brand-navy">{total}</span>
                      <span className="text-xs font-bold text-brand-navy">{t.currency[lang]}</span>
                    </div>
                  </div>

                  {/* Proceed to checkout button */}
                  <button
                    id="cart-checkout-proceed-btn"
                    onClick={onCheckout}
                    className="w-full py-3.5 bg-brand-pink hover:bg-brand-pink/90 text-white rounded-xl font-bold text-sm shadow-lg flex items-center justify-center space-x-1.5 group transition-all duration-300 hover:scale-[1.01] cursor-pointer"
                  >
                    <span>{t.checkoutBtn[lang]}</span>
                    <ArrowRight size={16} className={`group-hover:translate-x-1 transition-transform ${isRtl ? 'rotate-180' : ''}`} />
                  </button>
                </div>
              )}

            </motion.div>
          </div>
        </div>
      )}
    </AnimatePresence>
  );
}
