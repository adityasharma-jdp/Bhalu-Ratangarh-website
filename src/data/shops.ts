import { locations, LocationEntry } from './locations';

export interface ShopDirectoryItem extends LocationEntry {
  shopType: string;
  services: string[];
  ownerNote?: string;
}

const shopExtras: Record<string, { shopType: string; services: string[]; ownerNote?: string }> = {
  'shop-bhawani-tube-repair': {
    shopType: 'Automotive & Tyre Repair',
    services: ['Tube puncture repair', 'Air filling & valve check', 'Two-wheeler & tractor support'],
    ownerNote: 'Provisional name supplied in initial directory — awaiting owner confirmation.',
  },
  'shop-majisa-kirana-store': {
    shopType: 'Kirana & General Provisions',
    services: ['Daily groceries', 'Grains, pulses & spices', 'Household supplies'],
  },
  'shop-i-mata-kirana-store': {
    shopType: 'Kirana & Daily Essentials',
    services: ['Groceries & staples', 'Packaged goods', 'Everyday village needs'],
  },
};

export const shopsData: ShopDirectoryItem[] = locations
  .filter((loc) => loc.category === 'Shops')
  .map((loc) => ({
    ...loc,
    ...(shopExtras[loc.id] ?? {
      shopType: 'Local Business',
      services: ['Village essentials'],
    }),
  }));
