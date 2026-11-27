export type FulfillmentMode = 'mobile' | 'dropoff';

export type VehicleClass = 'sedan' | 'mid_suv' | 'large_suv';

export interface VehicleClassInfo {
  id: VehicleClass;
  label: string;
  examples: string;
  priceDelta: number;
  extraMinutes: number;
}

export interface ServicePackage {
  id: string;
  name: string;
  tagline: string;
  basePrice: number;
  durationMinutes: number;
  recommendedMode: 'either' | 'dropoff_preferred';
  exteriorSpec: string[];
  interiorSpec: string[];
  protectionNote: string;
}

export interface AddonItem {
  id: string;
  name: string;
  description: string;
  price: number;
  extraMinutes: number;
}

export interface ShopConfig {
  businessName: string;
  homeBayAddress: string;
  homeBayStreet: string;
  homeBayCityStateZip: string;
  homeBayLat: number;
  homeBayLng: number;
  dispatchHours: string;
  contactPhoneDisplay: string;
  contactSmsHref: string;
  instagramHandle: string;
  freeMobileRadiusMiles: number;
  extendedMobileRadiusMiles: number;
  maxMobileRadiusMiles: number;
  ratesNote: string;
  vehicleClasses: VehicleClassInfo[];
  packages: ServicePackage[];
  addons: AddonItem[];
}

export interface ZoneCheckResult {
  zip: string;
  city: string;
  distanceMiles: number;
  inServiceArea: boolean;
  tier: 'home_zone' | 'extended_zone' | 'outer_zone' | 'out_of_range';
  mobileTravelFee: number;
  estimatedDriveMinutes: number;
  message: string;
}

export interface AvailabilitySlot {
  time: string;
  label: string;
  available: boolean;
  bayNote: string;
}

export interface AvailabilityResponse {
  date: string;
  mode: FulfillmentMode;
  slots: AvailabilitySlot[];
}

export interface CreateBookingPayload {
  mode: FulfillmentMode;
  packageId: string;
  vehicleClass: VehicleClass;
  addonIds: string[];
  vehicleYearMakeModel: string;
  vehicleConditionNote?: string;
  date: string;
  timeSlot: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  serviceStreet?: string;
  serviceCity?: string;
  serviceZip?: string;
  waterPowerAccess?: 'driveway_available' | 'self_contained_needed' | 'apartment_lot';
}

export interface BookingRecord extends CreateBookingPayload {
  id: string;
  confirmationCode: string;
  createdAt: string;
  status: 'confirmed' | 'in_bay' | 'en_route' | 'completed' | 'cancelled';
  resolvedLocation: string;
  distanceMiles: number;
  subtotalPrice: number;
  travelFee: number;
  totalPrice: number;
  estimatedDurationMinutes: number;
  directionsUrl: string;
}
