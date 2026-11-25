export type AdministrativeStatus =
  | 'Officially Recognized Gram Panchayat'
  | 'Preliminary Research List (Unverified Administrative Status)';

export interface VillageAreaItem {
  id: string;
  slug: string;
  name: string;
  hindiName: string;
  administrativeStatus: AdministrativeStatus;
  verified: boolean;
  description: string;
  notes: string;
  latitude: number | null;
  longitude: number | null;
  coordinateVerified: boolean;
}

export const villageAreasData: VillageAreaItem[] = [
  {
    id: 'area-bhalu-ratangarh',
    slug: 'bhalu-ratangarh',
    name: 'Bhalu Ratangarh',
    hindiName: 'भालू रतनगढ़',
    administrativeStatus: 'Officially Recognized Gram Panchayat',
    verified: true,
    description:
      'Primary village and designated Gram Panchayat under Chamu Tehsil, Jodhpur District, Rajasthan (LGD Code 85233, PIN 342025).',
    notes: 'Confirmed revenue village & Gram Panchayat in Chamu development block.',
    latitude: null,
    longitude: null,
    coordinateVerified: false,
  },
  {
    id: 'area-bhalu-brahmpuri',
    slug: 'bhalu-brahmpuri',
    name: 'Bhalu Brahmpuri',
    hindiName: 'भालू ब्रह्मपुरी',
    administrativeStatus: 'Preliminary Research List (Unverified Administrative Status)',
    verified: false,
    description: 'Part of the preliminary research list of local settlements, dhanis, or nagars associated with the Bhalu region.',
    notes: 'Status editable: awaiting official revenue/ward classification confirmation.',
    latitude: null,
    longitude: null,
    coordinateVerified: false,
  },
  {
    id: 'area-ranjeet-singh-nagar',
    slug: 'ranjeet-singh-nagar',
    name: 'Ranjeet Singh Nagar',
    hindiName: 'रणजीत सिंह नगर',
    administrativeStatus: 'Preliminary Research List (Unverified Administrative Status)',
    verified: false,
    description: 'Listed in preliminary community research as a local nagar/habitation name around Bhalu Ratangarh.',
    notes: 'Status editable: awaiting revenue village or ward verification.',
    latitude: null,
    longitude: null,
    coordinateVerified: false,
  },
  {
    id: 'area-bhalu-kumbaniya',
    slug: 'bhalu-kumbaniya',
    name: 'Bhalu Kumbaniya',
    hindiName: 'भालू कुम्बाणिया',
    administrativeStatus: 'Preliminary Research List (Unverified Administrative Status)',
    verified: false,
    description: 'Included in preliminary regional research list for local verification.',
    notes: 'Status editable: confirm whether separate revenue village, dhani, or ward.',
    latitude: null,
    longitude: null,
    coordinateVerified: false,
  },
  {
    id: 'area-bhalu-bharatnagar',
    slug: 'bhalu-bharatnagar',
    name: 'Bhalu Bharatnagar',
    hindiName: 'भालू भारतनगर',
    administrativeStatus: 'Preliminary Research List (Unverified Administrative Status)',
    verified: false,
    description: 'Included in preliminary regional research list for local verification.',
    notes: 'Status editable: awaiting official panchayat/revenue verification.',
    latitude: null,
    longitude: null,
    coordinateVerified: false,
  },
  {
    id: 'area-bhalu-bhatner-nagar',
    slug: 'bhalu-bhatner-nagar',
    name: 'Bhalu Bhatner Nagar',
    hindiName: 'भालू भटनेर नगर',
    administrativeStatus: 'Preliminary Research List (Unverified Administrative Status)',
    verified: false,
    description: 'Included in preliminary regional research list for local verification.',
    notes: 'Status editable: awaiting official panchayat/revenue verification.',
    latitude: null,
    longitude: null,
    coordinateVerified: false,
  },
  {
    id: 'area-bhalu-devrajgarh',
    slug: 'bhalu-devrajgarh',
    name: 'Bhalu Devrajgarh',
    hindiName: 'भालू देवराजगढ़',
    administrativeStatus: 'Preliminary Research List (Unverified Administrative Status)',
    verified: false,
    description: 'Included in preliminary regional research list for local verification.',
    notes: 'Status editable: awaiting official panchayat/revenue verification.',
    latitude: null,
    longitude: null,
    coordinateVerified: false,
  },
  {
    id: 'area-punawat-nagar',
    slug: 'punawat-nagar',
    name: 'Punawat Nagar',
    hindiName: 'पुनावत नगर',
    administrativeStatus: 'Preliminary Research List (Unverified Administrative Status)',
    verified: false,
    description: 'Included in preliminary regional research list for local verification.',
    notes: 'Status editable: awaiting official panchayat/revenue verification.',
    latitude: null,
    longitude: null,
    coordinateVerified: false,
  },
  {
    id: 'area-shri-karani-nagar',
    slug: 'shri-karani-nagar',
    name: 'Shri Karani Nagar',
    hindiName: 'श्री करणी नगर',
    administrativeStatus: 'Preliminary Research List (Unverified Administrative Status)',
    verified: false,
    description: 'Included in preliminary regional research list for local verification.',
    notes: 'Status editable: awaiting official panchayat/revenue verification.',
    latitude: null,
    longitude: null,
    coordinateVerified: false,
  },
  {
    id: 'area-tejsingh-nagar',
    slug: 'tejsingh-nagar',
    name: 'Tejsingh Nagar',
    hindiName: 'तेजसिंह नगर',
    administrativeStatus: 'Preliminary Research List (Unverified Administrative Status)',
    verified: false,
    description: 'Included in preliminary regional research list for local verification.',
    notes: 'Status editable: awaiting official panchayat/revenue verification.',
    latitude: null,
    longitude: null,
    coordinateVerified: false,
  },
  {
    id: 'area-bhalu-aashapura',
    slug: 'bhalu-aashapura',
    name: 'Bhalu Aashapura',
    hindiName: 'भालू आशापुरा',
    administrativeStatus: 'Preliminary Research List (Unverified Administrative Status)',
    verified: false,
    description: 'Included in preliminary regional research list for local verification.',
    notes: 'Status editable: awaiting official panchayat/revenue verification.',
    latitude: null,
    longitude: null,
    coordinateVerified: false,
  },
];
