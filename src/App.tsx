import { useCallback, useEffect, useState } from 'react';
import {
  checkServiceZone,
  fetchBookings,
  fetchShopConfig,
} from './api/client';
import { Navbar } from './components/Navbar';
import { HeroStage } from './components/HeroStage';
import { InspectionStage } from './components/InspectionStage';
import { ServiceLedger } from './components/ServiceLedger';
import { DualModeSection } from './components/DualModeSection';
import { ServiceAreaCorridor } from './components/ServiceAreaCorridor';
import { BookingSheet } from './components/BookingSheet';
import { DispatchDrawer } from './components/DispatchDrawer';
import { Footer } from './components/Footer';
import type {
  BookingRecord,
  FulfillmentMode,
  ShopConfig,
  VehicleClass,
  ZoneCheckResult,
} from './types/detailing';

const FALLBACK_CONFIG: ShopConfig = {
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
      tagline: 'Spot-free foam bath, barrel decon, matte cockpit reset, and 90-day SiO2 spray sealant.',
      basePrice: 125,
      durationMinutes: 105,
      recommendedMode: 'either',
      exteriorSpec: [
        '0 PPM deionized spot-free pre-rinse and final rinse',
        'pH-neutral snow foam dwell + two-bucket microfiber wash',
        'Deep alloy barrel & brake caliper brush decontamination',
        '90-day hydrophobic SiO2 spray sealant + satin tire dress',
      ],
      interiorSpec: [
        'Compressed-air crevice blowout & thorough cabin vacuum',
        'Matte UV-safe wipe-down across dash, console, and door cards',
        'Streak-free interior & exterior hydrophobic glass polish',
        'Rubber/carpet floor mat scrub and dry reset',
      ],
      protectionNote: 'Zero-TDS deionized rinse + hydrophobic SiO2 topcoat',
    },
    {
      id: 'full-reset',
      name: 'Full Interior & Exterior Reset',
      tagline: 'Iron fallout removal, clay bar decon, heated fabric extraction, matte leather conditioning, and polymer sealant.',
      basePrice: 245,
      durationMinutes: 195,
      recommendedMode: 'either',
      exteriorSpec: [
        'Chemical iron fallout dissolve + fine-grade clay bar decontamination',
        'Door jambs, fuel door, and emblem brush detailing',
        '6-month synthetic polymer paint & wheel face sealant',
        'Satin OEM-look exterior trim and tire conditioning',
      ],
      interiorSpec: [
        'Dry vapor steam sanitization of vents, switchgear, and cupholders',
        'Heated carpet & seat upholstery extraction for stains and spills',
        'pH-balanced leather deep clean + non-greasy matte hide conditioner',
        'Headliner spot treatment and cabin air refresh',
      ],
      protectionNote: 'Full chemical + mechanical decon with 6-month polymer shield',
    },
    {
      id: 'paint-enhancement',
      name: 'Single-Stage Polish & Ceramic',
      tagline: 'Machine gloss enhancement removing 65–75% of wash swirls, panel wipe, and 2-year slick ceramic coating.',
      basePrice: 460,
      durationMinutes: 300,
      recommendedMode: 'dropoff_preferred',
      exteriorSpec: [
        'Full strip wash, iron decon, clay bar, and 3M cobalt trim masking',
        'Single-stage dual-action machine polish under Scangrip swirl lamps',
        'IPA panel prep wipe + 2-year SiO2 ceramic coating on paint & trim',
        'Windshield hydrophobic glass coating + wheel barrel decon',
      ],
      interiorSpec: [
        'Complete cabin air purge, deep vacuum, and steam touchpoint reset',
        'Matte leather nourishment and UV dash protection',
        'Door sill polish and interior glass clarity pass',
        'Shaded cure verification inside 403 Willapa Ln bay',
      ],
      protectionNote: '2-year SiO2 ceramic bond — shaded 403 Willapa Ln bay recommended',
    },
    {
      id: 'concours-bay',
      name: 'Two-Stage Correction + 5-Year Ceramic',
      tagline: 'Multi-stage compound and jeweling polish under Scangrip inspection lamps inside our shaded 403 Willapa Ln bay.',
      basePrice: 790,
      durationMinutes: 420,
      recommendedMode: 'dropoff_preferred',
      exteriorSpec: [
        'Ultrasonic paint thickness gauge mapping across every panel',
        'Heavy cutting pass for deep RIDS, water etching, and oxidation',
        'Refining jeweling polish for maximum metallic pop and clarity',
        '5-year high-solids ceramic coating cured dust-free at 403 Willapa Ln',
      ],
      interiorSpec: [
        'Full cabin steam extraction, leather restoration, and fabric guard',
        'Door jamb & trunk channel ceramic mist protection',
        'Optical-clarity interior/exterior glass coating',
        '24-hour post-cure water-contact guidance card',
      ],
      protectionNote: '85–95% defect removal + 5-year ceramic cured in our Diamond Bar bay',
    },
  ],
  addons: [
    {
      id: 'engine-bay',
      name: 'Engine Bay Steam & Satin Dress',
      description: 'Safe low-moisture degrease, agitation, and non-greasy OEM satin plastics finish.',
      price: 45,
      extraMinutes: 25,
    },
    {
      id: 'pet-hair',
      name: 'Heavy Pet Hair & Ozone Cabin Purge',
      description: 'Pumice/rubber static extraction across cargo & bench plus odor neutralization.',
      price: 55,
      extraMinutes: 35,
    },
    {
      id: 'headlight-restore',
      name: 'Wet-Sand & UV Clearcoat Headlight Restoration',
      description: 'Multi-grit oxidation removal, machine compound, and permanent UV ceramic seal.',
      price: 65,
      extraMinutes: 35,
    },
    {
      id: 'wheel-faces-ceramic',
      name: 'Wheel Faces & Caliper Ceramic Coat',
      description: 'High-temp ceramic barrier so future brake dust rinses off with plain water.',
      price: 95,
      extraMinutes: 45,
    },
  ],
};

