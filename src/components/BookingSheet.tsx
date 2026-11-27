import { useEffect, useMemo, useRef, useState } from 'react';
import type { FormEvent, JSX } from 'react';
import {
  checkServiceZone,
  createBooking,
  fetchAvailability,
  getBookingIcsUrl,
} from '../api/client';
import type {
  AvailabilitySlot,
  BookingRecord,
  CreateBookingPayload,
  FulfillmentMode,
  ShopConfig,
  VehicleClass,
  ZoneCheckResult,
} from '../types/detailing';

export interface BookingSheetProps {
  config: ShopConfig;
  mode: FulfillmentMode;
  onModeChange: (mode: FulfillmentMode) => void;
  selectedPackageId: string;
  onPackageChange: (packageId: string) => void;
  vehicleClass: VehicleClass;
  onVehicleClassChange: (vc: VehicleClass) => void;
  zoneResult: ZoneCheckResult | null;
  onZoneResolved: (res: ZoneCheckResult) => void;
  onBookingCreated: (booking: BookingRecord) => void;
}

const DEFAULT_SLOTS: AvailabilitySlot[] = [
  { time: '08:00', label: '8:00 AM', available: true, bayNote: 'Morning shade window' },
  { time: '10:30', label: '10:30 AM', available: true, bayNote: 'Mid-morning slot' },
  { time: '13:30', label: '1:30 PM', available: true, bayNote: 'Afternoon bay slot' },
  { time: '16:00', label: '4:00 PM', available: true, bayNote: 'Late afternoon slot' },
];

const GOOGLE_MAPS_403_URL =
  'https://www.google.com/maps/search/?api=1&query=403+Willapa+Ln,+Diamond+Bar,+CA+91765';

function toLocalYyyyMmDd(offsetDays: number): string {
  const date = new Date();
  date.setDate(date.getDate() + offsetDays);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function formatDuration(minutes: number): string {
  const hrs = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hrs === 0) return `${mins} min`;
  if (mins === 0) return `${hrs} hr`;
  return `${hrs} hr ${mins} min`;
}

function CheckIcon(): JSX.Element {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="9.5" />
      <path d="m8.5 12.2 2.4 2.4 4.8-5" />
    </svg>
  );
}

