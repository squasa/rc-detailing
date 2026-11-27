import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { BookingRecord, ShopConfig } from '../src/types/detailing.js';

const MODULE_DIR = path.dirname(fileURLToPath(import.meta.url));
const CWD_DATA_DIR = path.resolve(process.cwd(), 'data');
const DEFAULT_DATA_DIR = fs.existsSync(path.resolve(process.cwd(), 'package.json'))
  ? CWD_DATA_DIR
  : path.resolve(MODULE_DIR, '..', 'data');

export const DEFAULT_SHOP_CONFIG: ShopConfig = {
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
      "id": 'headlight-restore',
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

function getDataDir(): string {
  const override = process.env.RCD_DATA_DIR?.trim();
  return override ? path.resolve(override) : DEFAULT_DATA_DIR;
}

function getConfigPath(): string {
  return path.join(getDataDir(), 'shop-config.json');
}

function getBookingsPath(): string {
  return path.join(getDataDir(), 'bookings.json');
}

function writeJsonAtomic(filePath: string, data: unknown): void {
  const dir = path.dirname(filePath);
  fs.mkdirSync(dir, { recursive: true });
  const tmpPath = `${filePath}.${process.pid}.${Date.now()}.${Math.random().toString(36).slice(2, 8)}.tmp`;
  fs.writeFileSync(tmpPath, `${JSON.stringify(data, null, 2)}\n`, 'utf8');
  fs.renameSync(tmpPath, filePath);
}

function cloneDefaultConfig(): ShopConfig {
  return structuredClone(DEFAULT_SHOP_CONFIG);
}

export function loadShopConfig(): ShopConfig {
  const configPath = getConfigPath();
  if (!fs.existsSync(configPath)) {
    const initial = cloneDefaultConfig();
    writeJsonAtomic(configPath, initial);
    return initial;
  }

  try {
    const raw = fs.readFileSync(configPath, 'utf8');
    const parsed = JSON.parse(raw) as Partial<ShopConfig>;
    return {
      ...cloneDefaultConfig(),
      ...parsed,
      vehicleClasses: Array.isArray(parsed.vehicleClasses)
        ? parsed.vehicleClasses
        : cloneDefaultConfig().vehicleClasses,
      packages: Array.isArray(parsed.packages)
        ? parsed.packages
        : cloneDefaultConfig().packages,
      addons: Array.isArray(parsed.addons)
        ? parsed.addons
        : cloneDefaultConfig().addons,
    };
  } catch {
    const fallback = cloneDefaultConfig();
    writeJsonAtomic(configPath, fallback);
    return fallback;
  }
}

export function saveShopConfig(config: ShopConfig): ShopConfig {
  writeJsonAtomic(getConfigPath(), config);
  return config;
}

export function updateShopConfig(patch: Partial<ShopConfig>): ShopConfig {
  const current = loadShopConfig();
  const next: ShopConfig = {
    ...current,
    ...patch,
    vehicleClasses: Array.isArray(patch.vehicleClasses)
      ? patch.vehicleClasses
      : current.vehicleClasses,
    packages: Array.isArray(patch.packages) ? patch.packages : current.packages,
    addons: Array.isArray(patch.addons) ? patch.addons : current.addons,
  };
  return saveShopConfig(next);
}

export function loadBookings(): BookingRecord[] {
  const bookingsPath = getBookingsPath();
  if (!fs.existsSync(bookingsPath)) {
    return [];
  }

  try {
    const raw = fs.readFileSync(bookingsPath, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as BookingRecord[]) : [];
  } catch {
    return [];
  }
}

export function saveBookings(bookings: BookingRecord[]): void {
  writeJsonAtomic(getBookingsPath(), bookings);
}

export function addBooking(booking: BookingRecord): BookingRecord {
  const bookings = loadBookings();
  bookings.push(booking);
  saveBookings(bookings);
  return booking;
}

export function updateBookingStatus(
  id: string,
  status: BookingRecord['status']
): BookingRecord | null {
  const bookings = loadBookings();
  const index = bookings.findIndex((b) => b.id === id);
  if (index === -1) {
    return null;
  }
  const updated: BookingRecord = {
    ...bookings[index],
    status,
  };
  bookings[index] = updated;
  saveBookings(bookings);
  return updated;
}

export function findBookingByCodeOrId(codeOrId: string): BookingRecord | null {
  const normalized = codeOrId.trim().toUpperCase();
  const bookings = loadBookings();
  return (
    bookings.find(
      (b) =>
        b.confirmationCode.toUpperCase() === normalized || b.id === codeOrId.trim()
    ) ?? null
  );
}
