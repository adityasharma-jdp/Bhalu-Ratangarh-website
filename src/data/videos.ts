export interface VillageVideoItem {
  id: string;
  title: string;
  hindiTitle: string;
  category: 'Village Celebrations' | 'Local Events' | 'Cultural Moments' | 'Community Activities';
  description: string;
  thumbnailPath: string;
  videoFilePath: string | null;
  externalUrl: string;
  sourceLabel: string;
  uploaded: boolean;
}

export const villageVideosData: VillageVideoItem[] = [
  {
    id: 'vid-village-celebrations',
    title: 'Bhalu Ratangarh Village Celebrations',
    hindiTitle: 'गाँव के उत्सव और मेल-जोल',
    category: 'Village Celebrations',
    description:
      'Festive processions, traditional Rajasthani music, and community celebrations shared through @bhaluratanagarh_updates. Drop an MP4 into public/assets/videos/ to play directly on this page.',
    thumbnailPath: '/assets/videos/reel-celebrations.jpg',
    videoFilePath: null,
    externalUrl: 'https://www.instagram.com/bhaluratanagarh_updates/',
    sourceLabel: 'Watch on Instagram (@bhaluratanagarh_updates)',
    uploaded: false,
  },
  {
    id: 'vid-cultural-moments',
    title: 'Marwari Culture & Folk Traditions',
    hindiTitle: 'मारवाड़ी संस्कृति और लोक परंपरा',
    category: 'Cultural Moments',
    description:
      'Glimpses of Rajasthani attire, hospitality, folk songs, and everyday traditions of Bhalu Ratangarh.',
    thumbnailPath: '/assets/videos/reel-culture.jpg',
    videoFilePath: null,
    externalUrl: 'https://www.instagram.com/bhaluratanagarh_updates/',
    sourceLabel: 'Watch on Instagram (@bhaluratanagarh_updates)',
    uploaded: false,
  },
  {
    id: 'vid-temple-events',
    title: 'Temple Bhajan & Aarti Moments',
    hindiTitle: 'भजन संध्या और मंदिर दर्शन',
    category: 'Local Events',
    description:
      'Devotional gatherings from Radha Krishna Temple, Baba Ramdev Temple, and Guru Maharaj Samadhi Sthal.',
    thumbnailPath: '/assets/videos/reel-temples.jpg',
    videoFilePath: null,
    externalUrl: 'https://www.instagram.com/bhaluratanagarh_updates/',
    sourceLabel: 'Watch on Instagram (@bhaluratanagarh_updates)',
    uploaded: false,
  },
  {
    id: 'vid-community-life',
    title: 'Everyday Life in Bhalu Ratangarh',
    hindiTitle: 'म्हारे गाँव री रोज़मर्रा री ज़िंदगी',
    category: 'Community Activities',
    description:
      'Authentic reels showcasing agriculture, local shops, village youth, and community life across Bhalu Ratangarh.',
    thumbnailPath: '/assets/videos/reel-village-life.jpg',
    videoFilePath: null,
    externalUrl: 'https://www.instagram.com/bhaluratanagarh_updates/',
    sourceLabel: 'Watch on Instagram (@bhaluratanagarh_updates)',
    uploaded: false,
  },
];
