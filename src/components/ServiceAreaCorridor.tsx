import { useState } from 'react';
import type { FormEvent, JSX } from 'react';
import type { ShopConfig, ZoneCheckResult } from '../types/detailing';

export interface ServiceAreaCorridorProps {
  config: ShopConfig;
  zoneResult: ZoneCheckResult | null;
  onCheckZip: (zip: string) => void;
  onSelectDropoff: () => void;
}

interface CorridorNode {
  city: string;
  zip: string;
  x: number;
  y: number;
  labelDx: number;
  labelDy: number;
  anchor: 'start' | 'middle' | 'end';
  isHub?: boolean;
}

const CORRIDOR_NODES: CorridorNode[] = [
  { city: 'Diamond Bar (403 Willapa)', zip: '91765', x: 378, y: 180, labelDx: 0, labelDy: -16, anchor: 'middle', isHub: true },
  { city: 'Walnut', zip: '91789', x: 295, y: 148, labelDx: -12, labelDy: -8, anchor: 'end' },
  { city: 'Chino Hills', zip: '91709', x: 513, y: 191, labelDx: 0, labelDy: 22, anchor: 'middle' },
  { city: 'Rowland Heights', zip: '91748', x: 229, y: 208, labelDx: -12, labelDy: 14, anchor: 'end' },
  { city: 'Brea', zip: '92821', x: 238, y: 288, labelDx: -12, labelDy: 4, anchor: 'end' },
  { city: 'Pomona', zip: '91766', x: 485, y: 101, labelDx: 12, labelDy: 4, anchor: 'start' },
  { city: 'Yorba Linda', zip: '92886', x: 381, y: 328, labelDx: 12, labelDy: 4, anchor: 'start' },
  { city: 'Fullerton', zip: '92831', x: 196, y: 352, labelDx: -12, labelDy: 4, anchor: 'end' },
  { city: 'Hacienda Heights', zip: '91745', x: 126, y: 185, labelDx: 0, labelDy: -14, anchor: 'middle' },
  { city: 'West Covina', zip: '91790', x: 173, y: 83, labelDx: -12, labelDy: 4, anchor: 'end' },
  { city: 'Anaheim Hills', zip: '92807', x: 406, y: 374, labelDx: 12, labelDy: 4, anchor: 'start' },
];

function tierLabel(tier: ZoneCheckResult['tier']): string {
  switch (tier) {
    case 'home_zone':
      return 'Home Zone ($0 Travel)';
    case 'extended_zone':
      return 'Extended Zone (+$15)';
    case 'outer_zone':
      return 'Outer Zone (+$30)';
    case 'out_of_range':
      return 'Outside Mobile Radius';
  }
}

