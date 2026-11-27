import type {
  AvailabilityResponse,
  AvailabilitySlot,
  BookingRecord,
  CreateBookingPayload,
  FulfillmentMode,
  ShopConfig,
  ZoneCheckResult,
} from '../types/detailing';

const STORAGE_CONFIG_KEY = 'rcd_shop_config_v1';
const STORAGE_BOOKINGS_KEY = 'rcd_bookings_v1';

const DAILY_TIME_SLOTS: ReadonlyArray<{ time: string; label: string }> = [
  { time: '08:00', label: '8:00 AM' },
  { time: '10:30', label: '10:30 AM' },
  { time: '13:30', label: '1:30 PM' },
  { time: '16:00', label: '4:00 PM' },
];

export const STATIC_DEFAULT_CONFIG: ShopConfig = {
  businessName: 'RC Detailing',
  homeBayAddress: '403 Willapa Ln, Diamond Bar, CA 91765',
  homeBayStreet: '403 Willapa Ln',
  homeBayCityStateZip: 'Diamond Bar, CA 91765',
  homeBayLat: 33.9972,
  homeBayLng: -117.8153,
  dispatchHours: 'Daily · 7:30 AM – 6:30 PM',
  contactPhoneDisplay: 'Text / Dispatch Desk · Diamond Bar, CA',
  contactSmsHref: '#booking',
  instagramHandle: '@rcdetailing.db',
  freeMobileRadiusMiles: 12,
  extendedMobileRadiusMiles: 22,
  maxMobileRadiusMiles: 35,
  ratesNote: 'Sample shop rates — customizable anytime in Dispatch Desk',
  vehicleClasses: [
    {
      id: 'sedan',
      label: 'Coupe / Sedan',
      examples: 'Civic, Model 3, BMW M3, Porsche 911',
      priceDelta: 0,
      extraMinutes: 0,
    },
    {
      id: 'mid_suv',
      label: 'Mid-Size SUV / Pickup',
      examples: 'Model Y, RAV4, Macan, Tacoma',
      priceDelta: 35,
      extraMinutes: 30,
    },
    {
      id: 'large_suv',
      label: '3-Row SUV / Full-Size Truck',
      examples: 'Tahoe, Escalade, F-150, Rivian R1S',
      priceDelta: 70,
      extraMinutes: 50,
    },
  ],
  packages: [
    {
      id: 'maintenance-wash',
      name: 'Deionized Wash & Seal',
      tagline:
        'Spot-free foam bath, barrel decon, matte cockpit reset, and 90-day SiO2 spray sealant.',
      basePrice: 125,
      durationMinutes: 105,
      recommendedMode: 'either',
      exteriorSpec: [
        'pH-neutral snow foam pre-soak & two-bucket contact wash',
        'Wheel barrels, brake calipers, and fender liners agitated',
        'Zero-TDS deionized water rinse & warm filtered air dry',
        '90-day hydrophobic SiO2 spray sealant & satin tire dressing',
      ],
      interiorSpec: [
        'Compressed air purge & deep crevice vacuuming',
        'Matte UV-safe wipe-down of dash, console, and door cards',
        'Streak-free interior glass & mirror polish',
        'Door jamb degrease and dry',
      ],
      protectionNote: 'Zero-TDS deionized rinse + hydrophobic SiO2 topcoat',
    },
    {
      id: 'full-reset',
      name: 'Full Interior & Exterior Reset',
      tagline:
        'Iron fallout removal, clay bar decon, heated fabric/carpet extraction, matte leather conditioning, and polymer paint sealant.',
      basePrice: 245,
      durationMinutes: 195,
      recommendedMode: 'either',
      exteriorSpec: [
        'Chemical iron fallout & tar decontamination bath',
        'Fine-grade clay bar treatment for glass-smooth clearcoat',
        'Deionized foam wash, wheel & exhaust tip brightwork',
        '6-month cross-linked polymer paint & glass sealant',
      ],
      interiorSpec: [
        '212°F dry vapor steam sanitizing of vents, switches, and cupholders',
        'Heated carpet & upholstery hot-water extraction',
        'pH-balanced leather cleanse & OEM-matte hide conditioning',
        'Headliner spot treatment & anti-static cabin reset',
      ],
      protectionNote: '6-month polymer paint sealant + OEM-matte interior barrier',
    },
    {
      id: 'paint-enhancement',
      name: 'Single-Stage Polish & Ceramic',
      tagline:
        'Machine gloss enhancement removing 65–75% of wash swirls, panel wipe, and 2-year slick ceramic coating.',
      basePrice: 460,
      durationMinutes: 300,
      recommendedMode: 'dropoff_preferred',
      exteriorSpec: [
        'Full iron, tar, and clay decontamination prep',
        'One-step dual-action machine polish (65–75% swirl removal)',
        'IPA panel wipe & trim masking for crisp edges',
        '2-year true SiO2 ceramic coating on painted surfaces',
      ],
      interiorSpec: [
        'Full cabin vacuum & compressed air track blow-out',
        'Matte cockpit & screen safe detailing',
        'Leather & bolster wipe-down and conditioning',
        'Optical-clarity interior glass & jamb detailing',
      ],
      protectionNote: '2-year true SiO2 ceramic coating (cured under IR/shade)',
    },
    {
      id: 'concours-bay',
      name: 'Two-Stage Correction + 5-Year Ceramic',
      tagline:
        'Multi-stage compound and jeweling polish under Scangrip inspection lamps inside our shaded 403 Willapa Ln bay.',
      basePrice: 790,
      durationMinutes: 420,
      recommendedMode: 'dropoff_preferred',
      exteriorSpec: [
        'Ultrasonic paint depth mapping & heavy decon wash',
        'Stage 1 defect cut + Stage 2 rotary/DA jeweling polish (85–95% correction)',
        'Scangrip color-match inspection & dual IPA surface prep',
        '5-year pro-grade ceramic coating on paint, trim, and glass',
      ],
      interiorSpec: [
        'Full interior steam & extraction reset',
        'Matte hide nourishment & fabric hydrophobic guard',
        'Pedal, sill plate, and seat rail precision detailing',
        '24-hour shaded bay cure check before customer handoff',
      ],
      protectionNote: '5-year multi-layer ceramic shield + shaded bay cure protocol',
    },
  ],
  addons: [
    {
      id: 'engine-bay',
      name: 'Engine Bay Steam & Satin Dress',
      description:
        'Low-pressure steam degrease of plastics, hoses, and hood liner with dry OEM satin finish.',
      price: 45,
      extraMinutes: 25,
    },
    {
      id: 'pet-hair',
      name: 'Heavy Pet Hair & Ozone Cabin Purge',
      description:
        'Rubber-blade weave extraction across carpets/seats plus 20-minute ozone odor neutralization.',
      price: 55,
      extraMinutes: 35,
    },
    {
      id: 'headlight-restore',
      name: 'Wet-Sand & UV Clearcoat Headlight Restoration',
      description:
        'Multi-grit wet sanding, rotary compounding, and UV-resistant ceramic lens sealing for oxidized lenses.',
      price: 65,
      extraMinutes: 35,
    },
    {
      id: 'wheel-faces-ceramic',
      name: 'Wheel Faces & Caliper Ceramic Coat',
      description:
        'High-temp SiO2 wheel & caliper coating to repel brake dust and simplify future washes.',
      price: 95,
      extraMinutes: 45,
    },
  ],
};

