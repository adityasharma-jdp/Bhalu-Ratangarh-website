import { locations, LocationEntry } from './locations';

export interface TempleDirectoryItem extends LocationEntry {
  deityOrTradition: string;
  observances: string[];
  architectureStyle: string;
}

const templeExtras: Record<
  string,
  { deityOrTradition: string; observances: string[]; architectureStyle: string }
> = {
  'temple-radha-krishna': {
    deityOrTradition: 'Lord Krishna & Radha Rani',
    observances: ['Janmashtami', 'Holi Phagotsav', 'Evening Aarti & Bhajans'],
    architectureStyle: 'Traditional Rajasthani village shrine',
  },
  'temple-baba-ramdev': {
    deityOrTradition: 'Baba Ramdev Ji (Lok Devta of Marwar)',
    observances: ['Baba Ramdev Jayanti (Bhadrapada)', 'Jagran & Bhajan Sandhya'],
    architectureStyle: 'Marwari folk shrine with traditional shikhar',
  },
  'temple-guru-maharaj-samadhi-sthal': {
    deityOrTradition: 'Guru Maharaj Spiritual Memorial',
    observances: ['Remembrance gatherings', 'Spiritual contemplation'],
    architectureStyle: 'Traditional Samadhi memorial pavilion',
  },
};

export const templesData: TempleDirectoryItem[] = locations
  .filter((loc) => loc.category === 'Temples')
  .map((loc) => ({
    ...loc,
    ...(templeExtras[loc.id] ?? {
      deityOrTradition: 'Village Shrine',
      observances: ['Community prayers'],
      architectureStyle: 'Traditional Rajasthani',
    }),
  }));
