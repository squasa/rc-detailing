import type { ShopConfig, ZoneCheckResult } from '../src/types/detailing.js';

interface ZipEntry {
  city: string;
  lat: number;
  lng: number;
  roadFactor?: number;
}

/**
 * Real Southern California ZIP code centroids anchored around 403 Willapa Ln, Diamond Bar, CA 91765.
 * Road factors account for canyon / freeway routing differences across SGV, IE, OC, and LA Basin.
 */
const SOCAL_ZIP_DICTIONARY: Record<string, ZipEntry> = {
  // Home Bay & Immediate Neighbors (<= 12 mi)
  '91765': { city: 'Diamond Bar', lat: 33.9922, lng: -117.8245, roadFactor: 1.15 },
  '91789': { city: 'Walnut', lat: 34.0203, lng: -117.8653, roadFactor: 1.1 },
  '91748': { city: 'Rowland Heights', lat: 33.9806, lng: -117.8825, roadFactor: 1.05 },
  '91709': { city: 'Chino Hills', lat: 33.9898, lng: -117.7326, roadFactor: 1.14 },
  '91766': { city: 'Pomona', lat: 34.0411, lng: -117.7523, roadFactor: 1.12 },
  '91767': { city: 'Pomona', lat: 34.0754, lng: -117.7396, roadFactor: 1.12 },
  '91768': { city: 'Pomona', lat: 34.0575, lng: -117.7897, roadFactor: 1.12 },
  '92821': { city: 'Brea', lat: 33.9225, lng: -117.8842, roadFactor: 1.0 },
  '92823': { city: 'Brea', lat: 33.9301, lng: -117.8398, roadFactor: 1.12 },
  '91745': { city: 'Hacienda Heights', lat: 33.9951, lng: -117.9512, roadFactor: 1.04 },
  '91790': { city: 'West Covina', lat: 34.0686, lng: -117.9389, roadFactor: 1.1 },
  '91791': { city: 'West Covina', lat: 34.0581, lng: -117.9165, roadFactor: 1.1 },
  '91792': { city: 'West Covina', lat: 34.0352, lng: -117.8935, roadFactor: 1.1 },
  '91722': { city: 'Covina', lat: 34.0908, lng: -117.9056, roadFactor: 1.1 },
  '91723': { city: 'Covina', lat: 34.0875, lng: -117.8812, roadFactor: 1.1 },
  '91724': { city: 'Covina', lat: 34.0932, lng: -117.8489, roadFactor: 1.1 },
  '91773': { city: 'San Dimas', lat: 34.1067, lng: -117.8067, roadFactor: 1.12 },
  '91750': { city: 'La Verne', lat: 34.1008, lng: -117.7678, roadFactor: 1.12 },
  '91711': { city: 'Claremont', lat: 34.0967, lng: -117.7198, roadFactor: 1.12 },
  '91740': { city: 'Glendora', lat: 34.1361, lng: -117.8653, roadFactor: 1.1 },
  '91741': { city: 'Glendora', lat: 34.1422, lng: -117.8375, roadFactor: 1.1 },
  '91710': { city: 'Chino', lat: 34.0122, lng: -117.6889, roadFactor: 1.14 },
  '91761': { city: 'Ontario', lat: 34.0419, lng: -117.6195, roadFactor: 1.05 },
  '91762': { city: 'Ontario', lat: 34.0581, lng: -117.6691, roadFactor: 1.12 },
  '91764': { city: 'Ontario', lat: 34.0725, lng: -117.6122, roadFactor: 1.08 },
  '91786': { city: 'Upland', lat: 34.0975, lng: -117.6484, roadFactor: 1.05 },
  '91784': { city: 'Upland', lat: 34.1242, lng: -117.6512, roadFactor: 1.04 },
  '90631': { city: 'La Habra', lat: 33.9319, lng: -117.9462, roadFactor: 1.06 },
  '92886': { city: 'Yorba Linda', lat: 33.8886, lng: -117.8131, roadFactor: 1.15 },
  '92887': { city: 'Yorba Linda', lat: 33.8768, lng: -117.7521, roadFactor: 1.18 },
  '92831': { city: 'Fullerton', lat: 33.8704, lng: -117.9122, roadFactor: 1.02 },
  '92832': { city: 'Fullerton', lat: 33.8685, lng: -117.9295, roadFactor: 1.02 },
  '92833': { city: 'Fullerton', lat: 33.8712, lng: -117.9585, roadFactor: 1.0 },
  '92835': { city: 'Fullerton', lat: 33.8925, lng: -117.9325, roadFactor: 1.08 },
  '91744': { city: 'La Puente', lat: 34.0203, lng: -117.9495, roadFactor: 1.1 },
  '91746': { city: 'La Puente', lat: 34.0355, lng: -117.9812, roadFactor: 1.1 },
  '91706': { city: 'Baldwin Park', lat: 34.0853, lng: -117.9609, roadFactor: 1.1 },
  '90601': { city: 'Whittier', lat: 34.0005, lng: -118.0198, roadFactor: 1.02 },
  '90602': { city: 'Whittier', lat: 33.9722, lng: -118.0325, roadFactor: 1.05 },
  '90603': { city: 'Whittier', lat: 33.9435, lng: -117.9895, roadFactor: 1.08 },
  '90604': { city: 'Whittier', lat: 33.9385, lng: -118.0165, roadFactor: 1.08 },
  '90605': { city: 'Whittier', lat: 33.9512, lng: -118.0412, roadFactor: 1.08 },

  // Extended Zone (12–22 mi)
  '92807': { city: 'Anaheim Hills', lat: 33.8542, lng: -117.7852, roadFactor: 1.24 },
  '92808': { city: 'Anaheim Hills', lat: 33.8225, lng: -117.7342, roadFactor: 1.08 },
  '91754': { city: 'Monterey Park', lat: 34.0625, lng: -118.1228, roadFactor: 1.05 },
  '91776': { city: 'San Gabriel', lat: 34.0961, lng: -118.1058, roadFactor: 1.05 },
  '91801': { city: 'Alhambra', lat: 34.0953, lng: -118.127, roadFactor: 1.05 },
  '91006': { city: 'Arcadia', lat: 34.1397, lng: -118.0353, roadFactor: 1.08 },
  '91016': { city: 'Monrovia', lat: 34.1442, lng: -118.0019, roadFactor: 1.08 },
  '91101': { city: 'Pasadena', lat: 34.1458, lng: -118.1385, roadFactor: 1.01 },
  '91106': { city: 'Pasadena', lat: 34.1415, lng: -118.1185, roadFactor: 1.02 },
  '91730': { city: 'Rancho Cucamonga', lat: 34.1064, lng: -117.5931, roadFactor: 1.08 },
  '92880': { city: 'Eastvale', lat: 33.9565, lng: -117.5625, roadFactor: 1.12 },
  '92860': { city: 'Norco', lat: 33.9311, lng: -117.5486, roadFactor: 1.12 },
  '92879': { city: 'Corona', lat: 33.8753, lng: -117.5664, roadFactor: 1.12 },
  '92867': { city: 'Orange', lat: 33.8165, lng: -117.8355, roadFactor: 1.15 },
  '92705': { city: 'Santa Ana / Tustin', lat: 33.7605, lng: -117.8195, roadFactor: 1.12 },

  // Outer Zone (22–35 mi)
  '92602': { city: 'Irvine', lat: 33.7265, lng: -117.7685, roadFactor: 1.24 },
  '92618': { city: 'Irvine', lat: 33.668, lng: -117.742, roadFactor: 1.07 },
  '92612': { city: 'Irvine', lat: 33.6602, lng: -117.8265, roadFactor: 1.12 },
  '92660': { city: 'Newport Beach', lat: 33.6285, lng: -117.8785, roadFactor: 1.12 },
  '90012': { city: 'Downtown LA', lat: 34.0615, lng: -118.2385, roadFactor: 1.12 },
  '90015': { city: 'Downtown LA', lat: 34.0405, lng: -118.2635, roadFactor: 1.12 },
  '90027': { city: 'Los Feliz / Hollywood', lat: 34.1065, lng: -118.2915, roadFactor: 1.14 },
  '91201': { city: 'Glendale', lat: 34.1585, lng: -118.2855, roadFactor: 1.1 },
  '91502': { city: 'Burbank', lat: 34.1808, lng: -118.309, roadFactor: 1.12 },
  '90802': { city: 'Long Beach', lat: 33.7701, lng: -118.1937, roadFactor: 1.14 },
  '92501': { city: 'Riverside', lat: 33.9806, lng: -117.3755, roadFactor: 1.1 },
  '92335': { city: 'Fontana', lat: 34.0922, lng: -117.435, roadFactor: 1.1 },

  // Out of Range (> 35 mi)
  '90210': { city: 'Beverly Hills', lat: 34.0901, lng: -118.4065, roadFactor: 1.07 },
  '90401': { city: 'Santa Monica', lat: 34.0155, lng: -118.4955, roadFactor: 1.12 },
  '90266': { city: 'Manhattan Beach', lat: 33.8847, lng: -118.4109, roadFactor: 1.12 },
  '91367': { city: 'Woodland Hills', lat: 34.1683, lng: -118.6059, roadFactor: 1.12 },
  '92651': { city: 'Laguna Beach', lat: 33.5427, lng: -117.7854, roadFactor: 1.18 },
};