interface ZipEntry {
  city: string;
  lat: number;
  lng: number;
  roadFactor?: number;
}

const SOCAL_ZIP_DICTIONARY: Record<string, ZipEntry> = {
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
  '90210': { city: 'Beverly Hills', lat: 34.0901, lng: -118.4065, roadFactor: 1.07 },
  '90401': { city: 'Santa Monica', lat: 34.0155, lng: -118.4955, roadFactor: 1.12 },
  '90266': { city: 'Manhattan Beach', lat: 33.8847, lng: -118.4109, roadFactor: 1.12 },
  '91367': { city: 'Woodland Hills', lat: 34.1683, lng: -118.6059, roadFactor: 1.12 },
  '92651': { city: 'Laguna Beach', lat: 33.5427, lng: -117.7854, roadFactor: 1.18 },
};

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

function haversineMiles(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 3958.8 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function localLoadConfig(): ShopConfig {
  try {
    const raw = localStorage.getItem(STORAGE_CONFIG_KEY);
    if (!raw) return structuredClone(STATIC_DEFAULT_CONFIG);
    const parsed = JSON.parse(raw) as Partial<ShopConfig>;
    return { ...structuredClone(STATIC_DEFAULT_CONFIG), ...parsed };
  } catch {
    return structuredClone(STATIC_DEFAULT_CONFIG);
  }
}

export function localUpdateConfig(patch: Partial<ShopConfig>): ShopConfig {
  const current = localLoadConfig();
  const next: ShopConfig = {
    ...current,
    ...patch,
    vehicleClasses: Array.isArray(patch.vehicleClasses)
      ? patch.vehicleClasses
      : current.vehicleClasses,
    packages: Array.isArray(patch.packages) ? patch.packages : current.packages,
    addons: Array.isArray(patch.addons) ? patch.addons : current.addons,
  };
  try {
    localStorage.setItem(STORAGE_CONFIG_KEY, JSON.stringify(next));
  } catch {
    // ignore storage quota errors
  }
  return next;
}

export function localLoadBookings(): BookingRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_BOOKINGS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? (parsed as BookingRecord[]).sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      : [];
  } catch {
    return [];
  }
}

