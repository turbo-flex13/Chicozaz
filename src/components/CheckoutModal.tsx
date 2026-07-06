import React, { useState } from 'react';
import { X, Send, CheckCircle2, ShieldAlert, Truck, ShoppingBag } from 'lucide-react';
import { CartItem, CustomerDetails, Order } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { STORE_INFO } from '../data';

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems: CartItem[];
  lang: 'en' | 'ar';
  onOrderCompleted: (order: Order) => void;
  shippingCity: string;
  storeInfo?: any;
}

export default function CheckoutModal({
  isOpen,
  onClose,
  cartItems,
  lang,
  onOrderCompleted,
  shippingCity,
  storeInfo
}: CheckoutModalProps) {
  const isRtl = lang === 'ar';
  const info = storeInfo || STORE_INFO;

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState(shippingCity || 'Casablanca');
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [formError, setFormError] = useState('');
  
  // Success order state
  const [submittedOrder, setSubmittedOrder] = useState<Order | null>(null);

  const subtotal = cartItems.reduce((acc, item) => acc + item.product.price * item.quantity, 0);
  const shippingFee = city === 'Casablanca' ? 0 : 35;
  const total = subtotal + shippingFee;

  const t = {
    title: { en: "Confirm Your Order", ar: "تأكيد الطلب والدفع عند الاستلام" },
    subtitle: { en: "Fill out the quick form below. Our team will verify your order and dispatch it immediately.", ar: "املئي الاستمارة لتأكيد الطلب. سنقوم بالتواصل معك لشحن طلبيتك فوراً." },
    fullName: { en: "Full Name (Nom Complet)", ar: "الاسم الكامل" },
    phone: { en: "Phone Number (Numéro de Téléphone)", ar: "رقم الهاتف" },
    city: { en: "City (Ville)", ar: "المدينة" },
    address: { en: "Detailed Delivery Address (Adresse de Livraison)", ar: "عنوان التوصيل بالتفصيل" },
    notes: { en: "Delivery Notes / Preferred Time (Optional)", ar: "ملاحظات إضافية (اختياري)" },
    placeholderName: { en: "e.g. Amina Alami", ar: "مثال: أمينة العلمي" },
    placeholderPhone: { en: "e.g. 0668772367", ar: "مثال: 0668772367" },
    placeholderAddress: { en: "e.g. Appt 4, Building 10, Rue 3, Hay Smara", ar: "مثال: حي سمارة، شارع 3، رقم 34، الدار البيضاء" },
    placeholderNotes: { en: "e.g. Deliver after 5:00 PM please", ar: "مثال: يرجى التوصيل بعد العصر" },
    submitBtn: { en: "Place Order (Cash on Delivery)", ar: "تأكيد الطلب (الدفع عند الاستلام)" },
    subtotal: { en: "Subtotal", ar: "المجموع" },
    shipping: { en: "Delivery Fee", ar: "شحن التوصيل" },
    shippingFree: { en: "Free", ar: "مجاني" },
    total: { en: "Total Payable", ar: "المجموع النهائي للطلب" },
    requiredFields: { en: "Please fill in all required fields marked with *", ar: "يرجى ملء جميع الحقول المطلوبة الحاملة لعلامة *" },
    phoneError: { en: "Please enter a valid Moroccan phone number", ar: "يرجى إدخال رقم هاتف مغربي صحيح" },
    currency: { en: "MAD", ar: "د.م." },
    itemCount: { en: "items", ar: "قطع" },
    
    // Success view
    successTitle: { en: "Order Placed Successfully!", ar: "تم تسجيل طلبك بنجاح!" },
    successSub: { en: "To accelerate shipping, please tap the button below to send your order summary to us on WhatsApp.", ar: "لتسريع عملية الشحن وتأكيد الطلب فوراً، يرجى الضغط على الزر أدناه لإرسال تفاصيل طلبك في رسالة واتساب." },
    sendWhatsApp: { en: "Send Order on WhatsApp", ar: "تأكيد وإرسال عبر الواتساب" },
    orderNumber: { en: "Order Reference", ar: "مرجع الطلب" },
    viewCatalog: { en: "Back to Catalog", ar: "العودة للكتالوج" }
  };

  const validatePhone = (p: string) => {
    // Basic Moroccan phone validation (starts with 05, 06, 07, +212, or 212 and is 10-13 digits)
    const cleaned = p.replace(/[\s\-\+]/g, '');
    return cleaned.length >= 9 && cleaned.length <= 13 && /^[0-9]+$/.test(cleaned);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!fullName.trim() || !phone.trim() || !city.trim() || !address.trim()) {
      setFormError(t.requiredFields[lang]);
      return;
    }

    if (!validatePhone(phone)) {
      setFormError(t.phoneError[lang]);
      return;
    }

    // Create unique order reference ID
    const orderId = `CZ-${Math.floor(100000 + Math.random() * 900000)}`;

    const details: CustomerDetails = {
      fullName,
      phone,
      city,
      address,
      notes: notes.trim() ? notes : undefined
    };

    const newOrder: Order = {
      id: orderId,
      items: cartItems,
      customer: details,
      total,
      date: new Date().toLocaleDateString(),
      status: 'pending'
    };

    // Save order in state
    setSubmittedOrder(newOrder);
    onOrderCompleted(newOrder);
  };

  // Generate WhatsApp text and open link
  const triggerWhatsApp = () => {
    if (!submittedOrder) return;

    const { id, customer, items, total } = submittedOrder;

    // Build elegant, readable order text for WhatsApp
    let text = `✨ *Chic&Zaz Boutique - NEW ORDER* ✨\n`;
    text += `-------------------------------------\n`;
    text += `🆔 *Order Reference:* ${id}\n`;
    text += `📅 *Date:* ${submittedOrder.date}\n\n`;
    
    text += `👤 *Customer Details:*\n`;
    text += `• *Name:* ${customer.fullName}\n`;
    text += `• *Phone:* ${customer.phone}\n`;
    text += `• *City:* ${customer.city}\n`;
    text += `• *Address:* ${customer.address}\n`;
    if (customer.notes) {
      text += `• *Delivery Notes:* ${customer.notes}\n`;
    }
    text += `\n🛍️ *Ordered Clothes:*\n`;

    items.forEach((item, index) => {
      text += `${index + 1}. *${item.product.name}*\n`;
      if (item.selectedColor) {
        text += `   • *Color:* ${item.selectedColor.name} (${item.selectedColor.arabicName})\n`;
      }
      text += `   • *Size:* ${item.selectedSize}\n`;
      text += `   • *Qty:* ${item.quantity}\n`;
      text += `   • *Price:* ${item.product.price * item.quantity} MAD\n`;
    });

    text += `\n-------------------------------------\n`;
    text += `💵 *Subtotal:* ${items.reduce((acc, i) => acc + i.product.price * i.quantity, 0)} MAD\n`;
    text += `🚚 *Delivery Fee:* ${city === 'Casablanca' ? 'FREE' : '35 MAD'}\n`;
    text += `💰 *TOTAL TO PAY (Cash on Delivery):* *${total} MAD*\n\n`;
    text += `💬 Thank you for shopping with Chic & Zaz! Please confirm this order.`;

    const encodedText = encodeURIComponent(text);
    const whatsappUrl = `https://wa.me/${info.whatsappNumber.replace('+', '')}?text=${encodedText}`;
    
    // Redirect
    window.open(whatsappUrl, '_blank');
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto" id="checkout-modal-container">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={submittedOrder ? undefined : onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-xs"
          />

          {/* Modal Panel */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 30 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 30 }}
            className="relative bg-white w-full max-w-xl rounded-3xl overflow-hidden shadow-2xl z-10 max-h-[90vh] flex flex-col"
            dir={isRtl ? 'rtl' : 'ltr'}
          >
            {/* Header */}
            <div className="px-6 py-4.5 border-b border-neutral-100 flex items-center justify-between bg-neutral-50">
              <h3 className="font-serif text-base md:text-lg font-bold text-neutral-950">
                {submittedOrder ? t.successTitle[lang] : t.title[lang]}
              </h3>
              {!submittedOrder && (
                <button
                  id="checkout-close-btn"
                  onClick={onClose}
                  className="p-1.5 rounded-full hover:bg-neutral-200 text-neutral-500 transition-colors cursor-pointer"
                >
                  <X size={18} />
                </button>
              )}
            </div>

            {/* Content Container */}
            <div className="flex-1 overflow-y-auto p-6">
              <AnimatePresence mode="wait">
                
                {/* Form View */}
                {!submittedOrder ? (
                  <motion.form
                    key="form"
                    onSubmit={handleSubmit}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="space-y-4"
                  >
                    <p className="text-xs text-neutral-500 leading-relaxed">
                      {t.subtitle[lang]}
                    </p>

                    {/* Error Box */}
                    {formError && (
                      <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-red-700 text-xs flex items-start space-x-2">
                        <ShieldAlert size={16} className="flex-shrink-0 mt-0.5" />
                        <span className={isRtl ? 'mr-2 text-right' : 'text-left'}>{formError}</span>
                      </div>
                    )}

                    {/* Full Name input */}
                    <div>
                      <label className="block text-xs font-bold text-neutral-800 mb-1.5 uppercase tracking-wider">
                        {t.fullName[lang]} <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        id="checkout-fullname"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder={t.placeholderName[lang]}
                        className="w-full border border-neutral-300 rounded-xl px-4 py-3 text-sm focus:outline-hidden focus:ring-1 focus:ring-brand-pink focus:border-brand-pink bg-neutral-50/35"
                      />
                    </div>

                    {/* Phone Number input */}
                    <div>
                      <label className="block text-xs font-bold text-neutral-800 mb-1.5 uppercase tracking-wider">
                        {t.phone[lang]} <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="tel"
                        required
                        id="checkout-phone"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder={t.placeholderPhone[lang]}
                        className="w-full border border-neutral-300 rounded-xl px-4 py-3 text-sm focus:outline-hidden focus:ring-1 focus:ring-brand-pink focus:border-brand-pink bg-neutral-50/35 font-mono"
                      />
                    </div>

                    {/* Cities dropdown and delivery Address */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-neutral-800 mb-1.5 uppercase tracking-wider">
                          {t.city[lang]} <span className="text-red-500">*</span>
                        </label>
                        <select
                          required
                          id="checkout-city"
                          value={city}
                          onChange={(e) => setCity(e.target.value)}
                          className="w-full border border-neutral-300 rounded-xl px-4 py-3 text-sm focus:outline-hidden focus:ring-1 focus:ring-brand-pink focus:border-brand-pink bg-white cursor-pointer font-medium"
                        >
                          <option value="Casablanca">Casablanca (الدار البيضاء)</option>
                          {info.cities.filter((c: string) => c !== 'Casablanca').map((c: string) => (
                            <option key={c} value={c}>{c}</option>
                          ))}
                        </select>
                      </div>

                      {/* Cash on delivery guarantee display */}
                      <div className="bg-brand-softbg rounded-xl border border-brand-lightpink/30 p-3 flex items-center space-x-2 text-brand-navy text-xs">
                        <Truck size={18} className="text-brand-pink flex-shrink-0" />
                        <div className={isRtl ? 'mr-2 text-right' : 'text-left'}>
                          <span className="font-bold">{city === 'Casablanca' ? 'Free Casa Shipping' : '35 MAD Shipping'}</span>
                          <p className="text-[10px] text-neutral-500 mt-0.5">Pay after checking your clothes</p>
                        </div>
                      </div>
                    </div>

                    {/* Delivery Address */}
                    <div>
                      <label className="block text-xs font-bold text-neutral-800 mb-1.5 uppercase tracking-wider">
                        {t.address[lang]} <span className="text-red-500">*</span>
                      </label>
                      <textarea
                        required
                        rows={2}
                        id="checkout-address"
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        placeholder={t.placeholderAddress[lang]}
                        className="w-full border border-neutral-300 rounded-xl px-4 py-3 text-sm focus:outline-hidden focus:ring-1 focus:ring-brand-pink focus:border-brand-pink bg-neutral-50/35"
                      />
                    </div>

                    {/* Delivery Notes */}
                    <div>
                      <label className="block text-xs font-bold text-neutral-800 mb-1.5 uppercase tracking-wider">
                        {t.notes[lang]}
                      </label>
                      <input
                        type="text"
                        id="checkout-notes"
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder={t.placeholderNotes[lang]}
                        className="w-full border border-neutral-300 rounded-xl px-4 py-3 text-sm focus:outline-hidden focus:ring-1 focus:ring-brand-pink focus:border-brand-pink bg-neutral-50/35"
                      />
                    </div>

                    {/* Billing Summary Box */}
                    <div className="bg-neutral-50 p-4 rounded-xl border border-neutral-100 text-xs space-y-2.5">
                      <div className="flex justify-between text-neutral-600">
                        <span>{t.subtotal[lang]} ({cartItems.length} {t.itemCount[lang]}):</span>
                        <span className="font-bold">{subtotal} {t.currency[lang]}</span>
                      </div>
                      <div className="flex justify-between text-neutral-600">
                        <span>{t.shipping[lang]}:</span>
                        <span className="font-bold text-brand-pink">
                          {shippingFee === 0 ? t.shippingFree[lang] : `${shippingFee} ${t.currency[lang]}`}
                        </span>
                      </div>
                      <div className="flex justify-between items-baseline pt-2 border-t border-neutral-200 text-sm font-bold text-neutral-900">
                        <span>{t.total[lang]}:</span>
                        <span className="text-base text-brand-navy">{total} {t.currency[lang]}</span>
                      </div>
                    </div>

                    {/* Submit Button */}
                    <button
                      type="submit"
                      id="checkout-submit-btn"
                      className="w-full py-3.5 bg-brand-pink hover:bg-brand-pink/90 text-white rounded-xl font-bold text-sm tracking-wide shadow-lg transition-all duration-300 hover:scale-[1.01] flex items-center justify-center space-x-1.5 cursor-pointer"
                    >
                      <Send size={15} />
                      <span>{t.submitBtn[lang]}</span>
                    </button>
                  </motion.form>
                ) : (
                  /* Success View */
                  <motion.div
                    key="success"
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="text-center py-6 space-y-5"
                  >
                    <div className="w-16 h-16 bg-brand-softbg rounded-full flex items-center justify-center text-brand-pink mx-auto border-2 border-brand-lightpink/30">
                      <CheckCircle2 size={36} className="animate-bounce" />
                    </div>

                    <div>
                      <h4 className="font-serif text-lg font-black text-neutral-950">
                        {t.successTitle[lang]}
                      </h4>
                      <p className="text-xs text-neutral-500 mt-2 max-w-sm mx-auto leading-relaxed">
                        {t.successSub[lang]}
                      </p>
                    </div>

                    {/* Order Reference Box */}
                    <div className="bg-neutral-50 border border-neutral-200 p-4 rounded-xl max-w-sm mx-auto flex items-center justify-between text-xs">
                      <span className="text-neutral-500 font-medium">{t.orderNumber[lang]}</span>
                      <span className="font-mono font-bold bg-neutral-200 px-3 py-1 rounded text-neutral-800 text-sm">
                        {submittedOrder.id}
                      </span>
                    </div>

                    {/* Core CTA: Send WhatsApp message */}
                    <div className="pt-2 max-w-sm mx-auto flex flex-col space-y-3">
                      <button
                        id="send-whatsapp-order-btn"
                        onClick={triggerWhatsApp}
                        className="w-full py-4 bg-brand-pink hover:bg-brand-pink/90 text-white rounded-xl font-bold text-sm shadow-md flex items-center justify-center space-x-2 transition-all cursor-pointer animate-pulse"
                      >
                        <ShoppingBag size={18} />
                        <span>{t.sendWhatsApp[lang]}</span>
                      </button>

                      <button
                        onClick={onClose}
                        className="w-full py-2.5 bg-neutral-100 hover:bg-neutral-200 text-neutral-700 rounded-lg text-xs font-semibold transition-colors cursor-pointer"
                      >
                        {t.viewCatalog[lang]}
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
