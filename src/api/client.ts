import {
  buildLocalIcsDataUrl,
  localCheckZone,
  localCreateBooking,
  localFetchAvailability,
  localLoadBookings,
  localLoadConfig,
  localUpdateBookingStatus,
  localUpdateConfig,
} from '../lib/localEngine';
import type {
  AvailabilityResponse,
  BookingRecord,
  CreateBookingPayload,
  FulfillmentMode,
  ShopConfig,
  ZoneCheckResult,
} from '../types/detailing';

let staticModeDetected = false;

class StaticBackendUnavailableError extends Error {}

async function parseApiJson<T>(res: Response): Promise<T> {
  const contentType = res.headers.get('content-type') ?? '';
  if (
    res.status === 404 ||
    res.status === 405 ||
    !contentType.toLowerCase().includes('application/json')
  ) {
    staticModeDetected = true;
    throw new StaticBackendUnavailableError('Static hosting mode');
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const errMessage =
      typeof (data as { error?: string }).error === 'string'
        ? (data as { error: string }).error
        : `Request failed (${res.status})`;
    throw new Error(errMessage);
  }
  return data as T;
}

async function withStaticFallback<T>(
  apiCall: () => Promise<T>,
  localFallback: () => T
): Promise<T> {
  if (staticModeDetected) {
    return localFallback();
  }
  try {
    return await apiCall();
  } catch (err) {
    if (err instanceof StaticBackendUnavailableError || err instanceof TypeError) {
      staticModeDetected = true;
      return localFallback();
    }
    throw err;
  }
}

export async function fetchShopConfig(): Promise<ShopConfig> {
  return withStaticFallback(async () => {
    const res = await fetch('/api/config');
    return parseApiJson<ShopConfig>(res);
  }, () => localLoadConfig());
}

export async function updateShopConfig(patch: Partial<ShopConfig>): Promise<ShopConfig> {
  return withStaticFallback(async () => {
    const res = await fetch('/api/config', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(patch),
    });
    return parseApiJson<ShopConfig>(res);
  }, () => localUpdateConfig(patch));
}

export async function checkServiceZone(zip: string): Promise<ZoneCheckResult> {
  return withStaticFallback(async () => {
    const res = await fetch('/api/check-zone', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ zip }),
    });
    return parseApiJson<ZoneCheckResult>(res);
  }, () => localCheckZone(zip));
}

export async function fetchAvailability(
  date: string,
  mode: FulfillmentMode
): Promise<AvailabilityResponse> {
  return withStaticFallback(async () => {
    const params = new URLSearchParams({ date, mode });
    const res = await fetch(`/api/availability?${params.toString()}`);
    return parseApiJson<AvailabilityResponse>(res);
  }, () => localFetchAvailability(date, mode));
}

export async function createBooking(payload: CreateBookingPayload): Promise<BookingRecord> {
  return withStaticFallback(async () => {
    const res = await fetch('/api/bookings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    return parseApiJson<BookingRecord>(res);
  }, () => localCreateBooking(payload));
}

export async function fetchBookings(): Promise<BookingRecord[]> {
  return withStaticFallback(async () => {
    const res = await fetch('/api/bookings');
    return parseApiJson<BookingRecord[]>(res);
  }, () => localLoadBookings());
}

export async function updateBookingStatus(
  id: string,
  status: BookingRecord['status']
): Promise<BookingRecord> {
  return withStaticFallback(async () => {
    const res = await fetch(`/api/bookings/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    return parseApiJson<BookingRecord>(res);
  }, () => localUpdateBookingStatus(id, status));
}

export function getBookingIcsUrl(confirmationCode: string): string {
  if (staticModeDetected) {
    const dataUrl = buildLocalIcsDataUrl(confirmationCode);
    if (dataUrl) return dataUrl;
  }
  const localUrl = buildLocalIcsDataUrl(confirmationCode);
  if (localUrl) return localUrl;
  return `/api/bookings/${encodeURIComponent(confirmationCode)}/ics`;
}
