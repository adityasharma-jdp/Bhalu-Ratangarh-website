import { locations, LocationEntry } from './locations';

export interface InstitutionItem extends LocationEntry {
  department: string;
  administrativeUnit: string;
  lgdCode?: string;
  servicesProvided: string[];
}

export const institutionsData: InstitutionItem[] = locations
  .filter((loc) => loc.category === 'Government')
  .map((loc) => ({
    ...loc,
    department: 'Panchayati Raj Department, Government of Rajasthan',
    administrativeUnit: 'Chamu Panchayat Samiti, Jodhpur District',
    lgdCode: '85233',
    servicesProvided: [
      'Village civic administration & local records',
      'Rural infrastructure & community welfare coordination',
      'Gram Sabha meetings & public notices',
    ],
  }));
