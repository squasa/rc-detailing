import type { JSX, SVGProps } from 'react';

export interface IconProps extends SVGProps<SVGSVGElement> {
  size?: number;
}

function baseProps(size: number, props: SVGProps<SVGSVGElement>): SVGProps<SVGSVGElement> {
  const { ['aria-label']: ariaLabel, ...rest } = props;
  return {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.65,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    'aria-hidden': ariaLabel ? undefined : true,
    role: ariaLabel ? 'img' : undefined,
    'aria-label': ariaLabel,
    ...rest,
  };
}

export function VanRigIcon({ size = 18, ...props }: IconProps): JSX.Element {
  return (
    <svg {...baseProps(size, props)}>
      <path d="M2 15.5V7.5a1.5 1.5 0 0 1 1.5-1.5h11a1.5 1.5 0 0 1 1.5 1.5V15.5" />
      <path d="M16 9h3.1a1.5 1.5 0 0 1 1.32.79l1.4 2.61a1.5 1.5 0 0 1 .18.71V15.5a1 1 0 0 1-1 1h-1.2" />
      <path d="M4.5 16.5H1.8a.8.8 0 0 1-.8-.8v-.7" />
      <path d="M9.5 16.5h4.8" />
      <path d="M16 12.5h5.2" />
      <path d="M4.5 4h7.5" />
      <circle cx="7" cy="17" r="2.25" />
      <circle cx="17.5" cy="17" r="2.25" />
    </svg>
  );
}

export function HomeBayIcon({ size = 18, ...props }: IconProps): JSX.Element {
  return (
    <svg {...baseProps(size, props)}>
      <path d="M2.5 9.5 12 3l9.5 6.5" />
      <path d="M4.5 8.5V20h15V8.5" />
      <path d="M8 20v-7.5h8V20" />
      <path d="M8 15h8" />
      <path d="M8 17.5h8" />
    </svg>
  );
}

export function PinIcon({ size = 18, ...props }: IconProps): JSX.Element {
  return (
    <svg {...baseProps(size, props)}>
      <path d="M12 21s6.5-5.6 6.5-11a6.5 6.5 0 1 0-13 0c0 5.4 6.5 11 6.5 11Z" />
      <circle cx="12" cy="10" r="2.25" />
    </svg>
  );
}

export function WaterDropIcon({ size = 18, ...props }: IconProps): JSX.Element {
  return (
    <svg {...baseProps(size, props)}>
      <path d="M12 2.75C8.9 6.95 5.5 10.6 5.5 14.25a6.5 6.5 0 0 0 13 0c0-3.65-3.4-7.3-6.5-11.5Z" />
      <path d="M9.25 14.5a2.75 2.75 0 0 0 2.75 2.75" />
    </svg>
  );
}

export function SparkLampIcon({ size = 18, ...props }: IconProps): JSX.Element {
  return (
    <svg {...baseProps(size, props)}>
      <rect x="6.5" y="3.5" width="11" height="7" rx="1.5" />
      <path d="M10 10.5v7.5a2 2 0 0 0 4 0v-7.5" />
      <path d="M3.5 7h1.5" />
      <path d="M19 7h1.5" />
      <path d="M9.5 7h5" />
    </svg>
  );
}

export function ClockIcon({ size = 18, ...props }: IconProps): JSX.Element {
  return (
    <svg {...baseProps(size, props)}>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5V12l3.2 2" />
    </svg>
  );
}

export function CheckMarkIcon({ size = 18, ...props }: IconProps): JSX.Element {
  return (
    <svg {...baseProps(size, props)}>
      <path d="m5 12.5 4.25 4.25L19 7" />
    </svg>
  );
}

export function CalendarIcon({ size = 18, ...props }: IconProps): JSX.Element {
  return (
    <svg {...baseProps(size, props)}>
      <rect x="3.5" y="5" width="17" height="15.5" rx="1.75" />
      <path d="M7.5 3v4" />
      <path d="M16.5 3v4" />
      <path d="M3.5 9.5h17" />
      <path d="M8 13.5h3" />
      <path d="M13 13.5h3" />
      <path d="M8 17h3" />
    </svg>
  );
}

export function SlidersIcon({ size = 18, ...props }: IconProps): JSX.Element {
  return (
    <svg {...baseProps(size, props)}>
      <path d="M4 7h16" />
      <path d="M4 17h16" />
      <circle cx="9" cy="7" r="2" />
      <circle cx="15" cy="17" r="2" />
    </svg>
  );
}

export function ArrowUpRightIcon({ size = 18, ...props }: IconProps): JSX.Element {
  return (
    <svg {...baseProps(size, props)}>
      <path d="M7 17 17 7" />
      <path d="M9 7h8v8" />
    </svg>
  );
}

export function ShieldCoatIcon({ size = 18, ...props }: IconProps): JSX.Element {
  return (
    <svg {...baseProps(size, props)}>
      <path d="M12 3 4.5 6.25v5.5c0 4.65 3.15 8.15 7.5 9.5 4.35-1.35 7.5-4.85 7.5-9.5v-5.5L12 3Z" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  );
}
