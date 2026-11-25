export interface AboutStorySection {
  id: string;
  eyebrow: string;
  title: string;
  hindiTitle: string;
  body: string[];
  editableNote?: string;
}

export const aboutSectionsData: AboutStorySection[] = [
  {
    id: 'introduction',
    eyebrow: '01 • Village Introduction',
    title: 'Bhalu Ratangarh, Jodhpur',
    hindiTitle: 'भालू रतनगढ़ — चामू, जोधपुर',
    body: [
      'Bhalu Ratangarh (also recorded as Bhaloo Ratangarh) is a village and designated Gram Panchayat situated in the Chamu Tehsil of Jodhpur district in Rajasthan, India (PIN 342025, LGD Code 85233).',
      'Rooted in the warm landscape of Marwar, the village is bound together by shared traditions, neighborly hospitality, local enterprise, and deep reverence for its temples and elders.',
    ],
  },
  {
    id: 'history',
    eyebrow: '02 • Village History',
    title: 'Heritage Preserved by Community Memory',
    hindiTitle: 'इतिहास एवं परंपरा (सामुदायिक संकलन)',
    body: [
      'Like many villages across western Rajasthan, Bhalu Ratangarh carries generations of oral history, settlement stories, and agricultural resilience.',
      'To preserve complete factual integrity, verified historical dates, founding timelines, and elder testimonies are maintained in an open community archive — villagers and elders are invited to contribute documented records via the Community Contributions page.',
    ],
    editableNote: 'Editable section: verified historical records & elder stories can be added as confirmed.',
  },
  {
    id: 'culture',
    eyebrow: '03 • Culture & Traditions',
    title: 'Marwari Warmth & Folk Expression',
    hindiTitle: 'मारवाड़ी संस्कृति और लोक कला',
    body: [
      'Life in Bhalu Ratangarh reflects classic Marwari hospitality — welcoming guests with warmth, honoring elders, and passing down traditional attire, folk songs, and courtyard Mandana art.',
      'Everyday expressions blend Marwari and Hindi seamlessly, captured in the village motto: "म्हारी माटी, म्हारो मान".',
    ],
  },
  {
    id: 'festivals',
    eyebrow: '04 • Rajasthani Festivals',
    title: 'Seasons of Devotion & Joy',
    hindiTitle: 'तीज-त्यौहार और सामूहिक उत्सव',
    body: [
      'Across the calendar, villagers gather for Janmashtami at Radha Krishna Temple, Baba Ramdev Jayanti bhajans and jagrans, Teej, Gangaur, Holi, and Deepavali.',
      'These festivals bring families, youth, and neighboring dhanis together in celebration and shared devotion.',
    ],
  },
  {
    id: 'lifestyle',
    eyebrow: '05 • Village Lifestyle & Community Development',
    title: 'From Traditional Roots to Digital Identity',
    hindiTitle: 'ग्रामीण जीवन और डिजिटल पहल',
    body: [
      'Supported by agriculture, local trade, kirana stores, essential repair services, and civic coordination through Gram Panchayat Bhalu Ratangarh, the village balances traditional values with modern connectivity.',
      'Through Bhalu Ratangarh Updates (@bhaluratanagarh_updates) and this digital village portal, residents near and far can stay connected with local places, culture, and community growth.',
    ],
  },
];
