import type { Observer } from './observer';

/** Bundled city presets: the offline fallback, and the seed data for the MongoDB `locations` collection. */
export const CITY_PRESETS: (Observer & { slug: string })[] = [
  {
    slug: 'kathmandu',
    name: 'Kathmandu',
    latDeg: 27.7172,
    lonDeg: 85.324,
    elevationM: 1400,
    timeZone: 'Asia/Kathmandu',
  },
  {
    slug: 'london',
    name: 'London',
    latDeg: 51.5074,
    lonDeg: -0.1278,
    elevationM: 11,
    timeZone: 'Europe/London',
  },
  {
    slug: 'new-york',
    name: 'New York',
    latDeg: 40.7128,
    lonDeg: -74.006,
    elevationM: 10,
    timeZone: 'America/New_York',
  },
  {
    slug: 'sydney',
    name: 'Sydney',
    latDeg: -33.8688,
    lonDeg: 151.2093,
    elevationM: 58,
    timeZone: 'Australia/Sydney',
  },
  {
    slug: 'tokyo',
    name: 'Tokyo',
    latDeg: 35.6762,
    lonDeg: 139.6503,
    elevationM: 40,
    timeZone: 'Asia/Tokyo',
  },
  {
    slug: 'reykjavik',
    name: 'Reykjavík',
    latDeg: 64.1466,
    lonDeg: -21.9426,
    elevationM: 15,
    timeZone: 'Atlantic/Reykjavik',
  },
  {
    slug: 'cape-town',
    name: 'Cape Town',
    latDeg: -33.9249,
    lonDeg: 18.4241,
    elevationM: 25,
    timeZone: 'Africa/Johannesburg',
  },
  {
    slug: 'quito',
    name: 'Quito (equator)',
    latDeg: -0.1807,
    lonDeg: -78.4678,
    elevationM: 2850,
    timeZone: 'America/Guayaquil',
  },
];