export function ServiceAreaCorridor({
  config,
  zoneResult,
  onCheckZip,
  onSelectDropoff,
}: ServiceAreaCorridorProps): JSX.Element {
  const [zipInput, setZipInput] = useState(zoneResult?.zip ?? '91765');

  const freeRadius = config.freeMobileRadiusMiles || 12;
  const extendedRadius = config.extendedMobileRadiusMiles || 22;
  const maxRadius = config.maxMobileRadiusMiles || 35;

  function handleZipSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    const cleaned = zipInput.replace(/\D/g, '').slice(0, 5);
    if (cleaned.length === 5) {
      onCheckZip(cleaned);
    }
  }

  function handleNodeSelect(node: CorridorNode): void {
    setZipInput(node.zip);
    onCheckZip(node.zip);
  }

  return (
    <section id="corridor" className="rc-section rc-corridor-section" aria-labelledby="corridor-heading">
      <div className="container">
        <div className="rc-section-head">
          <h2 id="corridor-heading" className="rc-section-title">
            Anchored in Diamond Bar along the 57 and 60 corridor.
          </h2>
          <p className="rc-section-lead">
            Select any corridor city node on the route map or enter your 5-digit ZIP code to calculate mobile
            dispatch distance from <span className="tabular">403 Willapa Ln (91765)</span>.
          </p>
        </div>

        <div className="rc-corridor-grid">
          {/* Custom Authored Architectural Route Diagram */}
          <div className="rc-corridor-map-card">
            <div className="rc-corridor-map-header">
              <span className="rc-corridor-map-title">57 / 60 Corridor Dispatch Radius</span>
              <span className="rc-corridor-map-coords tabular">33.9972° N, 117.8153° W</span>
            </div>

            <svg
              viewBox="0 0 640 450"
              className="rc-corridor-svg"
              role="img"
              aria-label="Interactive Diamond Bar SR-57 and SR-60 mobile detailing corridor map centered at 403 Willapa Ln, 91765"
            >
              <defs>
                <pattern id="corridorGrid" width="32" height="32" patternUnits="userSpaceOnUse">
                  <path d="M 32 0 L 0 0 0 32" fill="none" stroke="#D5DEE8" strokeWidth="0.75" />
                </pattern>
              </defs>

              {/* Base Blueprint Concrete Surface */}
              <rect x="0" y="0" width="640" height="450" fill="#F7F9FB" />
              <rect x="0" y="0" width="640" height="450" fill="url(#corridorGrid)" />

              {/* Concentric Dispatch Rings centered at 403 Willapa Ln (378, 180) */}
              <circle
                cx="378"
                cy="180"
                r="238"
                fill="none"
                stroke="#9AA9BC"
                strokeWidth="1.2"
                strokeDasharray="6 5"
              />
              <circle
                cx="378"
                cy="180"
                r="164"
                fill="rgba(10, 82, 184, 0.045)"
                stroke="#0A52B8"
                strokeWidth="1.6"
              />

              {/* Ring Labels */}
              <rect x="386" y="20" width="142" height="22" rx="4" fill="#ECEFF2" stroke="#C6D0DC" />
              <text x="457" y="35" textAnchor="middle" className="rc-svg-ring-label">
                {extendedRadius} MI EXTENDED RING
              </text>

              <rect x="386" y="54" width="138" height="22" rx="4" fill="#DCE8FA" stroke="#0A52B8" />
              <text x="455" y="69" textAnchor="middle" className="rc-svg-ring-label-cobalt">
                {freeRadius} MI $0 FREE ZONE
              </text>

              {/* Highway Corridors: SR-60, SR-57, I-10, SR-91 */}
              {/* I-10 East-West */}
              <path
                d="M 20 82 Q 210 68 380 86 T 620 76"
                fill="none"
                stroke="#B6C3D3"
                strokeWidth="2.5"
              />
              {/* SR-60 Pomona Freeway */}
              <path
                d="M 20 202 Q 180 198 378 180 T 620 184"
                fill="none"
                stroke="#7F92AA"
                strokeWidth="3.2"
              />
              {/* SR-57 Orange Freeway */}
              <path
                d="M 465 24 Q 405 120 378 180 Q 320 250 220 326 L 145 430"
                fill="none"
                stroke="#7F92AA"
                strokeWidth="3.2"
              />
              {/* SR-91 Riverside Freeway */}
              <path
                d="M 20 398 Q 250 385 415 376 T 620 342"
                fill="none"
                stroke="#B6C3D3"
                strokeWidth="2.5"
              />

              {/* Freeway Route Shields */}
              <g transform="translate(566, 171)">
                <rect width="38" height="20" rx="4" fill="#10161D" />
                <text x="19" y="14" textAnchor="middle" className="rc-svg-shield">
                  SR-60
                </text>
              </g>
              <g transform="translate(274, 246)">
                <rect width="38" height="20" rx="4" fill="#10161D" />
                <text x="19" y="14" textAnchor="middle" className="rc-svg-shield">
                  SR-57
                </text>
              </g>
              <g transform="translate(46, 68)">
                <rect width="34" height="18" rx="4" fill="#374659" />
                <text x="17" y="13" textAnchor="middle" className="rc-svg-shield">
                  I-10
                </text>
              </g>
              <g transform="translate(540, 344)">
                <rect width="38" height="18" rx="4" fill="#374659" />
                <text x="19" y="13" textAnchor="middle" className="rc-svg-shield">
                  SR-91
                </text>
              </g>

              {/* Radial Connector Lines from Hub to Active Node */}
              {CORRIDOR_NODES.filter((n) => !n.isHub && zoneResult?.zip === n.zip).map((node) => (
                <line
                  key={`line-${node.zip}`}
                  x1="378"
                  y1="180"
                  x2={node.x}
                  y2={node.y}
                  stroke="#0A52B8"
                  strokeWidth="2"
                  strokeDasharray="4 3"
                />
              ))}

              {/* Clickable City Nodes */}
              {CORRIDOR_NODES.map((node) => {
                const isSelected = zoneResult?.zip === node.zip;
                return (
                  <g
                    key={node.zip}
                    className={`rc-svg-node ${node.isHub ? 'is-hub' : ''} ${isSelected ? 'is-selected' : ''}`}
                    role="button"
                    tabIndex={0}
                    aria-label={`Check mobile zone for ${node.city}, ZIP ${node.zip}`}
                    onClick={() => handleNodeSelect(node)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        handleNodeSelect(node);
                      }
                    }}
                  >
                    {node.isHub ? (
                      <>
                        <circle cx={node.x} cy={node.y} r="13" fill="#DCE8FA" stroke="#0A52B8" strokeWidth="1.5" />
                        <circle cx={node.x} cy={node.y} r="6.5" fill="#0A52B8" stroke="#FFFFFF" strokeWidth="2" />
                      </>
                    ) : (
                      <>
                        <circle
                          cx={node.x}
                          cy={node.y}
                          r={isSelected ? 11 : 8}
                          fill={isSelected ? '#DCE8FA' : 'transparent'}
                        />
                        <circle
                          cx={node.x}
                          cy={node.y}
                          r={isSelected ? 6 : 4.8}
                          fill={isSelected ? '#0A52B8' : '#10161D'}
                          stroke="#FFFFFF"
                          strokeWidth="1.75"
                        />
                      </>
                    )}
                    <text
                      x={node.x + node.labelDx}
                      y={node.y + node.labelDy}
                      textAnchor={node.anchor}
                      className={`rc-svg-city-label ${node.isHub ? 'is-hub' : ''} ${isSelected ? 'is-selected' : ''}`}
                    >
                      {node.city}
                    </text>
                    <text
                      x={node.x + node.labelDx}
                      y={node.y + node.labelDy + 12}
                      textAnchor={node.anchor}
                      className="rc-svg-zip-label"
                    >
                      {node.zip}
                    </text>
                  </g>
                );
              })}
            </svg>

            <div className="rc-corridor-map-footer">
              <span>Click any city pin to run a live zone check</span>
              <span className="tabular">Hub: 91765</span>
            </div>
          </div>

          {/* Right Column: Live ZIP Checker, Zone Result, & Rate Table */}
          <div className="rc-corridor-panel">
            <form className="rc-zip-lookup-form" onSubmit={handleZipSubmit}>
              <label htmlFor="corridor-zip-input" className="rc-field-label">
                Check Your Service ZIP Code
              </label>
              <div className="rc-zip-lookup-row">
                <input
                  id="corridor-zip-input"
                  type="text"
                  inputMode="numeric"
                  maxLength={5}
                  value={zipInput}
                  onChange={(e) => {
                    const next = e.target.value.replace(/\D/g, '').slice(0, 5);
                    setZipInput(next);
                    if (next.length === 5) {
                      onCheckZip(next);
                    }
                  }}
                  placeholder="91765"
                  className="rc-input tabular"
                />
                <button type="submit" className="rc-btn rc-btn-secondary">
                  Check ZIP
                </button>
              </div>
            </form>

            {/* Instant Zone Result Feedback */}
            <div className="rc-zone-feedback" aria-live="polite">
              {zoneResult ? (
                <div className={`rc-zone-result-box rc-tier-${zoneResult.tier}`}>
                  <div className="rc-zone-result-top">
                    <strong className="rc-zone-city">
                      {zoneResult.city} <span className="tabular">({zoneResult.zip})</span>
                    </strong>
                    <span className="rc-zone-badge tabular">{tierLabel(zoneResult.tier)}</span>
                  </div>
                  <div className="rc-zone-metrics tabular">
                    <span>{zoneResult.distanceMiles.toFixed(1)} mi from 403 Willapa Ln</span>
                    <span>~{zoneResult.estimatedDriveMinutes} min drive</span>
                    <span>
                      Mobile Fee:{' '}
                      {zoneResult.inServiceArea ? `$${zoneResult.mobileTravelFee}` : 'Outside Mobile Area'}
                    </span>
                  </div>
                  <p className="rc-zone-message">{zoneResult.message}</p>
                  {!zoneResult.inServiceArea && (
                    <button
                      type="button"
                      className="rc-btn rc-btn-primary rc-btn-sm"
                      onClick={onSelectDropoff}
                    >
                      Book 403 Willapa Ln Drop-Off ($0 Travel)
                    </button>
                  )}
                </div>
              ) : (
                <div className="rc-zone-empty">
                  Click any city on the corridor map or enter a 5-digit ZIP above to confirm mobile travel fee
                  and drive distance.
                </div>
              )}
            </div>

            {/* Zone Table */}
            <div className="rc-zone-table-wrap">
              <table className="rc-zone-table">
                <thead>
                  <tr>
                    <th scope="col">Corridor Tier</th>
                    <th scope="col">Radius</th>
                    <th scope="col">Mobile Fee</th>
                    <th scope="col">Representative Cities</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>Home Zone</td>
                    <td className="tabular">0–{freeRadius} mi</td>
                    <td className="tabular">$0</td>
                    <td>
                      Diamond Bar, Walnut, Chino Hills, Rowland Heights, Pomona, Brea, Yorba Linda, Hacienda
                      Heights, West Covina, Fullerton, Anaheim Hills
                    </td>
                  </tr>
                  <tr>
                    <td>Extended Zone</td>
                    <td className="tabular">
                      {freeRadius}–{extendedRadius} mi
                    </td>
                    <td className="tabular">$15</td>
                    <td>San Dimas, Covina, La Habra, Placentia, Claremont, Chino, Ontario, Whittier</td>
                  </tr>
                  <tr>
                    <td>Outer Zone</td>
                    <td className="tabular">
                      {extendedRadius}–{maxRadius} mi
                    </td>
                    <td className="tabular">$30</td>
                    <td>Pasadena, Arcadia, Orange, North Irvine, West Corona, Rancho Cucamonga</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="rc-dropoff-reminder">
              <p className="rc-dropoff-reminder-text">
                Outside <span className="tabular">{maxRadius} miles</span> or booking paint correction / ceramic
                coating? Drive-in Drop-Off at{' '}
                <strong>403 Willapa Ln, Diamond Bar, CA 91765</strong> always carries a{' '}
                <strong className="tabular">$0</strong> travel surcharge.
              </p>
              <button type="button" className="rc-btn rc-btn-secondary rc-btn-sm" onClick={onSelectDropoff}>
                Switch To 403 Willapa Bay
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
