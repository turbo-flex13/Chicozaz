import React from 'react';
import { ShoppingBag, Eye } from 'lucide-react';
import { Product } from '../types';
import { motion } from 'motion/react';

interface ProductCardProps {
  key?: any;
  product: Product;
  lang: 'en' | 'ar';
  onQuickView: (product: Product) => void;
}

export default function ProductCard({ product, lang, onQuickView }: ProductCardProps) {
  const isRtl = lang === 'ar';

  const t = {
    quickView: { en: "Quick View", ar: "عرض سريع" },
    bestSeller: { en: "Best Seller", ar: "الأكثر مبيعاً" },
    newArrival: { en: "New", ar: "جديد" },
    currency: { en: "MAD", ar: "د.م." }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      className="group bg-white rounded-2xl border border-neutral-100 overflow-hidden shadow-xs hover:shadow-xl transition-all duration-300 flex flex-col h-full"
      id={`product-card-${product.id}`}
    >
      {/* Product Image Stage */}
      <div className="relative aspect-3/4 overflow-hidden bg-neutral-100 cursor-pointer" onClick={() => onQuickView(product)}>
        
        {/* Floating Badges */}
        <div className={`absolute top-3 z-10 flex flex-col gap-1.5 ${isRtl ? 'right-3' : 'left-3'}`}>
          {product.isBestSeller && (
            <span className="bg-brand-navy text-white text-[10px] uppercase tracking-wider font-semibold px-2.5 py-1 rounded-full shadow-xs">
              {t.bestSeller[lang]}
            </span>
          )}
          {product.isNewArrival && (
            <span className="bg-amber-600 text-white text-[10px] uppercase tracking-wider font-semibold px-2.5 py-1 rounded-full shadow-xs">
              {t.newArrival[lang]}
            </span>
          )}
        </div>

        {/* The Image */}
        <img
          src={product.image}
          alt={product.name}
          className="h-full w-full object-cover object-top group-hover:scale-105 transition-transform duration-700 ease-out"
          referrerPolicy="no-referrer"
        />

        {/* Subtle Dark Overlay & Hover Actions */}
        <div className="absolute inset-0 bg-black/15 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center space-x-2">
          <button
            id={`quick-view-btn-${product.id}`}
            onClick={(e) => {
              e.stopPropagation();
              onQuickView(product);
            }}
            className="bg-white text-neutral-800 hover:bg-neutral-900 hover:text-white px-4 py-2.5 rounded-full text-xs font-semibold shadow-md flex items-center space-x-1.5 transition-all duration-300 hover:scale-105 cursor-pointer"
          >
            <Eye size={14} className="text-brand-pink group-hover:text-white" />
            <span>{t.quickView[lang]}</span>
          </button>
        </div>
      </div>

      {/* Product Content Details */}
      <div className={`p-5 flex flex-col flex-grow ${isRtl ? 'text-right' : 'text-left'}`} dir={isRtl ? 'rtl' : 'ltr'}>
        
        {/* Category Tag */}
        <span className="text-[10px] text-neutral-400 font-bold tracking-widest uppercase mb-1 block">
          {product.category}
        </span>

        {/* Title */}
        <h3 className="font-serif text-base font-semibold text-neutral-900 leading-tight group-hover:text-brand-pink transition-colors cursor-pointer" onClick={() => onQuickView(product)}>
          {isRtl ? product.arabicName : product.name}
        </h3>

        {/* Sub-description teaser */}
        <p className="text-xs text-neutral-500 mt-2 line-clamp-2 leading-relaxed">
          {isRtl ? product.arabicDescription : product.description}
        </p>

        {/* Spacer & Bottom Row (Price & Action) */}
        <div className="mt-auto pt-5 flex items-center justify-between border-t border-neutral-50">
          
          {/* Price Tag */}
          <div className="flex items-baseline space-x-1">
            <span className="font-serif text-lg font-bold text-neutral-950">
              {product.price}
            </span>
            <span className="text-xs font-medium text-neutral-500">
              {t.currency[lang]}
            </span>
          </div>

          {/* Details trigger link */}
          <button
            onClick={() => onQuickView(product)}
            className="text-xs font-semibold text-brand-navy hover:text-brand-pink hover:underline transition-all cursor-pointer"
          >
            {isRtl ? "عرض التفاصيل ←" : "Details & Buy →"}
          </button>

        </div>
      </div>
    </motion.div>
  );
}
