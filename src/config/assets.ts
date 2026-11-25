export type AssetCategory =
  | 'village'
  | 'temples'
  | 'shops'
  | 'people'
  | 'festivals'
  | 'gallery'
  | 'videos'
  | 'illustrations'
  | 'logos'
  | 'reference-design';

export interface VillageAssetEntry {
  id: string;
  category: AssetCategory;
  path: string;
  alt: string;
  aspectRatio: '16/9' | '4/3' | '1/1' | '3/4';
  fallbackTheme: 'temple' | 'shop' | 'village' | 'festival' | 'institution' | 'social' | 'area';
  uploaded: boolean;
}

/**
 * Centralized asset registry for Bhalu Ratangarh Digital Village.
 * Drop your real photographs into public/assets/<category>/ and set `uploaded: true`
 * (or keep matching filenames) so components automatically render authentic photos
 * instead of illustrated folk-art placeholders.
 */
export const ASSET_MAP: Record<string, VillageAssetEntry> = {
  heroVillageLandscape: {
    id: 'heroVillageLandscape',
    category: 'village',
    path: '/assets/village/bhalu-ratangarh-panoramic.jpg',
    alt: 'Panoramic view of Bhalu Ratangarh village in Chamu, Jodhpur, Rajasthan',
    aspectRatio: '16/9',
    fallbackTheme: 'village',
    uploaded: false,
  },
  instagramAvatar: {
    id: 'instagramAvatar',
    category: 'reference-design',
    path: '/assets/reference-design/instagram-profile-avatar.png',
    alt: 'Bhalu Ratangarh Updates official Instagram profile logo',
    aspectRatio: '1/1',
    fallbackTheme: 'social',
    uploaded: false,
  },
  instagramReference: {
    id: 'instagramReference',
    category: 'reference-design',
    path: '/assets/reference-design/instagram-profile-reference.png',
    alt: 'Official @bhaluratanagarh_updates Instagram profile reference',
    aspectRatio: '3/4',
    fallbackTheme: 'social',
    uploaded: false,
  },
  shopBhawaniTube: {
    id: 'shopBhawaniTube',
    category: 'shops',
    path: '/assets/shops/bhawani-tube-repair.jpg',
    alt: 'Bhawani Tube Repair & Puncture Service in Bhalu Ratangarh',
    aspectRatio: '4/3',
    fallbackTheme: 'shop',
    uploaded: false,
  },
  shopMajisaKirana: {
    id: 'shopMajisaKirana',
    category: 'shops',
    path: '/assets/shops/majisa-kirana-store.jpg',
    alt: 'Majisa Kirana Store in Bhalu Ratangarh',
    aspectRatio: '4/3',
    fallbackTheme: 'shop',
    uploaded: false,
  },
  shopIMataKirana: {
    id: 'shopIMataKirana',
    category: 'shops',
    path: '/assets/shops/i-mata-kirana-store.jpg',
    alt: 'I Mata Kirana Store in Bhalu Ratangarh',
    aspectRatio: '4/3',
    fallbackTheme: 'shop',
    uploaded: false,
  },
  templeRadhaKrishna: {
    id: 'templeRadhaKrishna',
    category: 'temples',
    path: '/assets/temples/radha-krishna-temple.jpg',
    alt: 'Radha Krishna Temple, Bhalu Ratangarh',
    aspectRatio: '4/3',
    fallbackTheme: 'temple',
    uploaded: false,
  },
  templeBabaRamdev: {
    id: 'templeBabaRamdev',
    category: 'temples',
    path: '/assets/temples/baba-ramdev-temple.jpg',
    alt: 'Baba Ramdev Temple, Bhalu Ratangarh',
    aspectRatio: '4/3',
    fallbackTheme: 'temple',
    uploaded: false,
  },
  templeGuruMaharaj: {
    id: 'templeGuruMaharaj',
    category: 'temples',
    path: '/assets/temples/guru-maharaj-samadhi-sthal.jpg',
    alt: 'Guru Maharaj Samadhi Sthal, Bhalu Ratangarh',
    aspectRatio: '4/3',
    fallbackTheme: 'temple',
    uploaded: false,
  },
  instGramPanchayat: {
    id: 'instGramPanchayat',
    category: 'village',
    path: '/assets/village/gram-panchayat-bhalu-ratangarh.jpg',
    alt: 'Gram Panchayat Bhalu Ratangarh building',
    aspectRatio: '4/3',
    fallbackTheme: 'institution',
    uploaded: false,
  },
  aboutHeritage: {
    id: 'aboutHeritage',
    category: 'festivals',
    path: '/assets/festivals/village-heritage.jpg',
    alt: 'Traditional heritage and culture of Bhalu Ratangarh, Jodhpur',
    aspectRatio: '4/3',
    fallbackTheme: 'festival',
    uploaded: false,
  },
};