/**
 * 3-digit Sectional Center Facility (SCF) fallback centroids for unlisted California ZIPs.
 */
const SCF_PREFIX_FALLBACK: Record<string, ZipEntry> = {
  '900': { city: 'Los Angeles Metro', lat: 34.0522, lng: -118.2437, roadFactor: 1.12 },
  '902': { city: 'Westside / South Bay', lat: 33.9925, lng: -118.4025, roadFactor: 1.12 },
  '903': { city: 'Inglewood Area', lat: 33.9617, lng: -118.3531, roadFactor: 1.12 },
  '904': { city: 'Santa Monica Area', lat: 34.0195, lng: -118.4912, roadFactor: 1.12 },
  '905': { city: 'Torrance / South Bay', lat: 33.8358, lng: -118.3406, roadFactor: 1.12 },
  '906': { city: 'Whittier / Gateway Cities', lat: 33.9525, lng: -118.0265, roadFactor: 1.1 },
  '907': { city: 'Cerritos / Lakewood', lat: 33.8583, lng: -118.0648, roadFactor: 1.12 },
  '908': { city: 'Long Beach Area', lat: 33.7701, lng: -118.1937, roadFactor: 1.12 },
  '910': { city: 'Foothill Cities', lat: 34.1478, lng: -118.0353, roadFactor: 1.08 },
  '911': { city: 'Pasadena Area', lat: 34.1478, lng: -118.1445, roadFactor: 1.05 },
  '912': { city: 'Glendale Area', lat: 34.1425, lng: -118.2551, roadFactor: 1.1 },
  '913': { city: 'San Fernando Valley', lat: 34.1867, lng: -118.5365, roadFactor: 1.12 },
  '914': { city: 'Van Nuys / Sherman Oaks', lat: 34.1867, lng: -118.4489, roadFactor: 1.12 },
  '915': { city: 'Burbank Area', lat: 34.1808, lng: -118.309, roadFactor: 1.12 },
  '916': { city: 'North Hollywood Area', lat: 34.1722, lng: -118.3789, roadFactor: 1.12 },
  '917': { city: 'San Gabriel Valley', lat: 34.0412, lng: -117.855, roadFactor: 1.1 },
  '918': { city: 'Alhambra Area', lat: 34.0953, lng: -118.127, roadFactor: 1.08 },
  '920': { city: 'North San Diego County', lat: 33.1581, lng: -117.3506, roadFactor: 1.12 },
  '921': { city: 'San Diego Metro', lat: 32.7157, lng: -117.1611, roadFactor: 1.12 },
  '922': { city: 'Coachella Valley', lat: 33.8303, lng: -116.5453, roadFactor: 1.12 },
  '923': { city: 'San Bernardino Area', lat: 34.1083, lng: -117.2898, roadFactor: 1.1 },
  '924': { city: 'San Bernardino Metro', lat: 34.1083, lng: -117.2898, roadFactor: 1.1 },
  '925': { city: 'Riverside / Corona Area', lat: 33.9533, lng: -117.3962, roadFactor: 1.1 },
  '926': { city: 'South Orange County', lat: 33.6846, lng: -117.8265, roadFactor: 1.12 },
  '927': { city: 'Central Orange County', lat: 33.7455, lng: -117.8677, roadFactor: 1.12 },
  '928': { city: 'North Orange County', lat: 33.865, lng: -117.865, roadFactor: 1.1 },
};

