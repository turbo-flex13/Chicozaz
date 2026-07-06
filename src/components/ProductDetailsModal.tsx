import React, { useState, useEffect } from 'react';
import { X, Plus, Minus, ShoppingBag, ShieldCheck, HelpCircle } from 'lucide-react';
import { Product, Color } from '../types';
import { motion, AnimatePresence } from 'motion/react';

interface ProductDetailsModalProps {
  product: Product | null;
  isOpen: boolean;
  onClose: () => void;
  lang: 'en' | 'ar';
  onAddToCart: (product: Product, size: string, qty: number) => void;
}

export default function ProductDetailsModal({ product, isOpen, onClose, lang, onAddToCart }: ProductDetailsModalProps) {
  const [selectedSize, setSelectedSize] = useState<string>('');
  const [quantity, setQuantity] = useState<number>(1);
  const [activeImage, setActiveImage] = useState<string>('');
  const [addedAlert, setAddedAlert] = useState(false);

  const isRtl = lang === 'ar';

  // Sync state with product when modal opens or product changes
  useEffect(() => {
    if (product) {
      setSelectedSize(product.sizes?.[0] || 'M');
      setQuantity(1);
      setActiveImage(product.image || (product.images && product.images[0]) || '');
    }
  }, [product]);

  if (!product) return null;

  const t = {
    addToCart: { en: "Add to Bag", ar: "إضافة إلى السلة" },
    added: { en: "Added to Bag!", ar: "تمت الإضافة للسلة!" },
    size: { en: "Select Size", ar: "اختر المقاس" },
    quantity: { en: "Quantity", ar: "الكمية" },
    specifications: { en: "Product Specifications", ar: "مواصفات وتفاصيل المنتج" },
    moroccanMade: { en: "100% Moroccan Craftsmanship", ar: "صناعة مغربية 100% في الدار البيضاء" },
    securingMsg: { en: "Standard Cash on Delivery terms apply.", ar: "الدفع نقداً عند استلام طلبيتك." },
    currency: { en: "MAD", ar: "د.م." }
  };

  const handleAdd = () => {
    onAddToCart(product, selectedSize, quantity);
    setAddedAlert(true);
    setTimeout(() => {
      setAddedAlert(false);
      onClose();
    }, 1200);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto" id="details-modal-container">
          {/* Backdrop Overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-xs"
          />

          {/* Modal Card Content */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 30 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 30 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="relative bg-white w-full max-w-4xl rounded-3xl overflow-hidden shadow-2xl z-10 grid grid-cols-1 md:grid-cols-2 max-h-[90vh] md:max-h-[85vh] overflow-y-auto"
            dir={isRtl ? 'rtl' : 'ltr'}
          >
            
            {/* Close button */}
            <button
              id="modal-close-btn"
              onClick={onClose}
              className={`absolute top-4 z-25 p-2 rounded-full bg-white/80 backdrop-blur-xs text-neutral-800 hover:bg-neutral-900 hover:text-white transition-colors cursor-pointer shadow-sm ${isRtl ? 'left-4' : 'right-4'}`}
              aria-label="Close modal"
            >
              <X size={20} />
            </button>

            {/* Left Column: Image Presentation Section */}
            <div className="bg-neutral-50 p-6 md:p-8 flex flex-col justify-center items-center border-b md:border-b-0 md:border-r border-neutral-100 relative min-h-[300px] md:min-h-0">
              <div className="relative aspect-3/4 w-full max-w-[320px] rounded-2xl overflow-hidden shadow-lg bg-white border border-neutral-100">
                <img
                  src={activeImage}
                  alt={product.name}
                  className="h-full w-full object-cover object-top transition-all duration-500"
                  referrerPolicy="no-referrer"
                />
              </div>

              {/* Gallery thumbnails if multiple exist */}
              {product.images && product.images.length > 1 && (
                <div className="flex items-center space-x-2.5 mt-4 overflow-x-auto py-1">
                  {product.images.map((img, idx) => (
                    <button
                      key={idx}
                      onClick={() => setActiveImage(img)}
                      className={`h-14 w-12 rounded-lg overflow-hidden border-2 transition-all ${activeImage === img ? 'border-brand-pink scale-105 shadow-md' : 'border-transparent opacity-70 hover:opacity-100'}`}
                    >
                      <img
                        src={img}
                        alt={`${product.name} gallery ${idx}`}
                        className="h-full w-full object-cover object-top"
                        referrerPolicy="no-referrer"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Right Column: Detailed Configurations & Cart Actions */}
            <div className="p-6 md:p-8 flex flex-col h-full overflow-y-auto">
              
              {/* Badges and Category */}
              <div className="flex items-center space-x-2 justify-start mb-1">
                <span className="text-xs text-brand-pink font-bold uppercase tracking-wider">
                  {product.category}
                </span>
                {product.isBestSeller && (
                  <span className="bg-brand-softbg text-brand-navy text-[9px] uppercase font-bold px-2 py-0.5 rounded-sm">
                    Best Seller
                  </span>
                )}
              </div>

              {/* Title */}
              <h2 className="font-serif text-xl md:text-2xl font-bold text-neutral-950 leading-tight">
                {isRtl ? product.arabicName : product.name}
              </h2>

              {/* Price */}
              <div className="flex items-baseline space-x-1 mt-2.5 mb-5 pb-4 border-b border-neutral-100">
                <span className="font-serif text-2xl font-black text-neutral-950">
                  {product.price}
                </span>
                <span className="text-sm font-semibold text-neutral-500">
                  {t.currency[lang]}
                </span>
              </div>

              {/* Core Description */}
              <p className="text-sm text-neutral-600 leading-relaxed">
                {isRtl ? product.arabicDescription : product.description}
              </p>

              {/* Size Selectors */}
              {product.sizes && product.sizes.length > 0 && (
                <div className="mt-6">
                  <h4 className="text-xs font-bold text-neutral-900 uppercase tracking-wider mb-2.5">
                    {t.size[lang]}: <span className="text-brand-pink font-semibold">{selectedSize}</span>
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {product.sizes.map((size) => (
                      <button
                        key={size}
                        onClick={() => setSelectedSize(size)}
                        className={`min-w-[40px] h-10 px-3 rounded-lg border text-xs font-bold transition-all cursor-pointer ${selectedSize === size ? 'bg-neutral-950 text-white border-neutral-950 shadow-md' : 'bg-white text-neutral-700 border-neutral-200 hover:border-neutral-400'}`}
                      >
                        {size}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Quantity Selector */}
              <div className="mt-6">
                <h4 className="text-xs font-bold text-neutral-900 uppercase tracking-wider mb-2.5">
                  {t.quantity[lang]}
                </h4>
                <div className="flex items-center space-x-3 w-32 border border-neutral-200 rounded-lg p-1 bg-neutral-50 justify-between">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="p-1.5 rounded-md hover:bg-neutral-200 transition-colors text-neutral-600 cursor-pointer"
                  >
                    <Minus size={13} />
                  </button>
                  <span className="font-semibold text-neutral-800 text-sm font-mono px-2">
                    {quantity}
                  </span>
                  <button
                    onClick={() => setQuantity(quantity + 1)}
                    className="p-1.5 rounded-md hover:bg-neutral-200 transition-colors text-neutral-600 cursor-pointer"
                  >
                    <Plus size={13} />
                  </button>
                </div>
              </div>

              {/* Core Actions: Add to cart button */}
              <div className="mt-8">
                <button
                  id="add-to-cart-action-btn"
                  onClick={handleAdd}
                  disabled={addedAlert}
                  className={`w-full py-4 rounded-xl font-bold text-sm tracking-wide shadow-lg flex items-center justify-center space-x-2 transition-all cursor-pointer ${addedAlert ? 'bg-brand-navy text-white' : 'bg-brand-pink hover:bg-brand-pink/90 text-white hover:scale-[1.01]'}`}
                >
                  <ShoppingBag size={18} />
                  <span>{addedAlert ? t.added[lang] : t.addToCart[lang]}</span>
                </button>
              </div>

              {/* Moroccan trust badges */}
              <div className="mt-6 pt-5 border-t border-neutral-100 flex items-start space-x-2 text-neutral-500">
                <ShieldCheck size={16} className="text-brand-pink flex-shrink-0 mt-0.5" />
                <div className={isRtl ? 'mr-2 text-right' : 'text-left'}>
                  <p className="text-xs font-bold text-neutral-900">{t.moroccanMade[lang]}</p>
                  <p className="text-[11px] text-neutral-400 mt-0.5">{t.securingMsg[lang]}</p>
                </div>
              </div>

              {/* Bullet details specifications */}
              {((isRtl ? product.arabicDetails : product.details) || []).length > 0 && (
                <div className="mt-6 bg-neutral-50/50 p-4 rounded-xl border border-neutral-100">
                  <h4 className="text-xs font-bold text-neutral-900 uppercase tracking-wider mb-2 pb-1.5 border-b border-neutral-200">
                    {t.specifications[lang]}
                  </h4>
                  <ul className="space-y-1.5 text-xs text-neutral-600 list-disc list-inside">
                    {((isRtl ? product.arabicDetails : product.details) || []).map((det, idx) => (
                      <li key={idx} className="leading-relaxed">{det}</li>
                    ))}
                  </ul>
                </div>
              )}

            </div>

          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
