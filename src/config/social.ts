export interface InstagramReelHighlight {
  id: string;
  title: string;
  hindiTitle: string;
  category: 'Culture' | 'Village Life' | 'Temples' | 'Celebrations';
  thumbnailPath: string;
  instagramUrl: string;
  caption: string;
  mediaStatus: 'pending-upload' | 'uploaded';
}

export const SOCIAL_CONFIG = {
  brandName: 'BHALU RATANGARH UPDATES',
  instagram: {
    handle: '@bhaluratanagarh_updates',
    displayName: 'bhaluratanagarh.official',
    category: 'Digital Creator',
    profileUrl: 'https://www.instagram.com/bhaluratanagarh_updates/',
    dmUrl: 'https://ig.me/m/bhaluratanagarh_updates',
    locationHindi: 'भालू रतनगढ़, राजस्थान',
    locationEnglish: 'Bhalu Ratangarh, Chamu, Jodhpur, Rajasthan',
    bioLines: [
      '❤️ म्हारी माटी, म्हारो मान',
      '📍 भालू रतनगढ़, राजस्थान 🌾',
      '🎬 Village Life | Culture | Reels',
      '📩 Collab या गाँव की जानकारी के लिए DM करें',
    ],
    avatarPath: '/assets/reference-design/instagram-profile-avatar.png',
    referenceScreenshotPath: '/assets/reference-design/instagram-profile-reference.png',
  },
  // Editable list of Instagram Reels cards; replace thumbnailPath and instagramUrl
  // once actual reels/thumbnails are uploaded to public/assets/videos/
  featuredReels: [
    {
      id: 'reel-village-life',
      title: 'Morning Life in Bhalu Ratangarh',
      hindiTitle: 'भोर की सूरत — म्हारो गाँव',
      category: 'Village Life',
      thumbnailPath: '/assets/videos/reel-village-life.jpg',
      instagramUrl: 'https://www.instagram.com/bhaluratanagarh_updates/',
      caption: 'Village mornings, desert breeze, and community warmth. Add direct reel URL once uploaded.',
      mediaStatus: 'pending-upload',
    },
    {
      id: 'reel-culture',
      title: 'Rajasthani Heritage & Folk Traditions',
      hindiTitle: 'राजस्थानी लोक संस्कृति',
      category: 'Culture',
      thumbnailPath: '/assets/videos/reel-culture.jpg',
      instagramUrl: 'https://www.instagram.com/bhaluratanagarh_updates/',
      caption: 'Celebrating Marwari traditions and folk artistry from Bhalu Ratangarh.',
      mediaStatus: 'pending-upload',
    },
    {
      id: 'reel-temples',
      title: 'Evening Aarti & Temple Bells',
      hindiTitle: 'संध्या आरती और भक्ति',
      category: 'Temples',
      thumbnailPath: '/assets/videos/reel-temples.jpg',
      instagramUrl: 'https://www.instagram.com/bhaluratanagarh_updates/',
      caption: 'Devotional moments at Radha Krishna Temple & Baba Ramdev Temple.',
      mediaStatus: 'pending-upload',
    },
    {
      id: 'reel-celebrations',
      title: 'Village Festivals & Gatherings',
      hindiTitle: 'मेलो और तीज-त्यौहार',
      category: 'Celebrations',
      thumbnailPath: '/assets/videos/reel-celebrations.jpg',
      instagramUrl: 'https://www.instagram.com/bhaluratanagarh_updates/',
      caption: 'Community celebrations and seasonal festivities across the village.',
      mediaStatus: 'pending-upload',
    },
  ] satisfies InstagramReelHighlight[],
} as const;
