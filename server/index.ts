import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express, { type Express } from 'express';
import type {
  AvailabilityResponse,
  AvailabilitySlot,
  BookingRecord,
  CreateBookingPayload,
  FulfillmentMode,
  ShopConfig,
} from '../src/types/detailing.js';
import { checkServiceZone, isValidZip } from './geo.js';
import { generateBookingIcs } from './ics.js';
import {
  addBooking,
  findBookingByCodeOrId,
  loadBookings,
  loadShopConfig,
  updateBookingStatus,
  updateShopConfig,
} from './store.js';

const DAILY_TIME_SLOTS: ReadonlyArray<{ time: string; label: string }> = [
  { time: '08:00', label: '8:00 AM' },
  { time: '10:30', label: '10:30 AM' },
  { time: '13:30', label: '1:30 PM' },
  { time: '16:00', label: '4:00 PM' },
];

const VALID_BOOKING_STATUSES: ReadonlySet<BookingRecord['status']> = new Set([
  'confirmed',
  'in_bay',
  'en_route',
  'completed',
  'cancelled',
]);

function isIsoDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime());
}

function buildDropoffDirectionsUrl(address: string): string {
  const encodedPlus = encodeURIComponent(address).replace(/%20/g, '+').replace(/%2C/gi, ',');
  return `https://www.google.com/maps/dir/?api=1&destination=${encodedPlus}`;
}

function generateConfirmationCode(existingCodes: Set<string>): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  for (let attempt = 0; attempt < 25; attempt++) {
    let suffix = '';
    const bytes = crypto.randomBytes(4);
    for (let i = 0; i < 4; i++) {
      suffix += alphabet[bytes[i] % alphabet.length];
    }
    const code = `RCD-403-${suffix}`;
    if (!existingCodes.has(code)) {
      return code;
    }
  }
  return `RCD-403-${Date.now().toString(36).slice(-4).toUpperCase()}`;
}

