import type { JSX } from 'react';
import type { FulfillmentMode, ShopConfig } from '../types/detailing';

export interface DualModeSectionProps {
  config: ShopConfig;
  activeMode: FulfillmentMode;
  onSelectMode: (mode: FulfillmentMode) => void;
  onJumpToBooking: (mode: FulfillmentMode) => void;
}

const GOOGLE_MAPS_403_URL =
  'https://www.google.com/maps/search/?api=1&query=403+Willapa+Ln,+Diamond+Bar,+CA+91765';
const APPLE_MAPS_403_URL =
  'https://maps.apple.com/?address=403+Willapa+Ln,+Diamond+Bar,+CA+91765';

function RigIcon(): JSX.Element {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M3 16V8a2 2 0 0 1 2-2h9l4 4h2a1 1 0 0 1 1 1v5" />
      <path d="M3 16h18" />
      <circle cx="7.5" cy="17.5" r="2" />
      <circle cx="17.5" cy="17.5" r="2" />
      <path d="M13 6v4h5" />
    </svg>
  );
}

function BayPinIcon(): JSX.Element {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M3 10.5 12 4l9 6.5" />
      <path d="M5 9.5V20h14V9.5" />
      <path d="M9 20v-6h6v6" />
    </svg>
  );
}

function ExternalRouteIcon(): JSX.Element {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M14 4h6v6" />
      <path d="M10 14 20 4" />
      <path d="M19 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h5" />
    </svg>
  );
}

