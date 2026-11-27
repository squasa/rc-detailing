import { useEffect, useState } from 'react';
import type { FormEvent, JSX } from 'react';
import { getBookingIcsUrl, updateBookingStatus, updateShopConfig } from '../api/client';
import type { BookingRecord, ShopConfig } from '../types/detailing';

export interface DispatchDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  config: ShopConfig;
  bookings: BookingRecord[];
  onRefreshBookings: () => Promise<void>;
  onConfigUpdated: (next: ShopConfig) => void;
}

type DrawerTab = 'queue' | 'settings';

const BOOKING_STATUSES: Array<{ value: BookingRecord['status']; label: string }> = [
  { value: 'confirmed', label: 'Confirmed' },
  { value: 'en_route', label: 'En Route' },
  { value: 'in_bay', label: 'In Bay' },
  { value: 'completed', label: 'Completed' },
  { value: 'cancelled', label: 'Cancelled' },
];

function CloseIcon(): JSX.Element {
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
      <path d="M18 6 6 18" />
      <path d="m6 6 12 12" />
    </svg>
  );
}

export function DispatchDrawer({
  isOpen,
  onClose,
  config,
  bookings,
  onRefreshBookings,
  onConfigUpdated,
}: DispatchDrawerProps): JSX.Element | null {
  const [activeTab, setActiveTab] = useState<DrawerTab>('queue');
  const [updatingBookingId, setUpdatingBookingId] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const [phoneInput, setPhoneInput] = useState(config.contactPhoneDisplay);
  const [instagramInput, setInstagramInput] = useState(config.instagramHandle);
  const [hoursInput, setHoursInput] = useState(config.dispatchHours);
  const [packagePrices, setPackagePrices] = useState<Record<string, number>>(() =>
    Object.fromEntries(config.packages.map((p) => [p.id, p.basePrice]))
  );

  const [savingSettings, setSavingSettings] = useState(false);
  const [drawerNotice, setDrawerNotice] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);

  // Sync settings inputs whenever config updates or drawer opens
  useEffect(() => {
    if (!isOpen) return;
    setPhoneInput(config.contactPhoneDisplay);
    setInstagramInput(config.instagramHandle);
    setHoursInput(config.dispatchHours);
    setPackagePrices(Object.fromEntries(config.packages.map((p) => [p.id, p.basePrice])));
    setDrawerNotice(null);
  }, [isOpen, config]);

  // Escape key closes and locks body scroll while open
  useEffect(() => {
    if (!isOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    function handleKeyDown(event: KeyboardEvent): void {
      if (event.key === 'Escape') {
        onClose();
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) {
    return null;
  }

  async function handleRefresh(): Promise<void> {
    setRefreshing(true);
    setDrawerNotice(null);
    try {
      await onRefreshBookings();
    } catch (err) {
      setDrawerNotice({
        kind: 'err',
        text: err instanceof Error ? err.message : 'Unable to refresh booking queue.',
      });
    } finally {
      setRefreshing(false);
    }
  }

  async function handleStatusChange(
    bookingId: string,
    nextStatus: BookingRecord['status']
  ): Promise<void> {
    setUpdatingBookingId(bookingId);
    setDrawerNotice(null);
    try {
      await updateBookingStatus(bookingId, nextStatus);
      await onRefreshBookings();
    } catch (err) {
      setDrawerNotice({
        kind: 'err',
        text: err instanceof Error ? err.message : 'Failed to update appointment status.',
      });
    } finally {
      setUpdatingBookingId(null);
    }
  }

  async function handleSaveSettings(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    setSavingSettings(true);
    setDrawerNotice(null);

    const updatedPackages = config.packages.map((pkg) => ({
      ...pkg,
      basePrice: Number.isFinite(packagePrices[pkg.id]) ? Math.max(0, packagePrices[pkg.id]) : pkg.basePrice,
    }));

    try {
      const updated = await updateShopConfig({
        contactPhoneDisplay: phoneInput.trim(),
        instagramHandle: instagramInput.trim(),
        dispatchHours: hoursInput.trim(),
        packages: updatedPackages,
      });
      onConfigUpdated(updated);
      setDrawerNotice({ kind: 'ok', text: 'Shop contact details and base package rates updated.' });
    } catch (err) {
      setDrawerNotice({
        kind: 'err',
        text: err instanceof Error ? err.message : 'Unable to save shop settings.',
      });
    } finally {
      setSavingSettings(false);
    }
  }

  return (
    <div className="rc-drawer-backdrop" onClick={onClose}>
      <div
        className="rc-drawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby="dispatch-drawer-title"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="rc-drawer-header">
          <div>
            <h2 id="dispatch-drawer-title" className="rc-drawer-title">
              Shop Owner Dispatch &amp; Rate Desk
            </h2>
            <p className="rc-drawer-sub">
              403 Willapa Ln Hub &amp; Mobile Van Queue
            </p>
          </div>
          <button
            type="button"
            className="rc-drawer-close"
            onClick={onClose}
            aria-label="Close Dispatch Desk"
          >
            <CloseIcon />
          </button>
        </header>

        <div className="rc-drawer-tabs" role="tablist" aria-label="Dispatch desk sections">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'queue'}
            className={`rc-drawer-tab ${activeTab === 'queue' ? 'is-active' : ''}`}
            onClick={() => setActiveTab('queue')}
          >
            Live Bookings Queue (<span className="tabular">{bookings.length}</span>)
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'settings'}
            className={`rc-drawer-tab ${activeTab === 'settings' ? 'is-active' : ''}`}
            onClick={() => setActiveTab('settings')}
          >
            Shop Contact &amp; Rate Settings
          </button>
        </div>

        <div className="rc-drawer-body">
          {drawerNotice && (
            <div
              className={`rc-drawer-notice ${
                drawerNotice.kind === 'ok' ? 'is-success' : 'is-error'
              }`}
              role="status"
            >
              {drawerNotice.text}
            </div>
          )}

          {activeTab === 'queue' ? (
            <div className="rc-queue-panel">
              <div className="rc-queue-toolbar">
                <span className="rc-queue-count tabular">
                  {bookings.length} {bookings.length === 1 ? 'appointment' : 'appointments'} logged
                </span>
                <button
                  type="button"
                  className="rc-btn rc-btn-secondary rc-btn-sm"
                  onClick={() => void handleRefresh()}
                  disabled={refreshing}
                >
                  {refreshing ? 'Refreshing...' : 'Refresh Queue'}
                </button>
              </div>

              {bookings.length === 0 ? (
                <div className="rc-queue-empty">
                  <p>
                    No active bookings in the dispatch ledger yet. Submit an order on the booking sheet to
                    test mobile travel calculation, bay slot locking, and live status updates.
                  </p>
                </div>
              ) : (
                <ul className="rc-queue-list">
                  {bookings.map((booking) => {
                    const pkgName =
                      config.packages.find((p) => p.id === booking.packageId)?.name ??
                      booking.packageId;
                    const isUpdating = updatingBookingId === booking.id;

                    return (
                      <li key={booking.id} className="rc-queue-item">
                        <div className="rc-queue-item-head">
                          <div>
                            <strong className="rc-code-chip tabular">
                              {booking.confirmationCode}
                            </strong>
                            <span className="rc-queue-mode-badge">
                              {booking.mode === 'dropoff' ? '403 Willapa Bay' : 'Mobile Rig'}
                            </span>
                          </div>
                          <strong className="rc-queue-price tabular">${booking.totalPrice}</strong>
                        </div>

                        <div className="rc-queue-item-meta">
                          <div>
                            <strong>{booking.customerName}</strong> •{' '}
                            <span className="tabular">{booking.customerPhone}</span>
                          </div>
                          <div>
                            {booking.vehicleYearMakeModel} — {pkgName}
                          </div>
                          <div className="tabular">
                            {booking.date} at {booking.timeSlot} • {booking.resolvedLocation}
                          </div>
                        </div>

                        <div className="rc-queue-item-controls">
                          <label className="rc-status-select-wrap">
                            <span className="rc-status-label">Status</span>
                            <select
                              value={booking.status}
                              disabled={isUpdating}
                              onChange={(e) =>
                                void handleStatusChange(
                                  booking.id,
                                  e.target.value as BookingRecord['status']
                                )
                              }
                              className="rc-select rc-select-sm"
                            >
                              {BOOKING_STATUSES.map((st) => (
                                <option key={st.value} value={st.value}>
                                  {st.label}
                                </option>
                              ))}
                            </select>
                          </label>

                          <a
                            href={getBookingIcsUrl(booking.confirmationCode)}
                            download={`${booking.confirmationCode}.ics`}
                            className="rc-inline-link"
                          >
                            Download .ics
                          </a>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          ) : (
            <form className="rc-settings-form" onSubmit={(e) => void handleSaveSettings(e)}>
              <div className="rc-field">
                <label htmlFor="dispatch-phone" className="rc-field-label">
                  Dispatch Phone Display
                </label>
                <input
                  id="dispatch-phone"
                  type="text"
                  value={phoneInput}
                  onChange={(e) => setPhoneInput(e.target.value)}
                  className="rc-input tabular"
                />
              </div>

              <div className="rc-field">
                <label htmlFor="dispatch-instagram" className="rc-field-label">
                  Instagram Handle
                </label>
                <input
                  id="dispatch-instagram"
                  type="text"
                  value={instagramInput}
                  onChange={(e) => setInstagramInput(e.target.value)}
                  className="rc-input"
                />
              </div>

              <div className="rc-field">
                <label htmlFor="dispatch-hours" className="rc-field-label">
                  Dispatch Hours
                </label>
                <input
                  id="dispatch-hours"
                  type="text"
                  value={hoursInput}
                  onChange={(e) => setHoursInput(e.target.value)}
                  className="rc-input tabular"
                />
              </div>

              <div className="rc-settings-rates">
                <h3 className="rc-settings-subhead">Package Base Rates (Sedan Starting Price)</h3>
                <div className="rc-settings-rate-list">
                  {config.packages.map((pkg) => (
                    <label key={pkg.id} className="rc-rate-row">
                      <span>{pkg.name}</span>
                      <div className="rc-rate-input-wrap">
                        <span aria-hidden="true">$</span>
                        <input
                          type="number"
                          min={0}
                          step={5}
                          value={packagePrices[pkg.id] ?? pkg.basePrice}
                          onChange={(e) => {
                            const val = Number(e.target.value);
                            setPackagePrices((prev) => ({
                              ...prev,
                              [pkg.id]: Number.isNaN(val) ? 0 : val,
                            }));
                          }}
                          className="rc-input rc-rate-input tabular"
                        />
                      </div>
                    </label>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                className="rc-btn rc-btn-primary rc-btn-full"
                disabled={savingSettings}
              >
                {savingSettings ? 'Saving Settings...' : 'Save Contact & Rate Settings'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
