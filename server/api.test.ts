import fs from 'node:fs';
import type http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import type {
  AvailabilityResponse,
  BookingRecord,
  ShopConfig,
  ZoneCheckResult,
} from '../src/types/detailing.js';
import { createApp } from './index.js';

describe('RC Detailing Dispatch & Backend API', () => {
  let tmpDataDir: string;
  let server: http.Server;
  let baseUrl: string;

  beforeAll(async () => {
    tmpDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'rcd-api-test-'));
    process.env.RCD_DATA_DIR = tmpDataDir;

    const app = createApp();
    await new Promise<void>((resolve) => {
      server = app.listen(0, '127.0.0.1', () => {
        const address = server.address();
        if (address && typeof address === 'object') {
          baseUrl = `http://127.0.0.1:${address.port}`;
        }
        resolve();
      });
    });
  });

  beforeEach(() => {
    for (const file of ['bookings.json', 'shop-config.json']) {
      const fullPath = path.join(tmpDataDir, file);
      if (fs.existsSync(fullPath)) {
        fs.unlinkSync(fullPath);
      }
    }
  });

  afterAll(async () => {
    delete process.env.RCD_DATA_DIR;
    await new Promise<void>((resolve, reject) => {
      server.close((err) => (err ? reject(err) : resolve()));
    });
    fs.rmSync(tmpDataDir, { recursive: true, force: true });
  });

  it('returns health anchored to 403 Willapa Ln, Diamond Bar, CA 91765', async () => {
    const res = await fetch(`${baseUrl}/api/health`);
    expect(res.status).toBe(200);
    const data = (await res.json()) as { ok: boolean; business: string; homeBay: string };
    expect(data).toEqual({
      ok: true,
      business: 'RC Detailing',
      homeBay: '403 Willapa Ln, Diamond Bar, CA 91765',
    });
  });

  it('evaluates mobile dispatch zones accurately across all tiers', async () => {
    // 91765 Diamond Bar -> Home Zone ($0)
    const homeRes = await fetch(`${baseUrl}/api/check-zone`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ zip: '91765' }),
    });
    expect(homeRes.status).toBe(200);
    const homeZone = (await homeRes.json()) as ZoneCheckResult;
    expect(homeZone.tier).toBe('home_zone');
    expect(homeZone.mobileTravelFee).toBe(0);
    expect(homeZone.inServiceArea).toBe(true);
    expect(homeZone.distanceMiles).toBeLessThanOrEqual(12);

    // 92808 Anaheim Hills -> Extended Zone ($15)
    const extRes = await fetch(`${baseUrl}/api/check-zone`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ zip: '92808' }),
    });
    expect(extRes.status).toBe(200);
    const extZone = (await extRes.json()) as ZoneCheckResult;
    expect(extZone.tier).toBe('extended_zone');
    expect(extZone.mobileTravelFee).toBe(15);
    expect(extZone.inServiceArea).toBe(true);
    expect(extZone.distanceMiles).toBeGreaterThan(12);
    expect(extZone.distanceMiles).toBeLessThanOrEqual(22);

    // 90012 Downtown LA -> Outer Zone ($30)
    const outerRes = await fetch(`${baseUrl}/api/check-zone`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ zip: '90012' }),
    });
    expect(outerRes.status).toBe(200);
    const outerZone = (await outerRes.json()) as ZoneCheckResult;
    expect(outerZone.tier).toBe('outer_zone');
    expect(outerZone.mobileTravelFee).toBe(30);
    expect(outerZone.inServiceArea).toBe(true);
    expect(outerZone.distanceMiles).toBeGreaterThan(22);
    expect(outerZone.distanceMiles).toBeLessThanOrEqual(35);

    // 90210 Beverly Hills -> Out of Range (invites Drop-Off at 403 Willapa Ln)
    const farRes = await fetch(`${baseUrl}/api/check-zone`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ zip: '90210' }),
    });
    expect(farRes.status).toBe(200);
    const farZone = (await farRes.json()) as ZoneCheckResult;
    expect(farZone.tier).toBe('out_of_range');
    expect(farZone.mobileTravelFee).toBe(0);
    expect(farZone.inServiceArea).toBe(false);
    expect(farZone.distanceMiles).toBeGreaterThan(35);
    expect(farZone.message).toContain('403 Willapa Ln, Diamond Bar, CA 91765');

    // Invalid ZIP -> 400
    const badRes = await fetch(`${baseUrl}/api/check-zone`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ zip: '9176' }),
    });
    expect(badRes.status).toBe(400);
  });

  it('creates a Home Bay Drop-Off booking at 403 Willapa Ln with exact pricing & directions', async () => {
    const res = await fetch(`${baseUrl}/api/bookings`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        mode: 'dropoff',
        packageId: 'paint-enhancement',
        vehicleClass: 'sedan',
        addonIds: ['wheel-faces-ceramic'],
        vehicleYearMakeModel: '2023 Porsche 911 Carrera',
        date: '2026-12-10',
        timeSlot: '08:00',
        customerName: 'Marcus Chen',
        customerPhone: '909-555-0142',
      }),
    });

    expect(res.status).toBe(201);
    const booking = (await res.json()) as BookingRecord;
    expect(booking.confirmationCode).toMatch(/^RCD-403-[A-Z0-9]{4}$/);
    expect(booking.status).toBe('confirmed');
    expect(booking.resolvedLocation).toBe('403 Willapa Ln, Diamond Bar, CA 91765');
    expect(booking.distanceMiles).toBe(0);
    expect(booking.travelFee).toBe(0);
    expect(booking.subtotalPrice).toBe(460 + 95);
    expect(booking.totalPrice).toBe(555);
    expect(booking.estimatedDurationMinutes).toBe(300 + 45);
    expect(booking.directionsUrl).toBe(
      'https://www.google.com/maps/dir/?api=1&destination=403+Willapa+Ln,+Diamond+Bar,+CA+91765'
    );
  });

  it('creates a Mobile Dispatch booking with street address, travel fee math, and rejects out-of-range ZIP', async () => {
    // Out-of-range mobile booking rejected cleanly
    const rejectedRes = await fetch(`${baseUrl}/api/bookings`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        mode: 'mobile',
        packageId: 'maintenance-wash',
        vehicleClass: 'sedan',
        addonIds: [],
        vehicleYearMakeModel: '2024 BMW M3',
        date: '2026-12-11',
        timeSlot: '10:30',
        customerName: 'Elena Vance',
        customerPhone: '310-555-0188',
        serviceStreet: '9400 Wilshire Blvd',
        serviceZip: '90210',
      }),
    });
    expect(rejectedRes.status).toBe(400);
    const rejectedErr = (await rejectedRes.json()) as { error: string };
    expect(rejectedErr.error).toContain('403 Willapa Ln');

    // Valid Extended Zone mobile booking (92808 -> $15 travel fee)
    const res = await fetch(`${baseUrl}/api/bookings`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        mode: 'mobile',
        packageId: 'full-reset',
        vehicleClass: 'mid_suv',
        addonIds: ['engine-bay', 'pet-hair'],
        vehicleYearMakeModel: '2024 Rivian R1T',
        date: '2026-12-11',
        timeSlot: '10:30',
        customerName: 'Devon Brooks',
        customerPhone: '714-555-0199',
        serviceStreet: '8120 E Santa Ana Canyon Rd',
        serviceCity: 'Anaheim Hills',
        serviceZip: '92808',
        waterPowerAccess: 'driveway_available',
      }),
    });

    expect(res.status).toBe(201);
    const booking = (await res.json()) as BookingRecord;
    expect(booking.resolvedLocation).toBe('8120 E Santa Ana Canyon Rd, Anaheim Hills, CA 92808');
    expect(booking.travelFee).toBe(15);
    expect(booking.subtotalPrice).toBe(245 + 35 + 45 + 55);
    expect(booking.totalPrice).toBe(380 + 15);
    expect(booking.estimatedDurationMinutes).toBe(195 + 30 + 25 + 35);
    expect(booking.distanceMiles).toBeGreaterThan(12);
  });

  it('prevents double-booking the same date & time slot (409) and updates availability', async () => {
    const initialAvailRes = await fetch(
      `${baseUrl}/api/availability?date=2026-12-12&mode=dropoff`
    );
    expect(initialAvailRes.status).toBe(200);
    const initialAvail = (await initialAvailRes.json()) as AvailabilityResponse;
    expect(initialAvail.slots).toHaveLength(4);
    expect(initialAvail.slots.every((s) => s.available)).toBe(true);
    expect(initialAvail.slots[0].bayNote).toBe('Shaded Home Bay · 403 Willapa Ln');

    const firstBooking = await fetch(`${baseUrl}/api/bookings`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        mode: 'dropoff',
        packageId: 'maintenance-wash',
        vehicleClass: 'sedan',
        addonIds: [],
        vehicleYearMakeModel: '2022 Tesla Model 3',
        date: '2026-12-12',
        timeSlot: '13:30',
        customerName: 'Jordan Patel',
        customerPhone: '909-555-0111',
      }),
    });
    expect(firstBooking.status).toBe(201);

    // Availability should now mark 13:30 as unavailable for both modes
    const updatedAvailRes = await fetch(
      `${baseUrl}/api/availability?date=2026-12-12&mode=mobile`
    );
    const updatedAvail = (await updatedAvailRes.json()) as AvailabilityResponse;
    const slot1330 = updatedAvail.slots.find((s) => s.time === '13:30');
    expect(slot1330?.available).toBe(false);
    expect(slot1330?.bayNote).toBe('Mobile Rig · Deionized Water Onboard');

    // Second booking on same date + slot must fail with 409
    const conflictRes = await fetch(`${baseUrl}/api/bookings`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        mode: 'mobile',
        packageId: 'maintenance-wash',
        vehicleClass: 'sedan',
        addonIds: [],
        vehicleYearMakeModel: '2021 Honda Civic Type R',
        date: '2026-12-12',
        timeSlot: '13:30',
        customerName: 'Sam Rivera',
        customerPhone: '909-555-0222',
        serviceStreet: '1234 S Diamond Bar Blvd',
        serviceZip: '91765',
      }),
    });
    expect(conflictRes.status).toBe(409);
  });

  it('generates a valid RFC 5545 .ics calendar invite and supports booking & config updates', async () => {
    const createRes = await fetch(`${baseUrl}/api/bookings`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        mode: 'dropoff',
        packageId: 'concours-bay',
        vehicleClass: 'large_suv',
        addonIds: [],
        vehicleYearMakeModel: '2025 Rivian R1S',
        date: '2026-12-15',
        timeSlot: '08:00',
        customerName: 'Taylor Kim',
        customerPhone: '626-555-0177',
      }),
    });
    expect(createRes.status).toBe(201);
    const created = (await createRes.json()) as BookingRecord;

    const icsRes = await fetch(`${baseUrl}/api/bookings/${created.confirmationCode}/ics`);
    expect(icsRes.status).toBe(200);
    expect(icsRes.headers.get('content-type')).toContain('text/calendar');
    const icsBody = await icsRes.text();
    expect(icsBody).toContain('BEGIN:VCALENDAR');
    expect(icsBody).toContain('BEGIN:VEVENT');
    expect(icsBody).toContain('SUMMARY:');
    expect(icsBody).toContain('LOCATION:403 Willapa Ln\\, Diamond Bar\\, CA 91765');
    expect(icsBody).toContain('DESCRIPTION:');
    expect(icsBody).toContain('DTSTART:');
    expect(icsBody).toContain('DTEND:');
    expect(icsBody).toContain('END:VCALENDAR');

    // Update booking status via PATCH /api/bookings/:id
    const statusRes = await fetch(`${baseUrl}/api/bookings/${created.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'in_bay' }),
    });
    expect(statusRes.status).toBe(200);
    const updatedBooking = (await statusRes.json()) as BookingRecord;
    expect(updatedBooking.status).toBe('in_bay');

    // List bookings newest-first
    const listRes = await fetch(`${baseUrl}/api/bookings`);
    expect(listRes.status).toBe(200);
    const list = (await listRes.json()) as BookingRecord[];
    expect(list).toHaveLength(1);
    expect(list[0].status).toBe('in_bay');

    // Update shop config via PATCH /api/config
    const patchRes = await fetch(`${baseUrl}/api/config`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contactPhoneDisplay: '(909) 555-0403 · Dispatch Desk',
        freeMobileRadiusMiles: 15,
      }),
    });
    expect(patchRes.status).toBe(200);
    const updatedConfig = (await patchRes.json()) as ShopConfig;
    expect(updatedConfig.contactPhoneDisplay).toBe('(909) 555-0403 · Dispatch Desk');
    expect(updatedConfig.freeMobileRadiusMiles).toBe(15);

    const getConfigRes = await fetch(`${baseUrl}/api/config`);
    const persistedConfig = (await getConfigRes.json()) as ShopConfig;
    expect(persistedConfig.freeMobileRadiusMiles).toBe(15);
  });
});
