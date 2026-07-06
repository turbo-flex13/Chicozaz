import { Product, Review } from './types';

export const STORE_INFO = {
  name: 'Chic&Zaz',
  alternateName: 'chicozaz',
  arabicName: 'شيكوزاز',
  phone: '0668772367',
  whatsappNumber: '+212668772367',
  address: 'N 34, hay smara, Rue 3, Casablanca 20510',
  plusCode: 'H9GX+9P Casablanca',
  city: 'Casablanca',
  country: 'Morocco',
  deliveryFee: 30, // 30 MAD standard for Casablanca, 45 for other cities
  cities: [
    'Casablanca', 'Rabat', 'Marrakech', 'Tangier', 'Agadir', 
    'Fes', 'Meknes', 'Oujda', 'Kenitra', 'Tetouan', 'Temara',
    'Safi', 'Mohammedia', 'El Jadida', 'Nador', 'Taza', 'Settat'
  ],
  instagram: '@chic.and.zaz'
};

export const PRODUCTS: Product[] = [
  {
    id: 'crepe-kaftan-dress',
    name: "L'Élégance Crepe Kaftan Dress",
    arabicName: 'فستان القفطان الأنيق من الكريب',
    price: 349,
    description: "Our signature elegant modest dress crafted from premium fluid crepe fabric. Features a modern shirt-collar design, long sleeves with gathered cuffs, and a gold-toned front zipper. Perfect for both casual elegance and sophisticated formal wear.",
    arabicDescription: "فستاننا الطويل الأنيق المصنوع من قماش الكريب الفاخر الانسيابي. يتميز بياقة قميص عصرية، وأكمام طويلة مع معاصم مزمومة، وسحاب ذهبي أمامي. مثالي للأناقة اليومية والخرجات والمناسبات.",
    category: 'dresses',
    image: '/src/assets/images/emerald_dress.jpg',
    images: [
      '/src/assets/images/emerald_dress.jpg',
      '/src/assets/images/royal_blue_dress.jpg',
      '/src/assets/images/pink_dress.jpg'
    ],
    colors: [
      { name: 'Lime Green', arabicName: 'أخضر ليموني', hex: '#A8C34B', previewImage: '/src/assets/images/emerald_dress.jpg' },
      { name: 'Royal Blue', arabicName: 'أزرق ملكي', hex: '#1C3BB2', previewImage: '/src/assets/images/royal_blue_dress.jpg' },
      { name: 'Soft Pink', arabicName: 'وردي ناعم', hex: '#F3B1BC', previewImage: '/src/assets/images/pink_dress.jpg' },
      { name: 'Classic Black', arabicName: 'أسود كلاسيكي', hex: '#1A1A1A' },
      { name: 'Teal Blue', arabicName: 'أزرق تركواز', hex: '#3C6B82' },
      { name: 'Dusty Rose', arabicName: 'وردي باهت', hex: '#9E6A74' },
      { name: 'Warm Beige', arabicName: 'بيج دافئ', hex: '#D6C3AA' }
    ],
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    details: [
      'Fabric: High-quality premium fluid crepe',
      'Design: Modest loose fit with stylish shirt-collar and front zipper',
      'Details: Long sleeves with elastic gathered cuffs',
      'Care: Machine wash cold or professional dry clean',
      'Made ethically in Casablanca, Morocco'
    ],
    arabicDetails: [
      'القماش: كريب انسيابي فاخر عالي الجودة',
      'التصميم: قصة فضفاضة مريحة مع ياقة أنيقة وسحاب أمامي',
      'التفاصيل: أكمام طويلة مع معاصم مطاطية مزمومة',
      'العناية: غسيل بارد أو تنظيف جاف احترافي',
      'صنع بكل حب في الدار البيضاء، المغرب'
    ],
    isBestSeller: true,
    isNewArrival: true
  },
  {
    id: 'cozy-ribbed-knit-set',
    name: "Modest Cozy Ribbed Knit Two-Piece Set",
    arabicName: 'طقم ريبد مريح من قطعتين',
    price: 299,
    description: "The ultimate modern modest co-ord set. Includes a cozy, long-sleeved hooded tunic that extends to mid-thigh and matching wide-leg ribbed trousers. Beautifully textured and designed for effortless daily style.",
    arabicDescription: "الطقم العصري المريح من قطعتين. يتكون من تونيك طويل بأكمام طويلة وغطاء للرأس (كابيشون) يصل إلى منتصف الفخذ، وسروال واسع متناسق مصنوع من قماش الريبد الدافئ. منسوج بنعومة ومصمم للأناقة اليومية المريحة.",
    category: 'sets',
    image: '/src/assets/images/grey_ribbed_set.jpg',
    images: [
      '/src/assets/images/grey_ribbed_set.jpg'
    ],
    colors: [
      { name: 'Heather Grey', arabicName: 'رمادي ميلونج', hex: '#8C8D91', previewImage: '/src/assets/images/grey_ribbed_set.jpg' },
      { name: 'Olive Green', arabicName: 'أخضر زيتوني', hex: '#3E4B3E' },
      { name: 'Cozy Brown', arabicName: 'بني دافئ', hex: '#5C443C' },
      { name: 'Rust Orange', arabicName: 'أورنج آجوري', hex: '#B25B3E' },
      { name: 'Soft Beige', arabicName: 'بيج كريمي', hex: '#DFD5C6' }
    ],
    sizes: ['M', 'L', 'XL', 'XXL'],
    details: [
      'Set includes: Mid-thigh length hooded tunic and matching pants',
      'Fabric: Premium stretch ribbed knit, incredibly soft and warm',
      'Pants: High-rise, elasticated waistband for maximum comfort',
      'Style: Modern modest streetwear style',
      'Origin: Proudly crafted in Casablanca, Morocco'
    ],
    arabicDetails: [
      'يتكون الطقم من: تونيك طويل بغطاء رأس وسروال متناسق',
      'القماش: ريبد مطاطي فاخر، ناعم جداً ودافئ',
      'السروال: خصر مرتفع بمطاط مريح للغاية',
      'الستايل: ملابس كاجوال عصرية للمحجبات والنساء المحتشمات',
      'المنشأ: صنع بكل فخر في الدار البيضاء، المغرب'
    ],
    isBestSeller: true
  },
  {
    id: 'chicozaz-monogram-tunic',
    name: "Signature Monogram Patterned Tunic",
    arabicName: 'تونيك مطبوع بنقشة شيكوزاز الخاصة',
    price: 279,
    description: "Elevate your look with our limited-edition patterned tunic featuring the signature 'chicozaz' monogram pattern. Elegant asymmetrical hemline and long sleeves make it an eye-catching statement piece.",
    arabicDescription: "تميزي مع هذا التونيك ذو الطبعة الخاصة الحاملة لشعار 'chicozaz' المميز. قصة غير متناظرة أنيقة وأكمام طويلة تمنحك إطلالة عصرية فريدة ومحتشمة.",
    category: 'sets',
    image: 'https://picsum.photos/seed/monogram/600/800', // We can use placeholder or generated, let's keep it clean
    images: ['https://picsum.photos/seed/monogram/600/800'],
    colors: [
      { name: 'Chic Monogram', arabicName: 'طبعة مونوغرام', hex: '#C29B76' }
    ],
    sizes: ['S', 'M', 'L', 'XL'],
    details: [
      'Fabric: Lightweight breathable crepe fabric',
      'Print: Signature chicozaz custom geometric monogram',
      'Cut: High-low asymmetrical flowy hemline',
      'Versatile style: Pairs beautifully with black trousers or leggings'
    ],
    arabicDetails: [
      'القماش: كريب خفيف الوزن ومسامي ومريح جداً',
      'الطبعة: نقشة مونوغرام هندسية حصرية لماركة شيكوزاز',
      'القصة: حاشية انسيابية مائلة أطول من الخلف',
      'تنسيق رائع: يتناسب بشكل مذهل مع السراويل السوداء أو الليغينغز'
    ],
    isNewArrival: true
  },
  {
    id: 'cable-knit-cardigan',
    name: "Luxury Cable-Knit Oversized Cardigan",
    arabicName: 'كارديجان صوف فاخر بفتحة مريحة',
    price: 249,
    description: "The ultimate layering companion. Thick, cozy open-front cardigan featuring beautiful textured cable-knit patterns, slouchy balloon sleeves, and a soft, comfortable fit. Designed to keep you warm and chic.",
    arabicDescription: "شريكك المثالي للدفء والراحة. كارديجان سميك مفتوح من الأمام يتميز بنقشات تريكو مضفرة بارزة، وأكمام منفوخة مريحة. مصمم ليبقيك دافئة وأنيقة طوال اليوم.",
    category: 'cardigans',
    image: 'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?q=80&w=600&h=800&fit=crop', // Beautiful high quality Unsplash cardigan
    images: ['https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?q=80&w=600&h=800&fit=crop'],
    colors: [
      { name: 'Cozy Oatmeal', arabicName: 'شوفاني دافئ', hex: '#D7CCC8' },
      { name: 'Classic Black', arabicName: 'أسود كلاسيكي', hex: '#1A1A1A' },
      { name: 'Warm Cream', arabicName: 'كريمي فاتح', hex: '#F5F5DC' }
    ],
    sizes: ['One Size (Over-Sized)'],
    details: [
      'Fabric: Premium acrylic blend yarn, thick and plush',
      'Features: Open-front slouchy design, beautiful cable braided texture',
      'Sleeves: Dropped shoulder balloon-style sleeves',
      'Size: Oversized slouchy fit, fits S to XXL comfortably'
    ],
    arabicDetails: [
      'القماش: مزيج صوف أكريليك فاخر، سميك وناعم جداً',
      'المميزات: تصميم مريح مفتوح من الأمام بتفاصيل مضفرة كلاسيكية',
      'الأكمام: أكمام منفوخة مريحة مع أكتاف منسدلة',
      'المقاس: قصة فضفاضة موحدة تناسب من سمول إلى دبل إكس لارج'
    ]
  }
];

