import type { JSX } from 'react';
import type { FulfillmentMode, ShopConfig, VehicleClass } from '../types/detailing';
import { CheckMarkIcon, ClockIcon, HomeBayIcon, ShieldCoatIcon, VanRigIcon } from './Icons';
import '../styles/hero-ledger.css';

export interface ServiceLedgerProps {
  config: ShopConfig;
  selectedVehicleClass: VehicleClass;
  onSelectVehicleClass: (vc: VehicleClass) => void;
  selectedPackageId: string;
  onChoosePackage: (packageId: string, recommendedMode?: FulfillmentMode) => void;
}

function formatDuration(minutes: number): string {
  const hrs = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hrs === 0) return `${mins}m`;
  if (mins === 0) return `${hrs}h`;
  return `${hrs}h ${mins}m`;
}

export function ServiceLedger({
  config,
  selectedVehicleClass,
  onSelectVehicleClass,
  selectedPackageId,
  onChoosePackage,
}: ServiceLedgerProps): JSX.Element {
  const activeVehicle =
    config.vehicleClasses.find((vc) => vc.id === selectedVehicleClass) ?? config.vehicleClasses[0];

  const priceDelta = activeVehicle?.priceDelta ?? 0;
  const extraMinutes = activeVehicle?.extraMinutes ?? 0;

  return (
    <section id="packages" className="ledger-section">
      <div className="container">
        <div className="ledger-header">
          <div className="ledger-heading-col">
            <h2 className="ledger-title">Transparent specification by vehicle footprint.</h2>
            <p className="ledger-note">{config.ratesNote}</p>
          </div>

          <div
            className="footprint-selector"
            role="radiogroup"
            aria-label="Select vehicle footprint"
          >
            {config.vehicleClasses.map((vc) => {
              const isSelected = vc.id === selectedVehicleClass;
              return (
                <button
                  key={vc.id}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  className={`footprint-btn ${isSelected ? 'is-selected' : ''}`}
                  onClick={() => onSelectVehicleClass(vc.id)}
                >
                  <span className="footprint-top">
                    <span className="footprint-label">{vc.label}</span>
                    <span className="footprint-delta tabular">
                      {vc.priceDelta === 0 ? 'Base' : `+$${vc.priceDelta}`}
                    </span>
                  </span>
                  <span className="footprint-examples">{vc.examples}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="ledger-table" role="list" aria-label="Detailing service specifications">
          {config.packages.map((pkg) => {
            const totalPrice = pkg.basePrice + priceDelta;
            const totalMinutes = pkg.durationMinutes + extraMinutes;
            const isSelected = pkg.id === selectedPackageId;
            const isDropoffPreferred = pkg.recommendedMode === 'dropoff_preferred';
            const preferredMode: FulfillmentMode | undefined = isDropoffPreferred
              ? 'dropoff'
              : undefined;

            return (
              <article
                key={pkg.id}
                role="listitem"
                className={`ledger-row ${isSelected ? 'is-selected' : ''}`}
              >
                <div className="ledger-col-identity">
                  <h3 className="ledger-pkg-name">{pkg.name}</h3>
                  <p className="ledger-pkg-tagline">{pkg.tagline}</p>

                  <div
                    className={`ledger-mode-badge ${
                      isDropoffPreferred ? 'is-bay-preferred' : 'is-either'
                    }`}
                  >
                    {isDropoffPreferred ? <HomeBayIcon size={14} /> : <VanRigIcon size={14} />}
                    <span>
                      {isDropoffPreferred
                        ? 'Best at 403 Willapa Bay (Dust-Free Cure)'
                        : 'Mobile Van or 403 Willapa Bay'}
                    </span>
                  </div>

                  <div className="ledger-protection-note">
                    <ShieldCoatIcon size={14} />
                    <span>{pkg.protectionNote}</span>
                  </div>
                </div>

                <div className="ledger-col-protocol">
                  <div className="protocol-heading">Exterior Protocol</div>
                  <ul className="protocol-list">
                    {pkg.exteriorSpec.map((step) => (
                      <li key={step}>
                        <CheckMarkIcon size={14} />
                        <span>{step}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="ledger-col-protocol">
                  <div className="protocol-heading">Interior Protocol</div>
                  <ul className="protocol-list">
                    {pkg.interiorSpec.map((step) => (
                      <li key={step}>
                        <CheckMarkIcon size={14} />
                        <span>{step}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="ledger-col-pricing">
                  <div className="ledger-price-block">
                    <div className="ledger-price tabular">${totalPrice}</div>
                    <div className="ledger-duration tabular">
                      <ClockIcon size={14} />
                      <span>
                        {formatDuration(totalMinutes)} ({totalMinutes} min)
                      </span>
                    </div>
                    {priceDelta > 0 && activeVehicle ? (
                      <div className="ledger-breakdown tabular">
                        ${pkg.basePrice} base + ${priceDelta} {activeVehicle.label}
                      </div>
                    ) : (
                      <div className="ledger-breakdown tabular">
                        {activeVehicle?.label ?? 'Coupe / Sedan'} base rate
                      </div>
                    )}
                  </div>

                  <button
                    type="button"
                    className={isSelected ? 'btn-selected-spec' : 'btn-cobalt'}
                    onClick={() => onChoosePackage(pkg.id, preferredMode)}
                  >
                    <span>{isSelected ? 'Specification Selected' : 'Select Specification'}</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
