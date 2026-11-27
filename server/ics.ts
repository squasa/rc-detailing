import type { BookingRecord, ShopConfig } from '../src/types/detailing.js';

function escapeIcsText(value: string): string {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/\r?\n/g, '\\n')
    .replace(/,/g, '\\,')
    .replace(/;/g, '\\;');
}

function getLosAngelesUtcOffsetMinutes(dateStr: string, timeStr: string): number {
  const [year, month, day] = dateStr.split('-').map(Number);
  const [hour, minute] = timeStr.split(':').map(Number);
  const approxUtc = new Date(Date.UTC(year, month - 1, day, hour + 8, minute, 0));

  try {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: 'America/Los_Angeles',
      timeZoneName: 'shortOffset',
    }).formatToParts(approxUtc);
    const tzPart = parts.find((p) => p.type === 'timeZoneName')?.value ?? 'GMT-8';
    const match = /GMT([+-]\d{1,2})(?::(\d{2}))?/.exec(tzPart);
    if (match) {
      const hours = Number.parseInt(match[1], 10);
      const mins = match[2] ? Number.parseInt(match[2], 10) : 0;
      return hours * 60 + (hours < 0 ? -mins : mins);
    }
  } catch {
    // Fallback to PST if Intl timeZoneName fails
  }
  return -480;
}

function formatIcsUtc(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return (
    `${date.getUTCFullYear()}` +
    `${pad(date.getUTCMonth() + 1)}` +
    `${pad(date.getUTCDate())}T` +
    `${pad(date.getUTCHours())}` +
    `${pad(date.getUTCMinutes())}` +
    `${pad(date.getUTCSeconds())}Z`
  );
}

function foldIcsLine(line: string): string {
  const maxLen = 74;
  if (line.length <= maxLen) return line;
  const chunks: string[] = [];
  let pos = 0;
  chunks.push(line.slice(0, maxLen));
  pos = maxLen;
  while (pos < line.length) {
    chunks.push(` ${line.slice(pos, pos + maxLen - 1)}`);
    pos += maxLen - 1;
  }
  return chunks.join('\r\n');
}

export function generateBookingIcs(booking: BookingRecord, config: ShopConfig): string {
  const pkg = config.packages.find((p) => p.id === booking.packageId);
  const packageName = pkg?.name ?? booking.packageId;
  const modeLabel =
    booking.mode === 'dropoff'
      ? `Home Bay Drop-Off (${config.homeBayAddress})`
      : `Mobile Rig Dispatch (${booking.resolvedLocation})`;

  const [year, month, day] = booking.date.split('-').map(Number);
  const [hour, minute] = booking.timeSlot.split(':').map(Number);
  const offsetMinutes = getLosAngelesUtcOffsetMinutes(booking.date, booking.timeSlot);

  const startUtcMs =
    Date.UTC(year, month - 1, day, hour, minute, 0) - offsetMinutes * 60_000;
  const startDate = new Date(startUtcMs);
  const endDate = new Date(startUtcMs + booking.estimatedDurationMinutes * 60_000);
  const stampDate = new Date(booking.createdAt);
  const dtStamp = Number.isNaN(stampDate.getTime()) ? new Date() : stampDate;

  const summary = `${config.businessName} — ${packageName} (${booking.vehicleYearMakeModel})`;
  const descriptionLines = [
    `Confirmation Code: ${booking.confirmationCode}`,
    `Fulfillment: ${modeLabel}`,
    `Package: ${packageName}`,
    `Vehicle: ${booking.vehicleYearMakeModel} (${booking.vehicleClass})`,
    `Total Price: $${booking.totalPrice} (Subtotal $${booking.subtotalPrice} + Travel $${booking.travelFee})`,
    `Estimated Duration: ${booking.estimatedDurationMinutes} mins`,
    `Customer: ${booking.customerName} (${booking.customerPhone})`,
    booking.vehicleConditionNote ? `Notes: ${booking.vehicleConditionNote}` : '',
    `Directions: ${booking.directionsUrl}`,
  ]
    .filter(Boolean)
    .join('\n');

  const rawLines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//RC Detailing//Dispatch Desk//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${booking.confirmationCode}@rcdetailing.local`,
    `DTSTAMP:${formatIcsUtc(dtStamp)}`,
    `DTSTART:${formatIcsUtc(startDate)}`,
    `DTEND:${formatIcsUtc(endDate)}`,
    `SUMMARY:${escapeIcsText(summary)}`,
    `LOCATION:${escapeIcsText(booking.resolvedLocation)}`,
    `DESCRIPTION:${escapeIcsText(descriptionLines)}`,
    `STATUS:${booking.status === 'cancelled' ? 'CANCELLED' : 'CONFIRMED'}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ];

  return `${rawLines.map(foldIcsLine).join('\r\n')}\r\n`;
}
