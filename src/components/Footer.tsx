import type { JSX } from 'react';
import type { FulfillmentMode, ShopConfig } from '../types/detailing';

export interface FooterProps {
  config: ShopConfig;
  onJumpToBooking: (mode: FulfillmentMode) => void;
  onOpenDispatch: () => void;
}

const SERVICE_CITIES = [
  'Diamond Bar',
  'Walnut',
  'Chino Hills',
  'Rowland Heights',
  'Brea',
  'Pomona',
  'Yorba Linda',
  'Fullerton',
  'Hacienda Heights',
  'West Covina',
  'Anaheim Hills',
];

export function Footer({
  config,
  onJumpToBooking,
  onOpenDispatch,
}: FooterProps): JSX.Element {
  const lat = (config.homeBayLat || 33.9972).toFixed(4);
  const lng = Math.abs(config.homeBayLng || -117.8153).toFixed(4);

  return (
    <footer className="rc-footer">
      <div className="container">
        <div className="rc-footer-grid">
          <div className="rc-footer-brand">
            <div className="rc-footer-wordmark">{config.businessName || 'RC DETAILING'}</div>
            <p className="rc-footer-address">
              {config.homeBayAddress || '403 Willapa Ln, Diamond Bar, CA 91765'}
            </p>
            <p className="rc-footer-coords tabular">
              {lat}° N, {lng}° W
            </p>
            <p className="rc-footer-hours tabular">
              Dispatch Hours: {config.dispatchHours || 'Mon–Sun 8:00 AM – 6:30 PM'}
            </p>
            <div className="rc-footer-contact tabular">
              <span>{config.contactPhoneDisplay}</span>
              <span>{config.instagramHandle}</span>
            </div>
          </div>

          <div className="rc-footer-col">
            <h3 className="rc-footer-heading">Corridor Cities</h3>
            <ul className="rc-footer-cities">
              {SERVICE_CITIES.map((city) => (
                <li key={city}>{city}</li>
              ))}
            </ul>
          </div>

          <div className="rc-footer-col">
            <h3 className="rc-footer-heading">Dispatch &amp; Desk</h3>
            <div className="rc-footer-actions">
              <button
                type="button"
                className="rc-footer-link-btn"
                onClick={() => onJumpToBooking('mobile')}
              >
                Mobile Dispatch
              </button>
              <button
                type="button"
                className="rc-footer-link-btn"
                onClick={() => onJumpToBooking('dropoff')}
              >
                403 Willapa Bay Drop-Off
              </button>
              <button type="button" className="rc-footer-link-btn" onClick={onOpenDispatch}>
                Owner Dispatch Desk
              </button>
            </div>
          </div>
        </div>

        <div className="rc-footer-bottom">
          <span>RC Detailing — Diamond Bar Home Bay &amp; 57/60 Corridor Mobile Unit</span>
          <span className="tabular">0 PPM Deionized Water • 403 Willapa Ln, 91765</span>
        </div>
      </div>
    </footer>
  );
}