const EARTH_RADIUS_MILES = 3958.8;

export function haversineMiles(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return EARTH_RADIUS_MILES * c;
}

export function isValidZip(zip: string): boolean {
  return /^\d{5}$/.test(zip.trim());
}

function resolveZipLocation(zip: string): {
  city: string;
  lat: number;
  lng: number;
  roadFactor: number;
  outsideSoCal?: boolean;
} {
  const exact = SOCAL_ZIP_DICTIONARY[zip];
  if (exact) {
    return {
      city: exact.city,
      lat: exact.lat,
      lng: exact.lng,
      roadFactor: exact.roadFactor ?? 1.1,
    };
  }

  const prefix = zip.slice(0, 3);
  const scf = SCF_PREFIX_FALLBACK[prefix];
  if (scf) {
    // Deterministic slight offset based on last 2 digits so sibling ZIPs differ predictably
    const suffixNum = Number.parseInt(zip.slice(3), 10);
    const latOffset = ((suffixNum % 11) - 5) * 0.004;
    const lngOffset = ((Math.floor(suffixNum / 10) % 11) - 5) * 0.004;
    return {
      city: scf.city,
      lat: scf.lat + latOffset,
      lng: scf.lng + lngOffset,
      roadFactor: scf.roadFactor ?? 1.1,
    };
  }

  // Deterministic out-of-area fallback for non-SoCal US ZIP codes
  const numericZip = Number.parseInt(zip, 10);
  const pseudoDistanceOffset = 0.6 + (numericZip % 20) * 0.05;
  return {
    city: `Outside Southern California (${zip})`,
    lat: 34.05 + pseudoDistanceOffset,
    lng: -118.45 - pseudoDistanceOffset,
    roadFactor: 1.15,
    outsideSoCal: true,
  };
}

