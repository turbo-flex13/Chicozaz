export interface Color {
  name: string;
  arabicName: string;
  hex: string;
  previewImage?: string;
}

export interface Product {
  id: string;
  name: string;
  arabicName: string;
  price: number; // in MAD (Moroccan Dirham)
  description: string;
  arabicDescription: string;
  category: 'dresses' | 'sets' | 'cardigans';
  image: string;
  images: string[];
  colors: Color[];
  sizes: string[];
  details: string[];
  arabicDetails: string[];
  isBestSeller?: boolean;
  isNewArrival?: boolean;
}

export interface CartItem {
  product: Product;
  selectedColor?: Color;
  selectedSize: string;
  quantity: number;
}

export interface CustomerDetails {
  fullName: string;
  phone: string;
  city: string;
  address: string;
  notes?: string;
}

export interface Order {
  id: string;
  items: CartItem[];
  customer: CustomerDetails;
  total: number;
  date: string;
  status: 'pending' | 'confirmed' | 'shipped';
}

export interface Review {
  id: string;
  name: string;
  city: string;
  rating: number;
  text: string;
  arabicText?: string;
  date: string;
  verified: boolean;
}