function saveLocalBookings(bookings: BookingRecord[]): void {
  try {
    localStorage.setItem(STORAGE_BOOKINGS_KEY, JSON.stringify(bookings));
  } catch {
    // ignore storage quota errors
  }
}

export function localCheckZone(rawZip: string): ZoneCheckResult {
  const zip = rawZip.trim();
  if (!/^\d{5}$/.test(zip)) {
    throw new Error('Please provide a valid 5-digit ZIP code.');
  }
  const config = localLoadConfig();
  const exact = SOCAL_ZIP_DICTIONARY[zip];
  const scf = SCF_PREFIX_FALLBACK[zip.slice(0, 3)];

  let city = `Outside Southern California (${zip})`;
  let lat = 34.75;
  let lng = -119.15;
  let roadFactor = 1.15;
  let outsideSoCal = false;

  if (exact) {
    city = exact.city;
    lat = exact.lat;
    lng = exact.lng;
    roadFactor = exact.roadFactor ?? 1.1;
  } else if (scf) {
    const suffixNum = Number.parseInt(zip.slice(3), 10);
    city = scf.city;
    lat = scf.lat + ((suffixNum % 11) - 5) * 0.004;
    lng = scf.lng + ((Math.floor(suffixNum / 10) % 11) - 5) * 0.004;
    roadFactor = scf.roadFactor ?? 1.1;
  } else {
    outsideSoCal = true;
  }

  const rawMiles = haversineMiles(config.homeBayLat, config.homeBayLng, lat, lng);
  const distanceMiles = Math.round(rawMiles * roadFactor * 10) / 10;
  const estimatedDriveMinutes = Math.max(5, Math.round(distanceMiles * 1.8 + 4));

  if (outsideSoCal || distanceMiles > config.maxMobileRadiusMiles) {
    return {
      zip,
      city,
      distanceMiles,
      inServiceArea: false,
      tier: 'out_of_range',
      mobileTravelFee: 0,
      estimatedDriveMinutes,
      message: `${city} (${distanceMiles} mi from Diamond Bar) is outside our ${config.maxMobileRadiusMiles}-mile mobile rig radius. Drop-Off service is always open at our shaded home bay: ${config.homeBayAddress}.`,
    };
  }

  if (distanceMiles <= config.freeMobileRadiusMiles) {
    return {
      zip,
      city,
      distanceMiles,
      inServiceArea: true,
      tier: 'home_zone',
      mobileTravelFee: 0,
      estimatedDriveMinutes,
      message: `${city} (${distanceMiles} mi) is inside our Home Zone — $0 mobile dispatch fee, or drop off at ${config.homeBayStreet}.`,
    };
  }

  if (distanceMiles <= config.extendedMobileRadiusMiles) {
    return {
      zip,
      city,
      distanceMiles,
      inServiceArea: true,
      tier: 'extended_zone',
      mobileTravelFee: 15,
      estimatedDriveMinutes,
      message: `${city} (${distanceMiles} mi) is in our Extended Zone — $15 mobile travel fee applies (or $0 fee if you Drop-Off at ${config.homeBayStreet}).`,
    };
  }

  return {
    zip,
    city,
    distanceMiles,
    inServiceArea: true,
    tier: 'outer_zone',
    mobileTravelFee: 30,
    estimatedDriveMinutes,
    message: `${city} (${distanceMiles} mi) is in our Outer Zone — $30 mobile travel fee applies (or $0 fee if you Drop-Off at ${config.homeBayStreet}).`,
  };
}

