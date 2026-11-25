export type GalleryCategory =
  | 'All'
  | 'Village Life'
  | 'Temples'
  | 'Shops & Markets'
  | 'Festivals & Culture'
  | 'Landscapes';

export interface GalleryPhoto {
  id: string;
  title: string;
  hindiTitle: string;
  category: Exclude<GalleryCategory, 'All'>;
  src: string;
  alt: string;
  caption: string;
  aspectRatio: '4/3' | '3/4' | '16/9' | '1/1';
  fallbackTheme: 'temple' | 'shop' | 'village' | 'festival' | 'institution' | 'area';
  uploaded: boolean;
}

/**
 * Gallery configuration mapped to public/assets/gallery/.
 * Add new entries here and drop image files into public/assets/gallery/
 * without touching the gallery layout or lightbox code.
 */
export const galleryPhotos: GalleryPhoto[] = [
  {
    id: 'gal-village-sunrise',
    title: 'Desert Morning Over Bhalu Ratangarh',
    hindiTitle: 'भोर री किरणां — भालू रतनगढ़',
    category: 'Landscapes',
    src: '/assets/gallery/village-sunrise.jpg',
    alt: 'Morning light across Bhalu Ratangarh village in Jodhpur district',
    caption: 'Early morning glow across the Marwar plains of Bhalu Ratangarh. Upload your village sunrise photograph to public/assets/gallery/village-sunrise.jpg.',
    aspectRatio: '16/9',
    fallbackTheme: 'village',
    uploaded: false,
  },
  {
    id: 'gal-radha-krishna',
    title: 'Radha Krishna Temple Courtyard',
    hindiTitle: 'राधा कृष्ण मंदिर प्रांगण',
    category: 'Temples',
    src: '/assets/gallery/radha-krishna-temple.jpg',
    alt: 'Radha Krishna Temple in Bhalu Ratangarh',
    caption: 'Devotional sanctuary of Radha Krishna Temple in Bhalu Ratangarh. Replace with uploaded temple photo.',
    aspectRatio: '3/4',
    fallbackTheme: 'temple',
    uploaded: false,
  },
  {
    id: 'gal-baba-ramdev',
    title: 'Baba Ramdev Temple Shrine',
    hindiTitle: 'बाबा रामदेव जी मंदिर',
    category: 'Temples',
    src: '/assets/gallery/baba-ramdev-temple.jpg',
    alt: 'Baba Ramdev Temple in Bhalu Ratangarh',
    caption: 'Shrine honoring Lok Devta Baba Ramdev Ji. Replace with uploaded temple photograph.',
    aspectRatio: '4/3',
    fallbackTheme: 'temple',
    uploaded: false,
  },
  {
    id: 'gal-kirana-market',
    title: 'Village Kirana & Daily Life',
    hindiTitle: 'गाँव की दुकानें और रौनक',
    category: 'Shops & Markets',
    src: '/assets/gallery/village-shops.jpg',
    alt: 'Local kirana stores and village commerce in Bhalu Ratangarh',
    caption: 'Everyday warmth around local shops like Majisa Kirana Store and I Mata Kirana Store.',
    aspectRatio: '4/3',
    fallbackTheme: 'shop',
    uploaded: false,
  },
  {
    id: 'gal-festivals-mandana',
    title: 'Rajasthani Mandana & Festive Traditions',
    hindiTitle: 'मांडणा कला और तीज-त्यौहार',
    category: 'Festivals & Culture',
    src: '/assets/gallery/mandana-festivals.jpg',
    alt: 'Traditional Mandana folk art and Rajasthani festive traditions',
    caption: 'Traditional courtyard Mandana patterns celebrating Teej, Gangaur, and Deepavali.',
    aspectRatio: '1/1',
    fallbackTheme: 'festival',
    uploaded: false,
  },
  {
    id: 'gal-gram-panchayat',
    title: 'Gram Panchayat & Public Square',
    hindiTitle: 'ग्राम पंचायत भवन',
    category: 'Village Life',
    src: '/assets/gallery/gram-panchayat.jpg',
    alt: 'Gram Panchayat Bhalu Ratangarh civic hub',
    caption: 'Civic gathering point for Gram Panchayat Bhalu Ratangarh, Chamu block.',
    aspectRatio: '4/3',
    fallbackTheme: 'institution',
    uploaded: false,
  },
  {
    id: 'gal-guru-maharaj',
    title: 'Guru Maharaj Samadhi Sthal',
    hindiTitle: 'गुरु महाराज समाधि स्थल',
    category: 'Temples',
    src: '/assets/gallery/guru-maharaj-sthal.jpg',
    alt: 'Guru Maharaj Samadhi Sthal in Bhalu Ratangarh',
    caption: 'Serene spiritual memorial respected by the village community.',
    aspectRatio: '3/4',
    fallbackTheme: 'temple',
    uploaded: false,
  },
  {
    id: 'gal-village-lanes',
    title: 'Village Lanes & Rural Heritage',
    hindiTitle: 'गाँव की गलियाँ और संस्कृति',
    category: 'Village Life',
    src: '/assets/gallery/village-lanes.jpg',
    alt: 'Traditional rural lanes and homes of Bhalu Ratangarh',
    caption: 'Har Gali, Har Jagah, Hamari Pehchaan — authentic lanes of Bhalu Ratangarh.',
    aspectRatio: '4/3',
    fallbackTheme: 'area',
    uploaded: false,
  },
];
