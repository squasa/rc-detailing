import type { JSX } from 'react';
import type { FulfillmentMode, ShopConfig } from '../types/detailing';
import { CalendarIcon, HomeBayIcon, VanRigIcon } from './Icons';
import '../styles/hero-ledger.css';

export interface NavbarProps {
  config: ShopConfig;
  activeMode: FulfillmentMode;
  onSelectMode: (mode: FulfillmentMode) => void;
  onJumpToBooking: (mode?: FulfillmentMode) => void;
  onOpenDispatch: () => void;
  bookingCount: number;
}

export function Navbar({
  config,
  activeMode,
  onSelectMode,
  onJumpToBooking,
  onOpenDispatch,
  bookingCount,
}: NavbarProps): JSX.Element {
  return (
    <header className="site-navbar">
      <div className="container navbar-inner">
        <a href="#top" className="nav-brand" aria-label={`${config.businessName} — Diamond Bar, CA 91765`}>
          <span className="nav-wordmark-wrap">
            <span className="nav-wordmark">{config.businessName.toUpperCase()}</span>
            <span className="nav-tape-rule" aria-hidden="true" />
          </span>
          <span className="nav-coord font-mono tabular">Diamond Bar, CA · 91765</span>
        </a>

        <nav className="nav-links" aria-label="Primary sections">
          <a href="#inspection" className="nav-link">
            Paint &amp; Cabin Proof
          </a>
          <a href="#packages" className="nav-link">
            Service Spec
          </a>
          <a href="#corridor" className="nav-link">
            Mobile vs. 403 Willapa Bay
          </a>
          <a href="#booking" className="nav-link">
            Book Slot
          </a>
        </nav>

        <div className="nav-actions">
          <div className="nav-mode-pill" role="group" aria-label="Fulfillment mode">
            <button
              type="button"
              className={`nav-mode-btn ${activeMode === 'mobile' ? 'is-active' : ''}`}
              aria-pressed={activeMode === 'mobile'}
              onClick={() => onSelectMode('mobile')}
            >
              <VanRigIcon size={15} />
              <span>Mobile Van</span>
            </button>
            <button
              type="button"
              className={`nav-mode-btn ${activeMode === 'dropoff' ? 'is-active' : ''}`}
              aria-pressed={activeMode === 'dropoff'}
              onClick={() => onSelectMode('dropoff')}
            >
              <HomeBayIcon size={15} />
              <span>403 Willapa Bay</span>
            </button>
          </div>

          <button
            type="button"
            className="nav-dispatch-btn"
            onClick={onOpenDispatch}
            aria-label={`Open live dispatch desk (${bookingCount} bookings)`}
          >
            <span>Dispatch</span>
            <span className="dispatch-count tabular">{bookingCount}</span>
          </button>

          <button
            type="button"
            className="btn-cobalt nav-cta"
            onClick={() => onJumpToBooking(activeMode)}
          >
            <CalendarIcon size={15} />
            <span>Reserve Detail</span>
          </button>
        </div>
      </div>
    </header>
  );
}