export function createApp(): Express {
  const app = express();
  app.use(express.json());

  app.get('/api/health', (_req, res) => {
    const config = loadShopConfig();
    res.json({
      ok: true,
      business: config.businessName,
      homeBay: config.homeBayAddress,
    });
  });

  app.get('/api/config', (_req, res) => {
    res.json(loadShopConfig());
  });

  app.patch('/api/config', (req, res) => {
    const patch = req.body as Partial<ShopConfig> | null;
    if (!patch || typeof patch !== 'object' || Array.isArray(patch)) {
      res.status(400).json({ error: 'Invalid configuration patch payload.' });
      return;
    }

    const updated = updateShopConfig(patch);
    res.json(updated);
  });

  app.post('/api/check-zone', (req, res) => {
    const rawZip = typeof req.body?.zip === 'string' ? req.body.zip.trim() : '';
    if (!isValidZip(rawZip)) {
      res.status(400).json({ error: 'Please provide a valid 5-digit ZIP code.' });
      return;
    }

    const config = loadShopConfig();
    const result = checkServiceZone(rawZip, config);
    res.json(result);
  });

  app.get('/api/availability', (req, res) => {
    const date = typeof req.query.date === 'string' ? req.query.date.trim() : '';
    if (!isIsoDate(date)) {
      res.status(400).json({ error: 'Query parameter "date" must be in YYYY-MM-DD format.' });
      return;
    }

    const rawMode = typeof req.query.mode === 'string' ? req.query.mode.trim() : 'mobile';
    if (rawMode !== 'mobile' && rawMode !== 'dropoff') {
      res.status(400).json({ error: 'Query parameter "mode" must be "mobile" or "dropoff".' });
      return;
    }
    const mode: FulfillmentMode = rawMode;

    const config = loadShopConfig();
    const bookings = loadBookings();
    const bookedSlots = new Set(
      bookings
        .filter((b) => b.date === date && b.status !== 'cancelled')
        .map((b) => b.timeSlot)
    );

    const bayNote =
      mode === 'dropoff'
        ? `Shaded Home Bay · ${config.homeBayStreet}`
        : 'Mobile Rig · Deionized Water Onboard';

    const slots: AvailabilitySlot[] = DAILY_TIME_SLOTS.map((slot) => ({
      time: slot.time,
      label: slot.label,
      available: !bookedSlots.has(slot.time),
      bayNote,
    }));

    const payload: AvailabilityResponse = { date, mode, slots };
    res.json(payload);
  });

  app.get('/api/bookings', (_req, res) => {
    const bookings = loadBookings().sort((a, b) =>
      b.createdAt.localeCompare(a.createdAt)
    );
    res.json(bookings);
  });

  app.post('/api/bookings', (req, res) => {
    const body = req.body as Partial<CreateBookingPayload> | null;
    if (!body || typeof body !== 'object') {
      res.status(400).json({ error: 'Invalid booking payload.' });
      return;
    }

    const mode = body.mode;
    if (mode !== 'mobile' && mode !== 'dropoff') {
      res.status(400).json({ error: 'Fulfillment mode must be "mobile" or "dropoff".' });
      return;
    }

    const config = loadShopConfig();
    const pkg = config.packages.find((p) => p.id === body.packageId);
    if (!pkg) {
      res.status(400).json({ error: 'Selected service package was not found.' });
      return;
    }

    const vehicleClassInfo = config.vehicleClasses.find((v) => v.id === body.vehicleClass);
    if (!vehicleClassInfo) {
      res.status(400).json({ error: 'Selected vehicle class is invalid.' });
      return;
    }

    const addonIds = Array.isArray(body.addonIds) ? body.addonIds : [];
    const selectedAddons = [];
    for (const addonId of addonIds) {
      const addon = config.addons.find((a) => a.id === addonId);
      if (!addon) {
        res.status(400).json({ error: `Unknown add-on: ${addonId}` });
        return;
      }
      selectedAddons.push(addon);
    }

    const vehicleYearMakeModel =
      typeof body.vehicleYearMakeModel === 'string' ? body.vehicleYearMakeModel.trim() : '';
    if (!vehicleYearMakeModel) {
      res.status(400).json({ error: 'Vehicle year, make, and model is required.' });
      return;
    }

    const date = typeof body.date === 'string' ? body.date.trim() : '';
    if (!isIsoDate(date)) {
      res.status(400).json({ error: 'Booking date must be in YYYY-MM-DD format.' });
      return;
    }

    const timeSlot = typeof body.timeSlot === 'string' ? body.timeSlot.trim() : '';
    if (!DAILY_TIME_SLOTS.some((slot) => slot.time === timeSlot)) {
      res.status(400).json({ error: 'Invalid appointment time slot.' });
      return;
    }

    const customerName =
      typeof body.customerName === 'string' ? body.customerName.trim() : '';
    if (!customerName) {
      res.status(400).json({ error: 'Customer name is required.' });
      return;
    }

    const customerPhone =
      typeof body.customerPhone === 'string' ? body.customerPhone.trim() : '';
    if (!customerPhone) {
      res.status(400).json({ error: 'Customer phone number is required.' });
      return;
    }

    let resolvedLocation = config.homeBayAddress;
    let distanceMiles = 0;
    let travelFee = 0;
    let directionsUrl = buildDropoffDirectionsUrl(config.homeBayAddress);
    let serviceStreet: string | undefined;
    let serviceCity: string | undefined;
    let serviceZip: string | undefined;

    if (mode === 'mobile') {
      serviceStreet =
        typeof body.serviceStreet === 'string' ? body.serviceStreet.trim() : '';
      serviceZip = typeof body.serviceZip === 'string' ? body.serviceZip.trim() : '';
      serviceCity =
        typeof body.serviceCity === 'string' ? body.serviceCity.trim() : undefined;

      if (!serviceStreet) {
        res.status(400).json({
          error: 'Service street address is required for Mobile Dispatch bookings.',
        });
        return;
      }

      if (!isValidZip(serviceZip)) {
        res.status(400).json({
          error: 'A valid 5-digit service ZIP code is required for Mobile Dispatch bookings.',
        });
        return;
      }

      const zone = checkServiceZone(serviceZip, config);
      if (!zone.inServiceArea) {
        res.status(400).json({
          error: `${zone.city} (${serviceZip}, ${zone.distanceMiles} mi) is outside our ${config.maxMobileRadiusMiles}-mile mobile dispatch zone. Switch to Home Bay Drop-Off at ${config.homeBayAddress} to reserve this appointment.`,
        });
        return;
      }

      const cityLabel = serviceCity || zone.city;
      resolvedLocation = `${serviceStreet}, ${cityLabel}, CA ${serviceZip}`;
      distanceMiles = zone.distanceMiles;
      travelFee = zone.mobileTravelFee;
      directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
        resolvedLocation
      )}`;
    }

    const existingBookings = loadBookings();
    const conflict = existingBookings.find(
      (b) => b.date === date && b.timeSlot === timeSlot && b.status !== 'cancelled'
    );
    if (conflict) {
      res.status(409).json({
        error: `The ${timeSlot} slot on ${date} is already reserved. Please select another time.`,
      });
      return;
    }

    const addonsPrice = selectedAddons.reduce((sum, item) => sum + item.price, 0);
    const addonsMinutes = selectedAddons.reduce(
      (sum, item) => sum + item.extraMinutes,
      0
    );

    const subtotalPrice = pkg.basePrice + vehicleClassInfo.priceDelta + addonsPrice;
    const totalPrice = subtotalPrice + travelFee;
    const estimatedDurationMinutes =
      pkg.durationMinutes + vehicleClassInfo.extraMinutes + addonsMinutes;

    const existingCodes = new Set(existingBookings.map((b) => b.confirmationCode));
    const record: BookingRecord = {
      id: crypto.randomUUID(),
      confirmationCode: generateConfirmationCode(existingCodes),
      createdAt: new Date().toISOString(),
      status: 'confirmed',
      mode,
      packageId: pkg.id,
      vehicleClass: vehicleClassInfo.id,
      addonIds: selectedAddons.map((a) => a.id),
      vehicleYearMakeModel,
      vehicleConditionNote: body.vehicleConditionNote?.trim() || undefined,
      date,
      timeSlot,
      customerName,
      customerPhone,
      customerEmail: body.customerEmail?.trim() || undefined,
      serviceStreet,
      serviceCity,
      serviceZip,
      waterPowerAccess: mode === 'mobile' ? body.waterPowerAccess : undefined,
      resolvedLocation,
      distanceMiles,
      subtotalPrice,
      travelFee,
      totalPrice,
      estimatedDurationMinutes,
      directionsUrl,
    };

    addBooking(record);
    res.status(201).json(record);
  });

  app.patch('/api/bookings/:id', (req, res) => {
    const id = req.params.id;
    const status = req.body?.status as BookingRecord['status'] | undefined;
    if (!status || !VALID_BOOKING_STATUSES.has(status)) {
      res.status(400).json({ error: 'Invalid booking status value.' });
      return;
    }

    const updated = updateBookingStatus(id, status);
    if (!updated) {
      res.status(404).json({ error: 'Booking not found.' });
      return;
    }

    res.json(updated);
  });

  app.get('/api/bookings/:code/ics', (req, res) => {
    const booking = findBookingByCodeOrId(req.params.code);
    if (!booking) {
      res.status(404).json({ error: 'Booking not found for calendar invite.' });
      return;
    }

    const config = loadShopConfig();
    const ics = generateBookingIcs(booking, config);

    res.setHeader('Content-Type', 'text/calendar; charset=utf-8');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="rc-detailing-${booking.confirmationCode}.ics"`
    );
    res.send(ics);
  });

  const moduleDir = path.dirname(fileURLToPath(import.meta.url));
  const candidates = [
    path.resolve(process.cwd(), 'build'),
    path.resolve(process.cwd(), 'dist'),
    path.resolve(moduleDir, '..', 'build'),
    path.resolve(moduleDir, '..', 'dist'),
  ];
  const distDir = candidates.find((dir) => fs.existsSync(dir)) ?? candidates[0];
  if (fs.existsSync(distDir)) {
    app.use(express.static(distDir));
    app.use((req, res, next) => {
      if (req.method !== 'GET' || req.path.startsWith('/api')) {
        next();
        return;
      }
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        next();
      }
    });
  }

  return app;
}

const isDirectExecution =
  typeof process.argv[1] === 'string' &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isDirectExecution) {
  const port = Number.parseInt(process.env.PORT ?? '4030', 10) || 4030;
  const host = process.env.HOST ?? '0.0.0.0';
  const app = createApp();
  app.listen(port, host, () => {
    console.log(`RC Detailing dispatch API listening on http://${host}:${port}`);
  });
}
