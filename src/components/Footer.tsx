import React from 'react';
import { MapPin, Phone, MessageSquare, Instagram, ShieldCheck, Truck, RefreshCw } from 'lucide-react';
import { STORE_INFO } from '../data';

interface FooterProps {
  lang: 'en' | 'ar';
  storeInfo?: any;
  onAdminClick?: () => void;
}

export default function Footer({ lang, storeInfo, onAdminClick }: FooterProps) {
  const isRtl = lang === 'ar';
  const info = storeInfo || STORE_INFO;

  const t = {
    about: {
      en: "Chic & Zaz is a contemporary Moroccan modest fashion house based in Casablanca. We specialize in designing elegant, comfortable, and beautifully finished dresses, traditional-modern fusion wear, and cozy loungewear tailored for modern women.",
      ar: "شيكوزاز (Chic & Zaz) هي دار أزياء مغربية معاصرة للملابس المحتشمة مقرها الدار البيضاء. نحن نتخصص في تصميم فساتين أنيقة ومريحة ذات تشطيبات عالية، وملابس تجمع بين الأصالة والمعاصرة تناسب المرأة العصرية."
    },
    addressLabel: {
      en: "Our Showroom & Workshop",
      ar: "معرضنا وورشتنا"
    },
    hours: {
      en: "Mon - Sat: 9:00 AM - 8:00 PM | Sun: Closed",
      ar: "الإثنين - السبت: 9:00 صباحاً - 8:00 مساءً | الأحد: مغلق"
    },
    whyUs: {
      en: "Why Shop With Us?",
      ar: "لماذا تتسوقين معنا؟"
    },
    freeDelivery: {
      en: "Free Delivery in Casablanca",
      ar: "توصيل مجاني في الدار البيضاء"
    },
    freeDeliverySub: {
      en: "Next day delivery for all Casa residents",
      ar: "توصيل في اليوم الموالي لجميع مناطق كازا"
    },
    exchange: {
      en: "Easy Exchange within 7 Days",
      ar: "استبدال سهل خلال 7 أيام"
    },
    exchangeSub: {
      en: "Change size or color with zero hassle",
      ar: "تغيير المقاس أو اللون بكل سهولة وبدون تعقيد"
    },
    cod: {
      en: "100% Cash on Delivery",
      ar: "الدفع عند الاستلام 100%"
    },
    codSub: {
      en: "Inspect your items before paying",
      ar: "افحصي سلعتك وتأكدي منها قبل الدفع"
    },
    copyright: {
      en: "All rights reserved. Designed for elegant modest lifestyles.",
      ar: "جميع الحقوق محفوظة. مصمم خصيصاً للمرأة الأنيقة والمحتشمة."
    }
  };

  return (
    <footer className="bg-brand-darkest text-neutral-300 pt-16 pb-8 border-t border-brand-lightpink/20" id="site-footer">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Top Badges / Core Guarantees Section */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pb-12 border-b border-brand-lightpink/10 mb-12">
          
          <div className="flex items-start space-x-4" dir={isRtl ? 'rtl' : 'ltr'}>
            <div className="bg-white/5 p-3 rounded-xl text-brand-pink">
              <Truck size={24} />
            </div>
            <div className={isRtl ? 'mr-4 text-right' : 'text-left'}>
              <h4 className="font-semibold text-white text-base">{t.freeDelivery[lang]}</h4>
              <p className="text-sm text-neutral-400 mt-1">{t.freeDeliverySub[lang]}</p>
            </div>
          </div>

          <div className="flex items-start space-x-4" dir={isRtl ? 'rtl' : 'ltr'}>
            <div className="bg-white/5 p-3 rounded-xl text-brand-pink">
              <RefreshCw size={24} />
            </div>
            <div className={isRtl ? 'mr-4 text-right' : 'text-left'}>
              <h4 className="font-semibold text-white text-base">{t.exchange[lang]}</h4>
              <p className="text-sm text-neutral-400 mt-1">{t.exchangeSub[lang]}</p>
            </div>
          </div>

          <div className="flex items-start space-x-4" dir={isRtl ? 'rtl' : 'ltr'}>
            <div className="bg-white/5 p-3 rounded-xl text-brand-pink">
              <ShieldCheck size={24} />
            </div>
            <div className={isRtl ? 'mr-4 text-right' : 'text-left'}>
              <h4 className="font-semibold text-white text-base">{t.cod[lang]}</h4>
              <p className="text-sm text-neutral-400 mt-1">{t.codSub[lang]}</p>
            </div>
          </div>

        </div>

        {/* Main Footer Content */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 pb-12">
          
          {/* Brand Info (5 cols) */}
          <div className="lg:col-span-5 flex flex-col space-y-4" dir={isRtl ? 'rtl' : 'ltr'}>
            <div className="flex items-center space-x-3 justify-start">
              <div className="h-10 w-10 overflow-hidden rounded-full border border-brand-lightpink/20 bg-white/5">
                <img
                  src="/src/assets/images/brand_logo.jpg"
                  alt="Chic&Zaz Logo"
                  className="h-full w-full object-cover"
                  referrerPolicy="no-referrer"
                />
              </div>
              <span className="font-serif text-xl font-bold tracking-tight text-white">
                {info.name} <span className="font-sans text-xs text-neutral-500 font-medium">/{info.arabicName}</span>
              </span>
            </div>
            <p className={`text-sm leading-relaxed text-neutral-400 ${isRtl ? 'text-right' : 'text-left'}`}>
              {t.about[lang]}
            </p>
            
            {/* Social Icons */}
            <div className="flex items-center space-x-4 pt-2 justify-start">
              <a
                href={`https://wa.me/${info.whatsappNumber.replace('+', '')}`}
                target="_blank"
                rel="noreferrer"
                className="bg-white/5 hover:bg-brand-pink hover:text-white p-2.5 rounded-full text-brand-lightpink transition-colors"
                aria-label="Contact us on WhatsApp"
              >
                <MessageSquare size={18} />
              </a>
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                className="bg-white/5 hover:bg-brand-pink hover:text-white p-2.5 rounded-full text-brand-lightpink transition-colors ml-2"
                aria-label="Follow us on Instagram"
              >
                <Instagram size={18} />
              </a>
            </div>
          </div>

          {/* Quick Contact & Address Information (7 cols) */}
          <div className="lg:col-span-7" dir={isRtl ? 'rtl' : 'ltr'}>
            <h3 className={`font-serif text-lg font-semibold text-white mb-6 ${isRtl ? 'text-right' : 'text-left'}`}>
              {t.addressLabel[lang]}
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              
              {/* Address details */}
              <div className="space-y-4">
                <div className="flex items-start space-x-3 justify-start">
                  <MapPin size={20} className="text-brand-pink flex-shrink-0 mt-0.5" />
                  <div className={isRtl ? 'mr-3 text-right' : 'text-left'}>
                    <p className="font-medium text-white text-sm">{info.name} Boutique</p>
                    <p className="text-sm text-neutral-400 mt-1 leading-relaxed">
                      {info.address}
                    </p>
                    <span className="inline-block mt-2 text-xs bg-white/5 text-brand-lightpink px-2.5 py-1 rounded-md font-mono">
                      Plus Code: {info.plusCode}
                    </span>
                  </div>
                </div>

                <div className="flex items-center space-x-3 justify-start pt-2">
                  <div className="w-5 h-5 flex items-center justify-center text-neutral-400">🕒</div>
                  <p className="text-xs text-neutral-400">{t.hours[lang]}</p>
                </div>
              </div>

              {/* Direct Communication Channels */}
              <div className="space-y-4">
                <div className="flex items-start space-x-3 justify-start">
                  <Phone size={18} className="text-brand-pink flex-shrink-0 mt-0.5" />
                  <div className={isRtl ? 'mr-3 text-right' : 'text-left'}>
                    <p className="font-medium text-white text-sm">Call Our Shop</p>
                    <a
                      href={`tel:${info.phone}`}
                      className="text-brand-lightpink hover:text-brand-pink hover:underline font-bold text-lg block mt-1"
                    >
                      {info.phone}
                    </a>
                  </div>
                </div>

                <div className="flex items-start space-x-3 justify-start pt-2">
                  <MessageSquare size={18} className="text-brand-pink flex-shrink-0 mt-0.5" />
                  <div className={isRtl ? 'mr-3 text-right' : 'text-left'}>
                    <p className="font-medium text-white text-sm">WhatsApp Orders</p>
                    <a
                      href={`https://wa.me/${info.whatsappNumber.replace('+', '')}`}
                      target="_blank"
                      rel="noreferrer"
                      className="text-brand-lightpink hover:text-brand-pink hover:underline text-sm font-semibold block mt-1"
                    >
                      {isRtl ? "اضغطي هنا للطلب الفوري" : "Click here to Chat & Order"}
                    </a>
                  </div>
                </div>
              </div>

            </div>

            {/* Google Maps Embed / Navigation button */}
            <div className="mt-6 pt-4 border-t border-brand-lightpink/10">
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(info.address)}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center space-x-2 bg-white/5 hover:bg-white/10 text-white text-xs font-semibold px-4 py-2.5 rounded-lg transition-colors border border-brand-lightpink/20"
              >
                <MapPin size={14} className="text-brand-pink" />
                <span>{isRtl ? "فتح الموقع على خرائط Google" : "Open Location in Google Maps"}</span>
              </a>
            </div>

          </div>

        </div>

        {/* Bottom Copyright Area */}
        <div className="pt-8 border-t border-brand-lightpink/10 text-center text-xs text-neutral-500 flex flex-col md:flex-row items-center justify-between gap-4">
          <p dir={isRtl ? 'rtl' : 'ltr'}>
            &copy; {new Date().getFullYear()} {info.name} ({info.alternateName || 'شيكوزاز'}). {t.copyright[lang]}
          </p>
          <div className="flex items-center space-x-2">
            {onAdminClick && (
              <button 
                onClick={onAdminClick}
                className="px-2 py-0.5 bg-brand-pink/10 hover:bg-brand-pink/20 border border-brand-pink/20 text-[10px] rounded text-brand-lightpink font-medium transition-colors cursor-pointer"
              >
                🔐 Manager Admin Portal
              </button>
            )}
            <span className="px-2 py-0.5 bg-white/5 text-[10px] rounded text-neutral-400 font-mono">MAD / الدرهم المغربي</span>
            <span className="px-2 py-0.5 bg-white/5 text-[10px] rounded text-neutral-400">Casablanca, Morocco</span>
          </div>
        </div>

      </div>
    </footer>
  );
}
