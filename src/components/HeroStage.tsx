import { useRef, useState } from 'react';
import type { FormEvent, JSX, PointerEvent } from 'react';
import type { FulfillmentMode, ShopConfig, ZoneCheckResult } from '../types/detailing';
import {
  ArrowUpRightIcon,
  CheckMarkIcon,
  ClockIcon,
  HomeBayIcon,
  PinIcon,
  ShieldCoatIcon,
  SlidersIcon,
  SparkLampIcon,
  VanRigIcon,
  WaterDropIcon,
} from './Icons';
import '../styles/hero-ledger.css';

export interface HeroStageProps {
  config: ShopConfig;
  activeMode: FulfillmentMode;
  onSelectMode: (mode: FulfillmentMode) => void;
  zoneResult: ZoneCheckResult | null;
  zipInput: string;
  onZipChange: (zip: string) => void;
  onCheckZip: (zip: string) => void;
  zoneLoading: boolean;
  onStartBooking: (mode: FulfillmentMode, packageId?: string) => void;
}

const LOCAL_ZIP_CHIPS = [
  { zip: '91765', label: 'Diamond Bar' },
  { zip: '91789', label: 'Walnut' },
  { zip: '91709', label: 'Chino Hills' },
  { zip: '92821', label: 'Brea' },
  { zip: '91748', label: 'Rowland Heights' },
];

