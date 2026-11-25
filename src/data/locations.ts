export type LocationCategory =
  | 'Shops'
  | 'Temples'
  | 'Government'
  | 'Village Areas'
  | 'Important Places';

export type VerificationStatus =
  | 'verified'
  | 'preliminary'
  | 'provisional'
  | 'pending-verification';

export interface LocationEntry {
  id: string;
  slug: string;
  name: string;
  hindiName?: string;
  category: LocationCategory;
  description: string;
  latitude: number | null;
  longitude: number | null;
  address: string;
  phone: string | null;
  openingHours: string | null;
  image: string;
  fallbackTheme: 'temple' | 'shop' | 'village' | 'festival' | 'institution' | 'social' | 'area';
  verified: boolean;
  coordinateVerified: boolean;
  verificationStatus: VerificationStatus;
  verificationNote?: string;
  googleMapsUrl: string;
  highlights?: string[];
}

export const VILLAGE_REGION_META = {
  villageName: 'Bhalu Ratangarh',
  alternateSpelling: 'Bhaloo Ratangarh',
  tehsil: 'Chamu',
  district: 'Jodhpur',
  state: 'Rajasthan',
  country: 'India',
  pinCode: '342025',
  lgdCode: '85233',
  // Verified Chamu tehsil / regional reference point (used as initial map viewport center)
  regionalCenterLat: 26.6507,
  regionalCenterLng: 72.5614,
  regionalZoom: 12,
};

