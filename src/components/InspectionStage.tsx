import { useState } from 'react';
import type { JSX } from 'react';
import type { FulfillmentMode } from '../types/detailing';
import {
  CheckMarkIcon,
  HomeBayIcon,
  ShieldCoatIcon,
  SparkLampIcon,
  VanRigIcon,
  WaterDropIcon,
} from './Icons';
import '../styles/hero-ledger.css';

export interface InspectionStageProps {
  onSelectPackageForBooking: (packageId: string, preferredMode?: FulfillmentMode) => void;
}

type InspectionView = 'cabin' | 'bay';

export function InspectionStage({
  onSelectPackageForBooking,
}: InspectionStageProps): JSX.Element {
  const [activeView, setActiveView] = useState<InspectionView>('cabin');

  return (
    <section id="inspection" className="inspection-stage">
      <div className="container inspection-inner">
        <div className="inspection-header">
          <h2 className="inspection-title">
            Inspected under Scangrip lamps, never hidden under silicone glaze.
          </h2>
          <p className="inspection-sub">
            California sun and hard tap water expose shortcuts fast. Every detail is verified under
            color-matched CRI inspection lighting with zero-residue OEM chemistry.
          </p>
        </div>

        <div className="inspection-toggle" role="tablist" aria-label="Inspection view selector">
          <button
            type="button"
            role="tab"
            id="inspect-tab-cabin"
            aria-selected={activeView === 'cabin'}
            aria-controls="inspect-panel"
            className={`inspect-tab ${activeView === 'cabin' ? 'is-active' : ''}`}
            onClick={() => setActiveView('cabin')}
          >
            <SparkLampIcon size={16} />
            <span>Cabin &amp; Leather Extraction</span>
          </button>

          <button
            type="button"
            role="tab"
            id="inspect-tab-bay"
            aria-selected={activeView === 'bay'}
            aria-controls="inspect-panel"
            className={`inspect-tab ${activeView === 'bay' ? 'is-active' : ''}`}
            onClick={() => setActiveView('bay')}
          >
            <HomeBayIcon size={16} />
            <span>403 Willapa Ln Shaded Curing Bay</span>
          </button>
        </div>

        <div
          id="inspect-panel"
          role="tabpanel"
          aria-labelledby={activeView === 'cabin' ? 'inspect-tab-cabin' : 'inspect-tab-bay'}
          className="inspection-grid"
        >
          <figure className="inspection-frame">
            {activeView === 'cabin' ? (
              <img
                src="/images/interior-cockpit.png"
                alt="Extracted matte OEM leather interior cockpit and clean stitched console"
                className="inspection-photo"
              />
            ) : (
              <img
                src="/images/home-bay-403.png"
                alt="Shaded 403 Willapa Ln Diamond Bar garage detail bay with inspection lighting"
                className="inspection-photo"
              />
            )}
            <figcaption className="inspection-caption tabular">
              {activeView === 'cabin' ? (
                <>
                  <span>OEM Matte Finish · Zero Silicone Dressing</span>
                  <span className="font-mono">pH 7.0 FOAM + 212°F STEAM</span>
                </>
              ) : (
                <>
                  <span>403 Willapa Ln, Diamond Bar · Enclosed Bay</span>
                  <span className="font-mono">000 TDS DI WATER · DUST-SHIELDED</span>
                </>
              )}
            </figcaption>
          </figure>

          <div className="inspection-specs">
            <article className="spec-block">
              <div className="spec-block-head">
                <WaterDropIcon size={18} className="spec-icon" />
                <h3>Dual-Bed Deionized Water (000 TDS)</h3>
              </div>
              <p>
                Diamond Bar tap water runs <span className="tabular">350+ PPM</span> dissolved
                minerals. Both the mobile rig and our 403 Willapa Ln bay filter every rinse through
                dual-bed DI resin down to <span className="tabular">000 TDS</span> so jet-black
                clearcoat dries spot-free even in midday Southern California sun.
              </p>
            </article>

            <article className="spec-block">
              <div className="spec-block-head">
                <ShieldCoatIcon size={18} className="spec-icon" />
                <h3>Matte OEM Leather &amp; Fabric Extraction</h3>
              </div>
              <p>
                We never coat steering wheels or stitched dash pads in shiny silicone oil.
                Perforated bolsters and carpets receive dry-vapor sanitation, pH-neutral foaming
                agitation, hot-water extraction, and a breathable factory-matte UV shield.
              </p>
            </article>

            <article className="spec-block">
              <div className="spec-block-head">
                <HomeBayIcon size={18} className="spec-icon" />
                <h3>403 Willapa Ln Bay vs. Driveway Service</h3>
              </div>
              <ul className="bay-vs-list">
                <li>
                  <CheckMarkIcon size={15} />
                  <span>
                    <strong>Choose 403 Willapa Ln Bay</strong> for 1-step/2-step paint correction,
                    ceramic coatings needing calm flash-time, or apartment &amp; HOA parking limits.
                  </span>
                </li>
                <li>
                  <CheckMarkIcon size={15} />
                  <span>
                    <strong>Choose Mobile Van</strong> for driveway maintenance washes, deep cabin
                    extraction, or fleet/office lot appointments with zero transit time.
                  </span>
                </li>
              </ul>
            </article>

            <div className="inspection-actions">
              {activeView === 'cabin' ? (
                <button
                  type="button"
                  className="btn-cobalt"
                  onClick={() => onSelectPackageForBooking('full-reset', 'mobile')}
                >
                  <VanRigIcon size={16} />
                  <span>Book Cabin &amp; Leather Reset</span>
                </button>
              ) : (
                <button
                  type="button"
                  className="btn-cobalt"
                  onClick={() => onSelectPackageForBooking('paint-enhancement', 'dropoff')}
                >
                  <HomeBayIcon size={16} />
                  <span>Book 403 Willapa Curing Bay</span>
                </button>
              )}
              <a href="#packages" className="btn-ghost-dark">
                <span>Compare Full Specification Ledger</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