export const REVIEWS: Review[] = [
  {
    id: 'rev-1',
    name: 'Meriem B.',
    city: 'Casablanca',
    rating: 5,
    text: "The quality of the Crepe Kaftan is incredible! I ordered the Lime Green and Royal Blue and they drape so beautifully. Fast delivery to hay smara too. High recommended Moroccan brand!",
    arabicText: "جودة فستان الكريب خيالية! طلبت الأخضر واللون الأزرق الملكي، طيحتهوم غزال ف اللبس. التوصيل كان سريع تال الدار البيضاء. ماركة مغربية طوب!",
    date: '2026-06-15',
    verified: true
  },
  {
    id: 'rev-2',
    name: 'Khadija T.',
    city: 'Rabat',
    rating: 5,
    text: "Excellent service and the ribbed knit set is my new favorite for daily wear. It's modest, warm, and very stylish. The customer service on WhatsApp is very responsive and helpful.",
    arabicText: "معاملة ممتازة وطقم التريكو ولا المفضل عندي ف الخرجات اليومية. محتشم وسخون وأنيق بزاف. تواصلت معهوم ف الواتساب وكانو سريعين ف الرد ومؤدبين.",
    date: '2026-06-20',
    verified: true
  },
  {
    id: 'rev-3',
    name: 'Sanaa M.',
    city: 'Marrakech',
    rating: 5,
    text: "Very comfortable fabric, ethical craftsmanship and exact fit. I love the gold zipper detail on the dress. Will definitely purchase more colors!",
    arabicText: "الثوب غزال وخياطة فينيسيا متقونة والمقاس جا هو هذاك. عجبني السحاب الذهبي ف الفستان. أكيد غانزيد نطلب ألوان أخرى!",
    date: '2026-06-28',
    verified: true
  }
];