export function App() {
  const [config, setConfig] = useState<ShopConfig>(FALLBACK_CONFIG);
  const [activeMode, setActiveMode] = useState<FulfillmentMode>('mobile');
  const [selectedVehicleClass, setSelectedVehicleClass] = useState<VehicleClass>('sedan');
  const [selectedPackageId, setSelectedPackageId] = useState<string>('full-reset');
  const [zipInput, setZipInput] = useState<string>('91765');
  const [zoneResult, setZoneResult] = useState<ZoneCheckResult | null>(null);
  const [zoneLoading, setZoneLoading] = useState<boolean>(false);
  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [dispatchOpen, setDispatchOpen] = useState<boolean>(false);

  const refreshBookings = useCallback(async () => {
    try {
      const list = await fetchBookings();
      setBookings(list);
    } catch {
      // Non-blocking on initial paint if backend still booting
    }
  }, []);

  const handleCheckZip = useCallback(async (zipToCheck: string) => {
    const cleaned = zipToCheck.replace(/\D/g, '').slice(0, 5);
    setZipInput(cleaned);
    if (cleaned.length !== 5) return;
    setZoneLoading(true);
    try {
      const res = await checkServiceZone(cleaned);
      setZoneResult(res);
    } catch {
      // Handled inline where triggered
    } finally {
      setZoneLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchShopConfig()
      .then((loaded) => {
        setConfig(loaded);
        if (loaded.packages.length > 0 && !loaded.packages.some((p) => p.id === selectedPackageId)) {
          setSelectedPackageId(loaded.packages[0].id);
        }
      })
      .catch(() => {});

    handleCheckZip('91765');
    refreshBookings();
  }, [handleCheckZip, refreshBookings, selectedPackageId]);

  const scrollToBooking = useCallback((mode?: FulfillmentMode, packageId?: string) => {
    if (mode) setActiveMode(mode);
    if (packageId) setSelectedPackageId(packageId);
    const el = document.getElementById('booking');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const handleChoosePackage = useCallback(
    (packageId: string, recommendedMode?: FulfillmentMode) => {
      setSelectedPackageId(packageId);
      if (recommendedMode) {
        setActiveMode(recommendedMode);
      }
      const el = document.getElementById('booking');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    },
    []
  );

  const handleBookingCreated = useCallback((created: BookingRecord) => {
    setBookings((prev) => [created, ...prev]);
  }, []);

  return (
    <div className="rc-app-shell">
      <Navbar
        config={config}
        activeMode={activeMode}
        onSelectMode={setActiveMode}
        onJumpToBooking={(mode) => scrollToBooking(mode)}
        onOpenDispatch={() => setDispatchOpen(true)}
        bookingCount={bookings.filter((b) => b.status !== 'cancelled').length}
      />

      <main>
        <HeroStage
          config={config}
          activeMode={activeMode}
          onSelectMode={setActiveMode}
          zoneResult={zoneResult}
          zipInput={zipInput}
          onZipChange={setZipInput}
          onCheckZip={handleCheckZip}
          zoneLoading={zoneLoading}
          onStartBooking={(mode, pkgId) => scrollToBooking(mode, pkgId)}
        />

        <DualModeSection
          config={config}
          activeMode={activeMode}
          onSelectMode={setActiveMode}
          onJumpToBooking={(mode) => scrollToBooking(mode)}
        />

        <InspectionStage
          onSelectPackageForBooking={(pkgId, prefMode) =>
            scrollToBooking(prefMode, pkgId)
          }
        />

        <ServiceLedger
          config={config}
          selectedVehicleClass={selectedVehicleClass}
          onSelectVehicleClass={setSelectedVehicleClass}
          selectedPackageId={selectedPackageId}
          onChoosePackage={handleChoosePackage}
        />

        <ServiceAreaCorridor
          config={config}
          zoneResult={zoneResult}
          onCheckZip={(zip) => {
            setActiveMode('mobile');
            handleCheckZip(zip);
          }}
          onSelectDropoff={() => scrollToBooking('dropoff')}
        />

        <BookingSheet
          config={config}
          mode={activeMode}
          onModeChange={setActiveMode}
          selectedPackageId={selectedPackageId}
          onPackageChange={setSelectedPackageId}
          vehicleClass={selectedVehicleClass}
          onVehicleClassChange={setSelectedVehicleClass}
          zoneResult={zoneResult}
          onZoneResolved={setZoneResult}
          onBookingCreated={handleBookingCreated}
        />
      </main>

      <Footer
        config={config}
        onJumpToBooking={(mode) => scrollToBooking(mode)}
        onOpenDispatch={() => setDispatchOpen(true)}
      />

      <DispatchDrawer
        isOpen={dispatchOpen}
        onClose={() => setDispatchOpen(false)}
        config={config}
        bookings={bookings}
        onRefreshBookings={refreshBookings}
        onConfigUpdated={setConfig}
      />
    </div>
  );
}