export function DualModeSection({
  config,
  activeMode,
  onSelectMode,
  onJumpToBooking,
}: DualModeSectionProps): JSX.Element {
  const freeRadius = config.freeMobileRadiusMiles || 12;
  const extendedRadius = config.extendedMobileRadiusMiles || 22;
  const maxRadius = config.maxMobileRadiusMiles || 35;
  const homeLat = (config.homeBayLat || 33.9972).toFixed(4);
  const homeLng = Math.abs(config.homeBayLng || -117.8153).toFixed(4);

  return (
    <section id="fulfillment" className="rc-section rc-dual-section" aria-labelledby="dual-mode-heading">
      <div className="container">
        <div className="rc-section-head">
          <h2 id="dual-mode-heading" className="rc-section-title">
            Two ways to get detailed: our rig at your curb, or your keys at 403 Willapa Ln.
          </h2>
          <p className="rc-section-lead">
            {config.ratesNote ||
              'Every package carries the same chemistry, microfiber discipline, and paint-safe process in either mode.'}
          </p>
        </div>

        <div className="rc-dual-ledger" role="region" aria-label="Service fulfillment options">
          {/* Option A — Mobile Rig */}
          <article
            className={`rc-ledger-col ${activeMode === 'mobile' ? 'is-active' : ''}`}
          >
            <div className="rc-ledger-col-head">
              <div className="rc-ledger-col-title-row">
                <span className="rc-ledger-icon" aria-hidden="true">
                  <RigIcon />
                </span>
                <h3 className="rc-ledger-title">Option A — Mobile Rig Comes To You</h3>
              </div>
              <button
                type="button"
                className={`rc-mode-pill ${activeMode === 'mobile' ? 'is-selected' : ''}`}
                onClick={() => onSelectMode('mobile')}
                aria-pressed={activeMode === 'mobile'}
              >
                {activeMode === 'mobile' ? 'Active Mode' : 'Select Mobile'}
              </button>
            </div>

            <div className="rc-ledger-specs">
              <p className="rc-ledger-summary">
                Self-contained 100-gallon <span className="tabular">0 PPM</span> deionized water tank + quiet
                inverter power; driveway, office park, or residential street.
              </p>

              <dl className="rc-spec-list">
                <div className="rc-spec-row">
                  <dt>Water &amp; Power</dt>
                  <dd>
                    <span className="tabular">100-gal 0 PPM</span> DI water + onboard quiet inverter
                  </dd>
                </div>
                <div className="rc-spec-row">
                  <dt>Setup Footprint</dt>
                  <dd>Driveway, office park, or residential street</dd>
                </div>
                <div className="rc-spec-row">
                  <dt>Travel Fee</dt>
                  <dd className="tabular">
                    $0 within {freeRadius} mi of Diamond Bar ($15 extended {freeRadius}–{extendedRadius} mi, $30
                    outer {extendedRadius}–{maxRadius} mi)
                  </dd>
                </div>
                <div className="rc-spec-row">
                  <dt>Best For</dt>
                  <dd>Maintenance resets, interior decontamination, and convenient home or work visits</dd>
                </div>
              </dl>
            </div>

            <div className="rc-ledger-actions">
              <button
                type="button"
                className="rc-btn rc-btn-primary"
                onClick={() => {
                  onSelectMode('mobile');
                  onJumpToBooking('mobile');
                }}
              >
                Book Mobile Dispatch
              </button>
              <span className="rc-ledger-meta tabular">
                Dispatched {config.dispatchHours || 'Mon–Sun 8:00 AM – 6:30 PM'}
              </span>
            </div>
          </article>

          {/* Option B — 403 Willapa Ln Bay */}
          <article
            className={`rc-ledger-col ${activeMode === 'dropoff' ? 'is-active' : ''}`}
          >
            <div className="rc-ledger-col-head">
              <div className="rc-ledger-col-title-row">
                <span className="rc-ledger-icon" aria-hidden="true">
                  <BayPinIcon />
                </span>
                <h3 className="rc-ledger-title">
                  Option B — Drive-In Bay at 403 Willapa Ln, Diamond Bar, CA 91765
                </h3>
              </div>
              <button
                type="button"
                className={`rc-mode-pill ${activeMode === 'dropoff' ? 'is-selected' : ''}`}
                onClick={() => onSelectMode('dropoff')}
                aria-pressed={activeMode === 'dropoff'}
              >
                {activeMode === 'dropoff' ? 'Active Mode' : 'Select Bay'}
              </button>
            </div>

            <div className="rc-bay-preview">
              <img
                src="/images/home-bay-403.png"
                alt="Shaded home detail bay at 403 Willapa Ln, Diamond Bar, CA 91765"
                className="rc-bay-preview-img"
                loading="lazy"
              />
              <div className="rc-bay-preview-bar">
                <span className="rc-bay-address-tag">403 Willapa Ln, Diamond Bar, CA 91765</span>
                <span className="rc-bay-coords tabular">
                  {homeLat}° N, {homeLng}° W
                </span>
              </div>
            </div>

            <div className="rc-ledger-specs">
              <p className="rc-ledger-summary">
                Pull straight into our shaded home detail bay off the SR-57 / SR-60 junction; controlled shade
                &amp; dust protection required for multi-stage polishing and 2–5 year ceramic coatings.
              </p>

              <dl className="rc-spec-list">
                <div className="rc-spec-row">
                  <dt>Bay Access</dt>
                  <dd>Drive-in shaded residential detail bay off SR-57 / SR-60</dd>
                </div>
                <div className="rc-spec-row">
                  <dt>Surface Control</dt>
                  <dd>UV shade &amp; dust shielding for paint correction &amp; 2–5 yr ceramics</dd>
                </div>
                <div className="rc-spec-row">
                  <dt>Travel Fee</dt>
                  <dd className="tabular">$0 travel fee regardless of where you drive from</dd>
                </div>
                <div className="rc-spec-row">
                  <dt>Directions</dt>
                  <dd className="rc-route-links">
                    <a
                      href={GOOGLE_MAPS_403_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rc-inline-link"
                    >
                      Google Maps <ExternalRouteIcon />
                    </a>
                    <a
                      href={APPLE_MAPS_403_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rc-inline-link"
                    >
                      Apple Maps <ExternalRouteIcon />
                    </a>
                  </dd>
                </div>
              </dl>
            </div>

            <div className="rc-ledger-actions">
              <button
                type="button"
                className="rc-btn rc-btn-primary"
                onClick={() => {
                  onSelectMode('dropoff');
                  onJumpToBooking('dropoff');
                }}
              >
                Book 403 Willapa Bay
              </button>
              <span className="rc-ledger-meta tabular">$0 Travel Surcharge</span>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