export const locations: LocationEntry[] = [
  {
    id: 'chamu-bhalu-regional-anchor',
    slug: 'bhalu-ratangarh-village-zone',
    name: 'Bhalu Ratangarh (Chamu Regional Anchor)',
    hindiName: 'भालू रतनगढ़ (चामू क्षेत्र)',
    category: 'Important Places',
    description:
      'Bhalu Ratangarh (LGD Code 85233, PIN 342025) is a Gram Panchayat village in Chamu Tehsil, Jodhpur District, Rajasthan. Map viewport is anchored on verified Chamu Tehsil coordinates (26.6507° N, 72.5614° E); exact village hamlet polygon can be queried live via OpenStreetMap Nominatim.',
    latitude: 26.6507,
    longitude: 72.5614,
    address: 'Bhalu Ratangarh, Chamu Tehsil, Jodhpur, Rajasthan 342025',
    phone: null,
    openingHours: null,
    image: '/assets/village/bhalu-ratangarh-panoramic.jpg',
    fallbackTheme: 'village',
    verified: true,
    coordinateVerified: true,
    verificationStatus: 'verified',
    verificationNote: 'Regional reference coordinates verified for Chamu Tehsil, Jodhpur. Exact village centroid pending community GPS survey.',
    googleMapsUrl: 'https://www.google.com/maps/dir/?api=1&destination=26.6507,72.5614',
    highlights: ['Gram Panchayat: Bhalu Ratangarh', 'Tehsil: Chamu', 'District: Jodhpur', 'PIN: 342025'],
  },
  // LOCAL SHOPS
  {
    id: 'shop-bhawani-tube-repair',
    slug: 'bhawani-tube-repair-puncture-service',
    name: 'Bhawani Tube Repair & Puncture Service',
    hindiName: 'भवानी ट्यूब रिपेयर एवं पंचर सर्विस',
    category: 'Shops',
    description:
      'Local roadside tyre, tube repair, and puncture service supporting motorcycles, tractors, and village vehicles in Bhalu Ratangarh. (Provisional listing name awaiting owner confirmation.)',
    latitude: null,
    longitude: null,
    address: 'Bhalu Ratangarh, Chamu, Jodhpur, Rajasthan 342025',
    phone: null,
    openingHours: 'Pending owner confirmation',
    image: '/assets/shops/bhawani-tube-repair.jpg',
    fallbackTheme: 'shop',
    verified: false,
    coordinateVerified: false,
    verificationStatus: 'provisional',
    verificationNote: 'Provisional name awaiting owner confirmation; exact GPS coordinates pending verification.',
    googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=Bhalu+Ratangarh+Chamu+Jodhpur+Rajasthan',
    highlights: ['Two-wheeler & tractor tube repair', 'Essential village roadside service'],
  },
  {
    id: 'shop-majisa-kirana-store',
    slug: 'majisa-kirana-store',
    name: 'Majisa Kirana Store',
    hindiName: 'माजीसा किराणा स्टोर',
    category: 'Shops',
    description:
      'Neighborhood grocery and general provisions store serving everyday household essentials, grains, spices, and daily needs for families in Bhalu Ratangarh.',
    latitude: null,
    longitude: null,
    address: 'Bhalu Ratangarh, Chamu, Jodhpur, Rajasthan 342025',
    phone: null,
    openingHours: 'Pending owner confirmation',
    image: '/assets/shops/majisa-kirana-store.jpg',
    fallbackTheme: 'shop',
    verified: false,
    coordinateVerified: false,
    verificationStatus: 'pending-verification',
    verificationNote: 'Shop details and exact GPS coordinates pending owner verification.',
    googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=Majisa+Kirana+Store+Bhalu+Ratangarh+Jodhpur',
    highlights: ['Daily groceries & household goods', 'Local community shop'],
  },
  {
    id: 'shop-i-mata-kirana-store',
    slug: 'i-mata-kirana-store',
    name: 'I Mata Kirana Store',
    hindiName: 'आई माता किराणा स्टोर',
    category: 'Shops',
    description:
      'Local kirana and daily provision store providing groceries, staples, and everyday supplies for residents of Bhalu Ratangarh.',
    latitude: null,
    longitude: null,
    address: 'Bhalu Ratangarh, Chamu, Jodhpur, Rajasthan 342025',
    phone: null,
    openingHours: 'Pending owner confirmation',
    image: '/assets/shops/i-mata-kirana-store.jpg',
    fallbackTheme: 'shop',
    verified: false,
    coordinateVerified: false,
    verificationStatus: 'pending-verification',
    verificationNote: 'Shop details and exact GPS coordinates pending owner verification.',
    googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=I+Mata+Kirana+Store+Bhalu+Ratangarh+Jodhpur',
    highlights: ['Groceries & daily essentials', 'Village neighborhood store'],
  },
  // GOVERNMENT & PUBLIC INSTITUTIONS
  {
    id: 'gov-gram-panchayat-bhalu-ratangarh',
    slug: 'gram-panchayat-bhalu-ratangarh',
    name: 'Gram Panchayat Bhalu Ratangarh',
    hindiName: 'ग्राम पंचायत भालू रतनगढ़',
    category: 'Government',
    description:
      'Designated Gram Panchayat office for Bhalu Ratangarh under Chamu Panchayat Samiti, Jodhpur District (LGD Code 85233), supporting local civic administration and village development.',
    latitude: null,
    longitude: null,
    address: 'Gram Panchayat Bhawan, Bhalu Ratangarh, Chamu, Jodhpur, Rajasthan 342025',
    phone: null,
    openingHours: 'Standard Rajasthan Gram Panchayat hours (verify locally)',
    image: '/assets/village/gram-panchayat-bhalu-ratangarh.jpg',
    fallbackTheme: 'institution',
    verified: true,
    coordinateVerified: false,
    verificationStatus: 'verified',
    verificationNote: 'Official Gram Panchayat confirmed under Chamu block; exact building GPS coordinates pending verification.',
    googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=Gram+Panchayat+Bhalu+Ratangarh+Chamu+Jodhpur',
    highlights: ['LGD Code: 85233', 'Panchayat Samiti: Chamu', 'Civic & rural development'],
  },
  // TEMPLES & RELIGIOUS PLACES
  {
    id: 'temple-radha-krishna',
    slug: 'radha-krishna-temple',
    name: 'Radha Krishna Temple',
    hindiName: 'राधा कृष्ण मंदिर',
    category: 'Temples',
    description:
      'Sacred village temple dedicated to Lord Krishna and Radha Rani, hosting daily prayers, evening aarti, Janmashtami celebrations, and community bhajans.',
    latitude: null,
    longitude: null,
    address: 'Bhalu Ratangarh, Chamu, Jodhpur, Rajasthan 342025',
    phone: null,
    openingHours: 'Morning & Evening Aarti (exact timings pending verification)',
    image: '/assets/temples/radha-krishna-temple.jpg',
    fallbackTheme: 'temple',
    verified: false,
    coordinateVerified: false,
    verificationStatus: 'pending-verification',
    verificationNote: 'Community-listed sacred place; exact GPS coordinates and temple timings pending verification.',
    googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=Radha+Krishna+Temple+Bhalu+Ratangarh+Jodhpur',
    highlights: ['Daily prayers & bhajan gatherings', 'Janmashtami & festival hub'],
  },
  {
    id: 'temple-baba-ramdev',
    slug: 'baba-ramdev-temple',
    name: 'Baba Ramdev Temple',
    hindiName: 'बाबा रामदेव मंदिर',
    category: 'Temples',
    description:
      'Revered shrine dedicated to Lok Devta Baba Ramdev Ji (Ramdevra tradition), deeply honored across Marwar and Jodhpur villages with devotional gatherings and Ramdev Jayanti.',
    latitude: null,
    longitude: null,
    address: 'Bhalu Ratangarh, Chamu, Jodhpur, Rajasthan 342025',
    phone: null,
    openingHours: 'Daily darshan (exact timings pending verification)',
    image: '/assets/temples/baba-ramdev-temple.jpg',
    fallbackTheme: 'temple',
    verified: false,
    coordinateVerified: false,
    verificationStatus: 'pending-verification',
    verificationNote: 'Community-listed sacred place; exact GPS coordinates pending verification.',
    googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=Baba+Ramdev+Temple+Bhalu+Ratangarh+Jodhpur',
    highlights: ['Lok Devta Baba Ramdev Ji devotion', 'Marwari bhajan & jagran traditions'],
  },
  {
    id: 'temple-guru-maharaj-samadhi-sthal',
    slug: 'guru-maharaj-samadhi-sthal',
    name: 'Guru Maharaj Samadhi Sthal',
    hindiName: 'गुरु महाराज समाधि स्थल',
    category: 'Temples',
    description:
      'Peaceful spiritual memorial and samadhi sthal respected by villagers for quiet reflection, remembrance, and traditional gatherings.',
    latitude: null,
    longitude: null,
    address: 'Bhalu Ratangarh, Chamu, Jodhpur, Rajasthan 342025',
    phone: null,
    openingHours: 'Open for respectful visits',
    image: '/assets/temples/guru-maharaj-samadhi-sthal.jpg',
    fallbackTheme: 'temple',
    verified: false,
    coordinateVerified: false,
    verificationStatus: 'pending-verification',
    verificationNote: 'Community-listed spiritual site; exact GPS coordinates and historical notes pending verification.',
    googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=Bhalu+Ratangarh+Chamu+Jodhpur+Rajasthan',
    highlights: ['Spiritual memorial site', 'Quiet community reverence'],
  },
];