export function checkServiceZone(rawZip: string, config: ShopConfig): ZoneCheckResult {
  const zip = rawZip.trim();
  const loc = resolveZipLocation(zip);

  const rawMiles = haversineMiles(
    config.homeBayLat,
    config.homeBayLng,
    loc.lat,
    loc.lng
  );
  const distanceMiles = Math.round(rawMiles * loc.roadFactor * 10) / 10;
  const estimatedDriveMinutes = Math.max(5, Math.round(distanceMiles * 1.8 + 4));

  if (loc.outsideSoCal || distanceMiles > config.maxMobileRadiusMiles) {
    return {
      zip,
      city: loc.city,
      distanceMiles,
      inServiceArea: false,
      tier: 'out_of_range',
      mobileTravelFee: 0,
      estimatedDriveMinutes,
      message: `${loc.city} (${distanceMiles} mi from Diamond Bar) is outside our ${config.maxMobileRadiusMiles}-mile mobile rig radius. Drop-Off service is always open at our shaded home bay: ${config.homeBayAddress}.`,
    };
  }

  if (distanceMiles <= config.freeMobileRadiusMiles) {
    return {
      zip,
      city: loc.city,
      distanceMiles,
      inServiceArea: true,
      tier: 'home_zone',
      mobileTravelFee: 0,
      estimatedDriveMinutes,
      message: `${loc.city} (${distanceMiles} mi) is inside our Home Zone — $0 mobile dispatch fee, or drop off at ${config.homeBayStreet}.`,
    };
  }

  if (distanceMiles <= config.extendedMobileRadiusMiles) {
    return {
      zip,
      city: loc.city,
      distanceMiles,
      inServiceArea: true,
      tier: 'extended_zone',
      mobileTravelFee: 15,
      estimatedDriveMinutes,
      message: `${loc.city} (${distanceMiles} mi) is in our Extended Zone — $15 mobile travel fee applies (or $0 fee if you Drop-Off at ${config.homeBayStreet}).`,
    };
  }

  return {
    zip,
    city: loc.city,
    distanceMiles,
    inServiceArea: true,
    tier: 'outer_zone',
    mobileTravelFee: 30,
    estimatedDriveMinutes,
    message: `${loc.city} (${distanceMiles} mi) is in our Outer Zone — $30 mobile travel fee applies (or $0 fee if you Drop-Off at ${config.homeBayStreet}).`,
  };
}