export function HeroStage({
  config,
  activeMode,
  onSelectMode,
  zoneResult,
  zipInput,
  onZipChange,
  onCheckZip,
  zoneLoading,
  onStartBooking,
}: HeroStageProps): JSX.Element {
  const [splitPercent, setSplitPercent] = useState<number>(52);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const stageRef = useRef<HTMLDivElement | null>(null);

  const updateSplitFromClientX = (clientX: number): void => {
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0) return;
    const pct = ((clientX - rect.left) / rect.width) * 100;
    const clamped = Math.min(95, Math.max(5, pct));
    setSplitPercent(clamped);
  };

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>): void => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDragging(true);
    updateSplitFromClientX(e.clientX);
  };

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>): void => {
    if (!isDragging) return;
    updateSplitFromClientX(e.clientX);
  };

  const handlePointerEnd = (e: PointerEvent<HTMLDivElement>): void => {
    if (!isDragging) return;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    setIsDragging(false);
  };

  const handleZipSubmit = (e: FormEvent<HTMLFormElement>): void => {
    e.preventDefault();
    const cleaned = zipInput.replace(/\D/g, '').slice(0, 5);
    if (cleaned.length === 5) {
      onCheckZip(cleaned);
    }
  };

  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    config.homeBayAddress || '403 Willapa Ln, Diamond Bar, CA 91765'
  )}`;

  const latFormatted = `${Math.abs(config.homeBayLat || 33.9972).toFixed(4)}° N`;
  const lngFormatted = `${Math.abs(config.homeBayLng || 117.8153).toFixed(4)}° W`;

  return (
    <section id="top" className="hero-stage hero-orchestrated">
      <div className="container hero-grid">
        <div className="hero-copy-col">
          <h1 className="hero-title">
            Spot-free mobile detailing at your curb, or inside our Diamond Bar bay.
          </h1>

          <p className="hero-lead">
            RC Detailing operates two identical-spec stations out of Diamond Bar: a self-contained
            deionized water and quiet-power van dispatched straight to your driveway or office, or
            direct drop-off inside our shaded residential bay at{' '}
            <strong>{config.homeBayAddress || '403 Willapa Ln, Diamond Bar, CA 91765'}</strong>.
          </p>

          <div className="fulfillment-console" aria-label="Choose detailing location">
            <div className="console-tabs" role="tablist" aria-label="Service delivery options">
              <button
                type="button"
                role="tab"
                id="tab-mobile"
                aria-selected={activeMode === 'mobile'}
                aria-controls="panel-mobile"
                className={`console-tab ${activeMode === 'mobile' ? 'is-active' : ''}`}
                onClick={() => onSelectMode('mobile')}
              >
                <VanRigIcon size={17} />
                <span>1. Mobile Rig Comes To You</span>
              </button>

              <button
                type="button"
                role="tab"
                id="tab-dropoff"
                aria-selected={activeMode === 'dropoff'}
                aria-controls="panel-dropoff"
                className={`console-tab ${activeMode === 'dropoff' ? 'is-active' : ''}`}
                onClick={() => onSelectMode('dropoff')}
              >
                <HomeBayIcon size={17} />
                <span>2. Drive To 403 Willapa Ln</span>
              </button>
            </div>

            {activeMode === 'mobile' ? (
              <div
                id="panel-mobile"
                role="tabpanel"
                aria-labelledby="tab-mobile"
                className="console-body"
              >
                <form className="zip-check-form" onSubmit={handleZipSubmit}>
                  <label htmlFor="hero-zip-input" className="sr-only">
                    5-digit service ZIP code
                  </label>
                  <div className="zip-input-wrap">
                    <PinIcon size={16} className="zip-input-icon" />
                    <input
                      id="hero-zip-input"
                      type="text"
                      inputMode="numeric"
                      autoComplete="postal-code"
                      maxLength={5}
                      className="zip-input tabular"
                      placeholder="Enter 5-digit ZIP (e.g. 91765)"
                      value={zipInput}
                      onChange={(e) => onZipChange(e.target.value.replace(/\D/g, '').slice(0, 5))}
                    />
                  </div>
                  <button
                    type="submit"
                    className="btn-secondary zip-check-btn"
                    disabled={zoneLoading || zipInput.replace(/\D/g, '').length < 5}
                  >
                    {zoneLoading ? 'Checking...' : 'Check My ZIP'}
                  </button>
                </form>

                <div className="zip-chip-row" aria-label="Quick local ZIP codes">
                  {LOCAL_ZIP_CHIPS.map((chip) => {
                    const isSelected = zipInput === chip.zip || zoneResult?.zip === chip.zip;
                    return (
                      <button
                        key={chip.zip}
                        type="button"
                        className={`zip-chip tabular ${isSelected ? 'is-active' : ''}`}
                        onClick={() => {
                          onZipChange(chip.zip);
                          onCheckZip(chip.zip);
                        }}
                      >
                        <span className="zip-chip-code">{chip.zip}</span>
                        <span className="zip-chip-city">{chip.label}</span>
                      </button>
                    );
                  })}
                </div>

                {zoneResult ? (
                  <div
                    className={`zone-readout ${
                      zoneResult.inServiceArea ? 'is-in-zone' : 'is-out-zone'
                    }`}
                    aria-live="polite"
                  >
                    <div className="zone-readout-top">
                      <span className="zone-city">
                        {zoneResult.city} · <span className="tabular">{zoneResult.zip}</span>
                      </span>
                      <span
                        className={`zone-status-tag tabular ${
                          zoneResult.mobileTravelFee === 0 && zoneResult.inServiceArea
                            ? 'is-free'
                            : zoneResult.inServiceArea
                              ? 'is-extended'
                              : 'is-outside'
                        }`}
                      >
                        {zoneResult.inServiceArea
                          ? zoneResult.mobileTravelFee === 0
                            ? '$0 travel fee'
                            : `$${zoneResult.mobileTravelFee} travel fee`
                          : 'Outside mobile range'}
                      </span>
                    </div>

                    <div className="zone-metrics tabular">
                      <span>{zoneResult.distanceMiles.toFixed(1)} mi from 403 Willapa Ln</span>
                      <span>~{zoneResult.estimatedDriveMinutes} min rig transit</span>
                      <span>Onboard 000 TDS DI water &amp; quiet power</span>
                    </div>

                    <p className="zone-message">{zoneResult.message}</p>
                  </div>
                ) : (
                  <div className="zone-readout is-idle">
                    <div className="zone-metrics tabular">
                      <span>
                        $0 travel within {config.freeMobileRadiusMiles || 12} mi of 403 Willapa Ln
                      </span>
                      <span>Onboard spot-free DI water + quiet power</span>
                    </div>
                  </div>
                )}

                <div className="console-footer">
                  <button
                    type="button"
                    className="btn-cobalt console-primary-btn"
                    onClick={() => onStartBooking('mobile')}
                  >
                    <VanRigIcon size={17} />
                    <span>Book Mobile Van</span>
                  </button>
                  <span className="console-hours tabular">{config.dispatchHours}</span>
                </div>
              </div>
            ) : (
              <div
                id="panel-dropoff"
                role="tabpanel"
                aria-labelledby="tab-dropoff"
                className="console-body"
              >
                <div className="bay-spec-sheet">
                  <div className="bay-spec-head">
                    <div>
                      <div className="bay-address">
                        {config.homeBayAddress || '403 Willapa Ln, Diamond Bar, CA 91765'}
                      </div>
                      <div className="bay-coords font-mono tabular">
                        {latFormatted}, {lngFormatted} · Off 57 &amp; 60 Freeway Corridor
                      </div>
                    </div>
                    <span className="zone-status-tag is-free tabular">$0 travel fee</span>
                  </div>

                  <ul className="bay-spec-list">
                    <li>
                      <CheckMarkIcon size={15} />
                      <span>
                        Wind- and dust-shielded residential garage curing for ceramic coatings &amp;
                        multi-stage polish
                      </span>
                    </li>
                    <li>
                      <CheckMarkIcon size={15} />
                      <span>
                        Ideal for condo/apartment drivers or tight HOA streets where mobile work is
                        restricted
                      </span>
                    </li>
                    <li>
                      <ClockIcon size={15} />
                      <span className="tabular">{config.dispatchHours} · Key-drop ready</span>
                    </li>
                  </ul>

                  <div className="bay-link-row">
                    <a
                      href={mapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="bay-maps-link"
                    >
                      <PinIcon size={15} />
                      <span>Open 403 Willapa Ln Route in Google Maps</span>
                      <ArrowUpRightIcon size={14} />
                    </a>
                  </div>
                </div>

                <div className="console-footer">
                  <button
                    type="button"
                    className="btn-cobalt console-primary-btn"
                    onClick={() => onStartBooking('dropoff')}
                  >
                    <HomeBayIcon size={17} />
                    <span>Reserve 403 Willapa Bay</span>
                  </button>
                  <span className="console-hours tabular">$0 travel fee always</span>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="hero-media-col">
          <div className="wiper-card">
            <div
              ref={stageRef}
              className={`wiper-stage ${isDragging ? 'is-dragging' : ''}`}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerEnd}
              onPointerCancel={handlePointerEnd}
            >
              <img
                src="/images/exterior-after.png"
                alt="Mirror-corrected and ceramic sealed clearcoat finish"
                className="wiper-img wiper-img-after"
                draggable={false}
              />

              <img
                src="/images/exterior-before.png"
                alt="Road film and wash swirls prior to paint correction"
                className="wiper-img wiper-img-before"
                style={{ clipPath: `inset(0 ${100 - splitPercent}% 0 0)` }}
                draggable={false}
              />

              <div
                className="wiper-divider"
                style={{ left: `${splitPercent}%` }}
                aria-hidden="true"
              >
                <div className="wiper-handle">
                  <SlidersIcon size={15} />
                </div>
              </div>

              <div className="wiper-label wiper-label-left">Road Film &amp; Wash Swirls</div>
              <div className="wiper-label wiper-label-right">Corrected &amp; Ceramic Sealed</div>
            </div>

            <div className="wiper-scrub-bar">
              <span className="wiper-scrub-caption font-mono tabular">
                50/50 TAPE SPLIT · {Math.round(splitPercent)}%
              </span>
              <input
                type="range"
                min={5}
                max={95}
                value={Math.round(splitPercent)}
                onChange={(e) => setSplitPercent(Number(e.target.value))}
                aria-label="Compare before and after detailing"
                className="wiper-range-input"
              />
            </div>

            <div className="hero-spec-strip">
              <div className="spec-strip-item">
                <WaterDropIcon size={15} />
                <span className="tabular">0 PPM Deionized Rinse</span>
              </div>
              <div className="spec-strip-item">
                <ShieldCoatIcon size={15} />
                <span>pH-Neutral Contact Wash</span>
              </div>
              <div className="spec-strip-item">
                <SparkLampIcon size={15} />
                <span className="tabular">403 Willapa Ln Base</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
