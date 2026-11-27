import type {
  AvailabilityResponse,
  BookingRecord,
  CreateBookingPayload,
  FulfillmentMode,
  ShopConfig,
  ZoneCheckResult,
} from '../types/detailing';

async function parseJson<T>(res: Response): Promise<T> {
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

export async function fetchShopConfig(): Promise<ShopConfig> {
  const res = await fetch('/api/config');
  return parseJson<ShopConfig>(res);
}

export async function updateShopConfig(patch: Partial<ShopConfig>): Promise<ShopConfig> {
  const res = await fetch('/api/config', {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(patch),
  });
  return parseJson<ShopConfig>(res);
}

export async function checkServiceZone(zip: string): Promise<ZoneCheckResult> {
  const res = await fetch('/api/check-zone', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ zip }),
  });
  return parseJson<ZoneCheckResult>(res);
}

export async function fetchAvailability(
  date: string,
  mode: FulfillmentMode
): Promise<AvailabilityResponse> {
  const params = new URLSearchParams({ date, mode });
  const res = await fetch(`/api/availability?${params.toString()}`);
  return parseJson<AvailabilityResponse>(res);
}

export async function createBooking(payload: CreateBookingPayload): Promise<BookingRecord> {
  const res = await fetch('/api/bookings', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return parseJson<BookingRecord>(res);
}

export async function fetchBookings(): Promise<BookingRecord[]> {
  const res = await fetch('/api/bookings');
  return parseJson<BookingRecord[]>(res);
}

export async function updateBookingStatus(
  id: string,
  status: BookingRecord['status']
): Promise<BookingRecord> {
  const res = await fetch(`/api/bookings/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status }),
  });
  return parseJson<BookingRecord>(res);
}

export function getBookingIcsUrl(confirmationCode: string): string {
  return `/api/bookings/${encodeURIComponent(confirmationCode)}/ics`;
}