export function localFetchAvailability(
  date: string,
  mode: FulfillmentMode
): AvailabilityResponse {
  const config = localLoadConfig();
  const bookings = localLoadBookings();
  const booked = new Set(
    bookings
      .filter((b) => b.date === date && b.status !== 'cancelled')
      .map((b) => b.timeSlot)
  );
  const bayNote =
    mode === 'dropoff'
      ? `Shaded Home Bay · ${config.homeBayStreet}`
      : 'Mobile Rig · Deionized Water Onboard';
  const slots: AvailabilitySlot[] = DAILY_TIME_SLOTS.map((s) => ({
    time: s.time,
    label: s.label,
    available: !booked.has(s.time),
    bayNote,
  }));
  return { date, mode, slots };
}

export function localCreateBooking(payload: CreateBookingPayload): BookingRecord {
  const config = localLoadConfig();
  const pkg = config.packages.find((p) => p.id === payload.packageId);
  if (!pkg) throw new Error('Selected service package was not found.');

  const vc = config.vehicleClasses.find((v) => v.id === payload.vehicleClass);
  if (!vc) throw new Error('Selected vehicle class is invalid.');

  if (!payload.vehicleYearMakeModel?.trim()) {
    throw new Error('Vehicle year, make, and model is required.');
  }
  if (!payload.customerName?.trim()) {
    throw new Error('Customer name is required.');
  }
  if (!payload.customerPhone?.trim()) {
    throw new Error('Customer phone number is required.');
  }

  let resolvedLocation = config.homeBayAddress;
  let distanceMiles = 0;
  let travelFee = 0;
  let directionsUrl =
    'https://www.google.com/maps/dir/?api=1&destination=403+Willapa+Ln,+Diamond+Bar,+CA+91765';

  if (payload.mode === 'mobile') {
    const street = payload.serviceStreet?.trim() ?? '';
    const zip = payload.serviceZip?.trim() ?? '';
    if (!street) throw new Error('Service street address is required for Mobile Dispatch.');
    const zone = localCheckZone(zip);
    if (!zone.inServiceArea) {
      throw new Error(
        `${zone.city} (${zip}, ${zone.distanceMiles} mi) is outside our ${config.maxMobileRadiusMiles}-mile mobile dispatch zone. Switch to Home Bay Drop-Off at ${config.homeBayAddress} to reserve this appointment.`
      );
    }
    const cityLabel = payload.serviceCity?.trim() || zone.city;
    resolvedLocation = `${street}, ${cityLabel}, CA ${zip}`;
    distanceMiles = zone.distanceMiles;
    travelFee = zone.mobileTravelFee;
    directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
      resolvedLocation
    )}`;
  }

  const existing = localLoadBookings();
  if (
    existing.some(
      (b) =>
        b.date === payload.date &&
        b.timeSlot === payload.timeSlot &&
        b.status !== 'cancelled'
    )
  ) {
    throw new Error(
      `The ${payload.timeSlot} slot on ${payload.date} is already reserved. Please select another time.`
    );
  }

  const selectedAddons = config.addons.filter((a) => payload.addonIds.includes(a.id));
  const addonsPrice = selectedAddons.reduce((sum, a) => sum + a.price, 0);
  const addonsMins = selectedAddons.reduce((sum, a) => sum + a.extraMinutes, 0);
  const subtotalPrice = pkg.basePrice + vc.priceDelta + addonsPrice;
  const totalPrice = subtotalPrice + travelFee;
  const estimatedDurationMinutes = pkg.durationMinutes + vc.extraMinutes + addonsMins;

  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 4; i++) {
    suffix += alphabet[Math.floor(Math.random() * alphabet.length)];
  }

  const record: BookingRecord = {
    ...payload,
    id:
      typeof crypto !== 'undefined' && 'randomUUID' in crypto
        ? crypto.randomUUID()
        : `rcd-${Date.now()}`,
    confirmationCode: `RCD-403-${suffix}`,
    createdAt: new Date().toISOString(),
    status: 'confirmed',
    resolvedLocation,
    distanceMiles,
    subtotalPrice,
    travelFee,
    totalPrice,
    estimatedDurationMinutes,
    directionsUrl,
  };

  saveLocalBookings([record, ...existing]);
  return record;
}

export function localUpdateBookingStatus(
  id: string,
  status: BookingRecord['status']
): BookingRecord {
  const existing = localLoadBookings();
  const idx = existing.findIndex((b) => b.id === id);
  if (idx === -1) throw new Error('Booking not found.');
  const updated: BookingRecord = { ...existing[idx], status };
  existing[idx] = updated;
  saveLocalBookings(existing);
  return updated;
}

export function buildLocalIcsDataUrl(confirmationCode: string): string | null {
  const booking = localLoadBookings().find(
    (b) => b.confirmationCode.toUpperCase() === confirmationCode.toUpperCase()
  );
  if (!booking) return null;
  const config = localLoadConfig();
  const pkg = config.packages.find((p) => p.id === booking.packageId);
  const pkgName = pkg?.name ?? booking.packageId;

  const [y, m, d] = booking.date.split('-').map(Number);
  const [hh, mm] = booking.timeSlot.split(':').map(Number);
  const startUtc = new Date(Date.UTC(y, m - 1, d, hh + 8, mm, 0));
  const endUtc = new Date(startUtc.getTime() + booking.estimatedDurationMinutes * 60_000);
  const fmt = (dt: Date) =>
    dt
      .toISOString()
      .replace(/[-:]/g, '')
      .replace(/\.\d{3}Z$/, 'Z');
  const esc = (s: string) =>
    s.replace(/\\/g, '\\\\').replace(/\r?\n/g, '\\n').replace(/,/g, '\\,').replace(/;/g, '\\;');

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//RC Detailing//Dispatch Desk//EN',
    'BEGIN:VEVENT',
    `UID:${booking.confirmationCode}@rcdetailing.local`,
    `DTSTAMP:${fmt(new Date())}`,
    `DTSTART:${fmt(startUtc)}`,
    `DTEND:${fmt(endUtc)}`,
    `SUMMARY:${esc(`${config.businessName} — ${pkgName} (${booking.vehicleYearMakeModel})`)}`,
    `LOCATION:${esc(booking.resolvedLocation)}`,
    `DESCRIPTION:${esc(`Confirmation: ${booking.confirmationCode}\\nTotal: $${booking.totalPrice}`)}`,
    'STATUS:CONFIRMED',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

  return `data:text/calendar;charset=utf-8,${encodeURIComponent(lines)}`;
}