export function BookingSheet({
  config,
  mode,
  onModeChange,
  selectedPackageId,
  onPackageChange,
  vehicleClass,
  onVehicleClassChange,
  zoneResult,
  onZoneResolved,
  onBookingCreated,
}: BookingSheetProps): JSX.Element {
  const todayDate = useMemo(() => toLocalYyyyMmDd(0), []);
  const tomorrowDate = useMemo(() => toLocalYyyyMmDd(1), []);

  const [serviceStreet, setServiceStreet] = useState('');
  const [serviceCity, setServiceCity] = useState(zoneResult?.city ?? '');
  const [serviceZip, setServiceZip] = useState(zoneResult?.zip ?? '');
  const [waterPowerAccess, setWaterPowerAccess] = useState<
    NonNullable<CreateBookingPayload['waterPowerAccess']>
  >('self_contained_needed');
  const [checkingZone, setCheckingZone] = useState(false);

  const [vehicleYearMakeModel, setVehicleYearMakeModel] = useState('');
  const [selectedAddonIds, setSelectedAddonIds] = useState<string[]>([]);
  const [vehicleConditionNote, setVehicleConditionNote] = useState('');

  const [date, setDate] = useState(tomorrowDate);
  const [slots, setSlots] = useState<AvailabilitySlot[]>(DEFAULT_SLOTS);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [timeSlot, setTimeSlot] = useState('08:00');

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [confirmedBooking, setConfirmedBooking] = useState<BookingRecord | null>(null);

  const lastCheckedZipRef = useRef<string>(zoneResult?.zip ?? '');

  // Keep local ZIP/city synced when user clicks a city in ServiceAreaCorridor
  useEffect(() => {
    if (zoneResult?.zip) {
      setServiceZip(zoneResult.zip);
      if (zoneResult.city) {
        setServiceCity(zoneResult.city);
      }
      lastCheckedZipRef.current = zoneResult.zip;
    }
  }, [zoneResult]);

  // Auto-check 5-digit ZIP when entered in mobile mode
  useEffect(() => {
    if (mode !== 'mobile') return;
    const cleanZip = serviceZip.replace(/\D/g, '');
    if (cleanZip.length !== 5 || cleanZip === lastCheckedZipRef.current) return;

    let active = true;
    setCheckingZone(true);
    lastCheckedZipRef.current = cleanZip;

    checkServiceZone(cleanZip)
      .then((res) => {
        if (!active) return;
        onZoneResolved(res);
        if (res.city) {
          setServiceCity(res.city);
        }
      })
      .catch((err) => {
        if (!active) return;
        setErrorMessage(err instanceof Error ? err.message : 'Unable to verify service ZIP.');
      })
      .finally(() => {
        if (active) setCheckingZone(false);
      });

    return () => {
      active = false;
    };
  }, [mode, serviceZip, onZoneResolved]);

  // Load live slot availability whenever date or mode changes
  useEffect(() => {
    if (!date) return;
    let active = true;
    setLoadingSlots(true);

    fetchAvailability(date, mode)
      .then((res) => {
        if (!active) return;
        const nextSlots = res.slots.length > 0 ? res.slots : DEFAULT_SLOTS;
        setSlots(nextSlots);

        setTimeSlot((prev) => {
          const prevSlot = nextSlots.find((s) => s.time === prev);
          if (prevSlot && prevSlot.available) return prev;
          const firstOpen = nextSlots.find((s) => s.available);
          return firstOpen ? firstOpen.time : '';
        });
      })
      .catch(() => {
        if (!active) return;
        setSlots(DEFAULT_SLOTS);
      })
      .finally(() => {
        if (active) setLoadingSlots(false);
      });

    return () => {
      active = false;
    };
  }, [date, mode, confirmedBooking]);

  const selectedPackage =
    config.packages.find((pkg) => pkg.id === selectedPackageId) ?? config.packages[0];
  const selectedVehicleClass =
    config.vehicleClasses.find((vc) => vc.id === vehicleClass) ?? config.vehicleClasses[0];
  const selectedAddons = config.addons.filter((addon) => selectedAddonIds.includes(addon.id));

  const packageBase = selectedPackage?.basePrice ?? 0;
  const vehicleDelta = selectedVehicleClass?.priceDelta ?? 0;
  const addonsTotal = selectedAddons.reduce((sum, item) => sum + item.price, 0);
  const subtotalPrice = packageBase + vehicleDelta + addonsTotal;

  const cleanZip = serviceZip.replace(/\D/g, '');
  const activeMobileZone =
    mode === 'mobile' && zoneResult && zoneResult.zip === cleanZip ? zoneResult : null;

  const travelFee =
    mode === 'dropoff'
      ? 0
      : activeMobileZone && activeMobileZone.inServiceArea
        ? activeMobileZone.mobileTravelFee
        : 0;

  const totalPrice = subtotalPrice + travelFee;

  const estimatedMinutes =
    (selectedPackage?.durationMinutes ?? 120) +
    (selectedVehicleClass?.extraMinutes ?? 0) +
    selectedAddons.reduce((sum, item) => sum + item.extraMinutes, 0);

  const selectedSlotObj = slots.find((s) => s.time === timeSlot);

  function toggleAddon(addonId: string): void {
    setSelectedAddonIds((prev) =>
      prev.includes(addonId) ? prev.filter((id) => id !== addonId) : [...prev, addonId]
    );
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    setErrorMessage(null);

    if (!selectedPackage) {
      setErrorMessage('Select a detailing package before confirming your appointment.');
      return;
    }

    if (!vehicleYearMakeModel.trim()) {
      setErrorMessage('Enter your vehicle year, make, and model (e.g., 2024 BMW M340i).');
      return;
    }

    if (!timeSlot) {
      setErrorMessage('Select an available appointment time slot for the chosen date.');
      return;
    }

    if (!customerName.trim() || !customerPhone.trim()) {
      setErrorMessage('Enter your full name and mobile phone number for arrival confirmation.');
      return;
    }

    if (mode === 'mobile') {
      if (!serviceStreet.trim() || !serviceCity.trim()) {
        setErrorMessage('Enter the street address and city where our mobile rig should park.');
        return;
      }
      if (cleanZip.length !== 5) {
        setErrorMessage('Enter a valid 5-digit service ZIP code to verify mobile travel zone.');
        return;
      }
      if (activeMobileZone && !activeMobileZone.inServiceArea) {
        setErrorMessage(
          `ZIP ${cleanZip} is outside our ${config.maxMobileRadiusMiles}-mile mobile dispatch radius. Switch to 403 Willapa Ln Drop-Off for $0 travel surcharge.`
        );
        return;
      }
    }

    const payload: CreateBookingPayload = {
      mode,
      packageId: selectedPackage.id,
      vehicleClass,
      addonIds: selectedAddonIds,
      vehicleYearMakeModel: vehicleYearMakeModel.trim(),
      vehicleConditionNote: vehicleConditionNote.trim() || undefined,
      date,
      timeSlot,
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      customerEmail: customerEmail.trim() || undefined,
      ...(mode === 'mobile'
        ? {
            serviceStreet: serviceStreet.trim(),
            serviceCity: serviceCity.trim(),
            serviceZip: cleanZip,
            waterPowerAccess,
          }
        : {}),
    };

    setSubmitting(true);
    try {
      const created = await createBooking(payload);
      setConfirmedBooking(created);
      onBookingCreated(created);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Could not lock appointment slot.');
    } finally {
      setSubmitting(false);
    }
  }

  function handleResetForAnother(): void {
    setConfirmedBooking(null);
    setErrorMessage(null);
    setVehicleYearMakeModel('');
    setVehicleConditionNote('');
    setSelectedAddonIds([]);
  }

  return (
    <section id="booking" className="rc-section rc-booking-section" aria-labelledby="booking-heading">
      <div className="container">
        <div className="rc-section-head">
          <h2 id="booking-heading" className="rc-section-title">
            Build your detail order and lock a time slot.
          </h2>
          <p className="rc-section-lead">
            Configure your fulfillment mode, vehicle footprint, package, and live arrival window. Final price
            and travel fee calculate in real time with zero hidden shop charges.
          </p>
        </div>

        {confirmedBooking ? (
          <div className="rc-receipt-panel" role="status" aria-live="polite">
            <div className="rc-receipt-header">
              <div className="rc-receipt-title-wrap">
                <span className="rc-receipt-icon">
                  <CheckIcon />
                </span>
                <div>
                  <h3 className="rc-receipt-title">Appointment Confirmed</h3>
                  <p className="rc-receipt-sub">
                    Confirmation code{' '}
                    <strong className="rc-code-chip tabular">{confirmedBooking.confirmationCode}</strong>
                  </p>
                </div>
              </div>
              <span className="rc-receipt-total tabular">${confirmedBooking.totalPrice}</span>
            </div>

            <dl className="rc-receipt-grid">
              <div className="rc-receipt-item">
                <dt>Fulfillment</dt>
                <dd>
                  {confirmedBooking.mode === 'dropoff'
                    ? 'Drive-In Bay — 403 Willapa Ln'
                    : 'Mobile Dispatch Rig'}
                </dd>
              </div>
              <div className="rc-receipt-item">
                <dt>Resolved Location</dt>
                <dd>{confirmedBooking.resolvedLocation}</dd>
              </div>
              <div className="rc-receipt-item">
                <dt>Date &amp; Slot</dt>
                <dd className="tabular">
                  {confirmedBooking.date} at{' '}
                  {slots.find((s) => s.time === confirmedBooking.timeSlot)?.label ??
                    confirmedBooking.timeSlot}
                </dd>
              </div>
              <div className="rc-receipt-item">
                <dt>Vehicle</dt>
                <dd>
                  {confirmedBooking.vehicleYearMakeModel} (
                  {config.vehicleClasses.find((v) => v.id === confirmedBooking.vehicleClass)?.label ??
                    confirmedBooking.vehicleClass}
                  )
                </dd>
              </div>
              <div className="rc-receipt-item">
                <dt>Package &amp; Duration</dt>
                <dd>
                  {config.packages.find((p) => p.id === confirmedBooking.packageId)?.name ??
                    confirmedBooking.packageId}{' '}
                  (<span className="tabular">{formatDuration(confirmedBooking.estimatedDurationMinutes)}</span>)
                </dd>
              </div>
              <div className="rc-receipt-item">
                <dt>Pricing Breakdown</dt>
                <dd className="tabular">
                  Subtotal ${confirmedBooking.subtotalPrice} + Travel ${confirmedBooking.travelFee} = $
                  {confirmedBooking.totalPrice}
                </dd>
              </div>
            </dl>

            <div className="rc-receipt-actions">
              <a
                href={getBookingIcsUrl(confirmedBooking.confirmationCode)}
                download={`${confirmedBooking.confirmationCode}.ics`}
                className="rc-btn rc-btn-primary"
              >
                Download Calendar Invite (.ics)
              </a>
              {confirmedBooking.mode === 'dropoff' && (
                <a
                  href={confirmedBooking.directionsUrl || GOOGLE_MAPS_403_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rc-btn rc-btn-secondary"
                >
                  Open Directions to 403 Willapa Ln
                </a>
              )}
              <button type="button" className="rc-btn rc-btn-ghost" onClick={handleResetForAnother}>
                Book Another Vehicle
              </button>
            </div>
          </div>
        ) : (
          <form className="rc-booking-grid" onSubmit={handleSubmit} noValidate>
            <div className="rc-booking-form-col">
              {/* Group 1: Fulfillment Mode */}
              <fieldset className="rc-order-group">
                <legend className="rc-order-legend">1. Fulfillment Mode &amp; Location</legend>

                <div className="rc-mode-toggle" role="radiogroup" aria-label="Fulfillment Mode">
                  <button
                    type="button"
                    role="radio"
                    aria-checked={mode === 'mobile'}
                    className={`rc-mode-option ${mode === 'mobile' ? 'is-selected' : ''}`}
                    onClick={() => onModeChange('mobile')}
                  >
                    <span className="rc-mode-option-title">Mobile Rig Comes To Me</span>
                    <span className="rc-mode-option-sub tabular">
                      Self-contained 0 PPM DI water • $0 within {config.freeMobileRadiusMiles || 12} mi
                    </span>
                  </button>

                  <button
                    type="button"
                    role="radio"
                    aria-checked={mode === 'dropoff'}
                    className={`rc-mode-option ${mode === 'dropoff' ? 'is-selected' : ''}`}
                    onClick={() => onModeChange('dropoff')}
                  >
                    <span className="rc-mode-option-title">I&apos;ll Drive To 403 Willapa Ln, Diamond Bar</span>
                    <span className="rc-mode-option-sub tabular">
                      Shaded home detail bay • $0 travel fee always
                    </span>
                  </button>
                </div>

                {mode === 'mobile' ? (
                  <div className="rc-mobile-fields">
                    <div className="rc-field-grid-address">
                      <div className="rc-field">
                        <label htmlFor="booking-street" className="rc-field-label">
                          Service Street Address
                        </label>
                        <input
                          id="booking-street"
                          type="text"
                          required
                          value={serviceStreet}
                          onChange={(e) => setServiceStreet(e.target.value)}
                          placeholder="1420 Grand Ave"
                          className="rc-input"
                        />
                      </div>

                      <div className="rc-field">
                        <label htmlFor="booking-city" className="rc-field-label">
                          City
                        </label>
                        <input
                          id="booking-city"
                          type="text"
                          required
                          value={serviceCity}
                          onChange={(e) => setServiceCity(e.target.value)}
                          placeholder="Diamond Bar"
                          className="rc-input"
                        />
                      </div>

                      <div className="rc-field">
                        <label htmlFor="booking-zip" className="rc-field-label">
                          ZIP Code
                        </label>
                        <input
                          id="booking-zip"
                          type="text"
                          inputMode="numeric"
                          maxLength={5}
                          required
                          value={serviceZip}
                          onChange={(e) => {
                            const next = e.target.value.replace(/\D/g, '').slice(0, 5);
                            setServiceZip(next);
                          }}
                          placeholder="91765"
                          className="rc-input tabular"
                        />
                      </div>
                    </div>

                    {checkingZone && (
                      <p className="rc-zone-inline-status">Checking corridor distance for ZIP {cleanZip}...</p>
                    )}

                    {!checkingZone && activeMobileZone && (
                      <div
                        className={`rc-zone-inline-banner ${
                          activeMobileZone.inServiceArea ? 'is-valid' : 'is-out'
                        }`}
                      >
                        <div className="rc-zone-inline-copy">
                          <strong>
                            {activeMobileZone.city} (<span className="tabular">{activeMobileZone.zip}</span>)
                          </strong>{' '}
                          • <span className="tabular">{activeMobileZone.distanceMiles.toFixed(1)} mi</span> •{' '}
                          {activeMobileZone.inServiceArea ? (
                            <span className="tabular">${activeMobileZone.mobileTravelFee} Mobile Travel Fee</span>
                          ) : (
                            <span>Outside {config.maxMobileRadiusMiles || 35}-mile mobile range</span>
                          )}
                          <div className="rc-zone-inline-sub">{activeMobileZone.message}</div>
                        </div>

                        {!activeMobileZone.inServiceArea && (
                          <button
                            type="button"
                            className="rc-btn rc-btn-primary rc-btn-sm"
                            onClick={() => onModeChange('dropoff')}
                          >
                            Switch to 403 Willapa Ln Drop-Off ($0 travel fee)
                          </button>
                        )}
                      </div>
                    )}

                    <div className="rc-field">
                      <label htmlFor="booking-water-power" className="rc-field-label">
                        Water &amp; Power Access
                      </label>
                      <select
                        id="booking-water-power"
                        value={waterPowerAccess}
                        onChange={(e) =>
                          setWaterPowerAccess(
                            e.target.value as NonNullable<CreateBookingPayload['waterPowerAccess']>
                          )
                        }
                        className="rc-select"
                      >
                        <option value="driveway_available">Driveway spigot/outlet available</option>
                        <option value="self_contained_needed">Bring self-contained water &amp; power</option>
                        <option value="apartment_lot">Office / apartment parking lot</option>
                      </select>
                    </div>
                  </div>
                ) : (
                  <div className="rc-dropoff-panel">
                    <div className="rc-dropoff-panel-head">
                      <strong>403 Willapa Ln, Diamond Bar, CA 91765</strong>
                      <span className="rc-dropoff-badge tabular">$0 Travel Surcharge</span>
                    </div>
                    <p className="rc-dropoff-panel-note">
                      Pull up to the clean residential driveway bay at 403 Willapa Ln; arrival text sent 30
                      minutes prior.
                    </p>
                  </div>
                )}
              </fieldset>

              {/* Group 2: Vehicle & Specification */}
              <fieldset className="rc-order-group">
                <legend className="rc-order-legend">2. Vehicle &amp; Specification</legend>

                <div className="rc-field">
                  <label htmlFor="booking-vehicle-model" className="rc-field-label">
                    Vehicle Year, Make &amp; Model
                  </label>
                  <input
                    id="booking-vehicle-model"
                    type="text"
                    required
                    value={vehicleYearMakeModel}
                    onChange={(e) => setVehicleYearMakeModel(e.target.value)}
                    placeholder="2024 BMW M340i"
                    className="rc-input"
                  />
                </div>

                <div className="rc-field">
                  <span className="rc-field-label">Vehicle Footprint</span>
                  <div className="rc-footprint-grid">
                    {config.vehicleClasses.map((vc) => {
                      const active = vc.id === vehicleClass;
                      return (
                        <button
                          key={vc.id}
                          type="button"
                          onClick={() => onVehicleClassChange(vc.id)}
                          aria-pressed={active}
                          className={`rc-footprint-btn ${active ? 'is-selected' : ''}`}
                        >
                          <span className="rc-footprint-top">
                            <strong>{vc.label}</strong>
                            <span className="tabular">
                              {vc.priceDelta === 0 ? 'Base' : `+$${vc.priceDelta}`}
                            </span>
                          </span>
                          <span className="rc-footprint-examples">{vc.examples}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="rc-field">
                  <label htmlFor="booking-package" className="rc-field-label">
                    Detail Package
                  </label>
                  <select
                    id="booking-package"
                    value={selectedPackage?.id ?? ''}
                    onChange={(e) => onPackageChange(e.target.value)}
                    className="rc-select tabular"
                  >
                    {config.packages.map((pkg) => (
                      <option key={pkg.id} value={pkg.id}>
                        {pkg.name} — ${pkg.basePrice} ({formatDuration(pkg.durationMinutes)})
                      </option>
                    ))}
                  </select>
                  {selectedPackage?.recommendedMode === 'dropoff_preferred' && mode === 'mobile' && (
                    <div className="rc-bay-advisory">
                      <span>
                        {selectedPackage.name} recommends our shaded 403 Willapa Ln bay for controlled dust
                        &amp; curing.
                      </span>
                      <button
                        type="button"
                        className="rc-inline-btn"
                        onClick={() => onModeChange('dropoff')}
                      >
                        Switch to 403 Willapa Bay
                      </button>
                    </div>
                  )}
                </div>

                {config.addons.length > 0 && (
                  <div className="rc-field">
                    <span className="rc-field-label">Optional Add-Ons</span>
                    <div className="rc-addons-list">
                      {config.addons.map((addon) => {
                        const checked = selectedAddonIds.includes(addon.id);
                        return (
                          <label
                            key={addon.id}
                            className={`rc-addon-row ${checked ? 'is-checked' : ''}`}
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => toggleAddon(addon.id)}
                            />
                            <span className="rc-addon-body">
                              <span className="rc-addon-name">{addon.name}</span>
                              <span className="rc-addon-desc">{addon.description}</span>
                            </span>
                            <span className="rc-addon-price tabular">
                              +${addon.price}
                              <small>+{addon.extraMinutes}m</small>
                            </span>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                )}

                <div className="rc-field">
                  <label htmlFor="booking-condition-note" className="rc-field-label">
                    Vehicle Condition Note (Optional)
                  </label>
                  <textarea
                    id="booking-condition-note"
                    rows={2}
                    value={vehicleConditionNote}
                    onChange={(e) => setVehicleConditionNote(e.target.value)}
                    placeholder="Dog hair in rear bench, sap on hood"
                    className="rc-textarea"
                  />
                </div>
              </fieldset>

              {/* Group 3: Date & Live Slot Picker */}
              <fieldset className="rc-order-group">
                <legend className="rc-order-legend">3. Date &amp; Live Dispatch Window</legend>

                <div className="rc-slot-row">
                  <div className="rc-field rc-date-field">
                    <label htmlFor="booking-date" className="rc-field-label">
                      Appointment Date
                    </label>
                    <input
                      id="booking-date"
                      type="date"
                      min={todayDate}
                      required
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      className="rc-input tabular"
                    />
                  </div>

                  <div className="rc-field rc-slots-field">
                    <span className="rc-field-label">
                      Available Arrival Windows {loadingSlots ? '(Updating...)' : ''}
                    </span>
                    <div className="rc-slots-grid" role="radiogroup" aria-label="Time slots">
                      {slots.map((slot) => {
                        const isSelected = timeSlot === slot.time && slot.available;
                        return (
                          <button
                            key={slot.time}
                            type="button"
                            disabled={!slot.available}
                            aria-pressed={isSelected}
                            onClick={() => setTimeSlot(slot.time)}
                            className={`rc-slot-btn ${isSelected ? 'is-selected' : ''} ${
                              !slot.available ? 'is-booked' : ''
                            }`}
                          >
                            <span className="rc-slot-time tabular">{slot.label}</span>
                            <span className="rc-slot-note">
                              {slot.available ? slot.bayNote : 'Booked'}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </fieldset>

              {/* Group 4: Contact Info */}
              <fieldset className="rc-order-group">
                <legend className="rc-order-legend">4. Contact &amp; Arrival Alerts</legend>

                <div className="rc-contact-grid">
                  <div className="rc-field">
                    <label htmlFor="booking-name" className="rc-field-label">
                      Full Name
                    </label>
                    <input
                      id="booking-name"
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Jordan Alvarez"
                      className="rc-input"
                    />
                  </div>

                  <div className="rc-field">
                    <label htmlFor="booking-phone" className="rc-field-label">
                      Mobile Phone (Text Confirmation)
                    </label>
                    <input
                      id="booking-phone"
                      type="tel"
                      required
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder="(909) 555-0148"
                      className="rc-input tabular"
                    />
                  </div>

                  <div className="rc-field">
                    <label htmlFor="booking-email" className="rc-field-label">
                      Email (Optional Receipt Copy)
                    </label>
                    <input
                      id="booking-email"
                      type="email"
                      value={customerEmail}
                      onChange={(e) => setCustomerEmail(e.target.value)}
                      placeholder="jordan@example.com"
                      className="rc-input"
                    />
                  </div>
                </div>
              </fieldset>
            </div>

            {/* Sticky Build Sheet Summary (Right Column) */}
            <aside className="rc-booking-summary-col" aria-label="Build order summary">
              <div className="rc-build-sheet">
                <div className="rc-build-sheet-head">
                  <h3 className="rc-build-sheet-title">Detail Order Specification</h3>
                  <span className="rc-build-mode-tag">
                    {mode === 'dropoff' ? '403 Willapa Bay' : 'Mobile Dispatch'}
                  </span>
                </div>

                <dl className="rc-build-dl">
                  <div className="rc-build-row">
                    <dt>Destination</dt>
                    <dd>
                      {mode === 'dropoff'
                        ? '403 Willapa Ln, Diamond Bar, CA 91765'
                        : serviceStreet.trim()
                          ? `${serviceStreet.trim()}${serviceCity ? `, ${serviceCity}` : ''}${
                              cleanZip ? ` ${cleanZip}` : ''
                            }`
                          : 'Enter mobile street & ZIP'}
                    </dd>
                  </div>

                  <div className="rc-build-row">
                    <dt>Vehicle</dt>
                    <dd>
                      {vehicleYearMakeModel.trim() || 'Year / Make / Model pending'}
                      <span className="rc-build-sub">{selectedVehicleClass?.label}</span>
                    </dd>
                  </div>

                  <div className="rc-build-row">
                    <dt>Appointment</dt>
                    <dd className="tabular">
                      {date} • {selectedSlotObj ? selectedSlotObj.label : 'No slot selected'}
                    </dd>
                  </div>

                  <div className="rc-build-row">
                    <dt>Est. Duration</dt>
                    <dd className="tabular">{formatDuration(estimatedMinutes)}</dd>
                  </div>
                </dl>

                <div className="rc-build-lines">
                  <div className="rc-build-line">
                    <span>{selectedPackage?.name ?? 'Package'}</span>
                    <span className="tabular">${packageBase}</span>
                  </div>
                  <div className="rc-build-line">
                    <span>Footprint ({selectedVehicleClass?.label})</span>
                    <span className="tabular">
                      {vehicleDelta === 0 ? '$0' : `+$${vehicleDelta}`}
                    </span>
                  </div>
                  {selectedAddons.map((addon) => (
                    <div key={addon.id} className="rc-build-line">
                      <span>{addon.name}</span>
                      <span className="tabular">+${addon.price}</span>
                    </div>
                  ))}
                  <div className="rc-build-line rc-build-line-subtotal">
                    <span>Package Subtotal</span>
                    <span className="tabular">${subtotalPrice}</span>
                  </div>
                  <div className="rc-build-line">
                    <span>
                      {mode === 'dropoff'
                        ? '403 Willapa Bay Fee'
                        : activeMobileZone
                          ? `Mobile Travel (${activeMobileZone.distanceMiles.toFixed(1)} mi)`
                          : 'Mobile Travel Fee'}
                    </span>
                    <span className="tabular">
                      {mode === 'dropoff'
                        ? '$0'
                        : activeMobileZone
                          ? activeMobileZone.inServiceArea
                            ? `$${activeMobileZone.mobileTravelFee}`
                            : 'Out of Range'
                          : 'Enter 5-digit ZIP'}
                    </span>
                  </div>
                </div>

                <div className="rc-build-total-row">
                  <span>Total Estimate</span>
                  <strong className="rc-build-total-amount tabular">${totalPrice}</strong>
                </div>

                {errorMessage && (
                  <div className="rc-error-banner" role="alert">
                    {errorMessage}
                  </div>
                )}

                <button
                  type="submit"
                  className="rc-btn rc-btn-primary rc-btn-full"
                  disabled={submitting}
                >
                  {submitting ? 'Locking Time Slot...' : 'Confirm Detail Appointment'}
                </button>

                <p className="rc-build-footnote">
                  No upfront card charge required to reserve your slot. Arrival SMS dispatched 30 minutes
                  prior.
                </p>
              </div>
            </aside>
          </form>
        )}
      </div>
    </section>
  );
}
