import React from 'react';
import { Globe } from 'lucide-react';
import { DominicanFlag } from './DominicanFlag';

export interface CountryOption {
  code: string;
  label: string;
}

export const COUNTRY_OPTIONS: CountryOption[] = [
  { code: 'DO', label: 'República Dominicana' },
  { code: 'US', label: 'Estados Unidos' },
  { code: 'PR', label: 'Puerto Rico' },
  { code: 'VE', label: 'Venezuela' },
  { code: 'CO', label: 'Colombia' },
  { code: 'MX', label: 'México' },
  { code: 'CA', label: 'Canadá' },
  { code: 'ES', label: 'España' },
  { code: 'OTHER', label: 'Otro país' },
];

export function getCountryLabel(code?: string): string {
  if (!code) return 'República Dominicana';
  return COUNTRY_OPTIONS.find((c) => c.code === code)?.label ?? code;
}

interface CountryFlagProps {
  country?: string;
  className?: string;
}

export const CountryFlag: React.FC<CountryFlagProps> = ({
  country = 'DO',
  className = 'h-3.5 w-5',
}) => {
  const code = (country || 'DO').toUpperCase();
  const label = getCountryLabel(code);

  if (code === 'DO') {
    return <DominicanFlag className={className} />;
  }

  if (code === 'US') {
    return (
      <svg
        viewBox="0 0 30 20"
        aria-label={label}
        className={`inline-block shrink-0 rounded-[2px] ring-1 ring-white/15 ${className}`}
      >
        <rect width="30" height="20" fill="#FFFFFF" />
        {[0, 2, 4, 6, 8, 10, 12].map((i) => (
          <rect
            key={i}
            x="0"
            y={(i * 20) / 13}
            width="30"
            height={20 / 13}
            fill="#B22234"
          />
        ))}
        <rect x="0" y="0" width="13" height={(20 * 7) / 13} fill="#3C3B6E" />
        {[2.5, 5.5, 8.5, 10.8].map((cx) =>
          [2.2, 5.2, 8.2].map((cy) => (
            <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="0.55" fill="#FFFFFF" />
          ))
        )}
      </svg>
    );
  }

  if (code === 'PR') {
    return (
      <svg
        viewBox="0 0 30 20"
        aria-label={label}
        className={`inline-block shrink-0 rounded-[2px] ring-1 ring-white/15 ${className}`}
      >
        <rect width="30" height="20" fill="#FFFFFF" />
        <rect x="0" y="0" width="30" height="4" fill="#ED0000" />
        <rect x="0" y="8" width="30" height="4" fill="#ED0000" />
        <rect x="0" y="16" width="30" height="4" fill="#ED0000" />
        <polygon points="0,0 14,10 0,20" fill="#0050F0" />
        <circle cx="4.8" cy="10" r="1.9" fill="#FFFFFF" />
      </svg>
    );
  }

  if (code === 'VE') {
    return (
      <svg
        viewBox="0 0 30 20"
        aria-label={label}
        className={`inline-block shrink-0 rounded-[2px] ring-1 ring-white/15 ${className}`}
      >
        <rect x="0" y="0" width="30" height="6.67" fill="#FFCC00" />
        <rect x="0" y="6.67" width="30" height="6.67" fill="#00247D" />
        <rect x="0" y="13.33" width="30" height="6.67" fill="#CF142B" />
        <path
          d="M10.5 11.2c2.5-1.5 6.5-1.5 9 0"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="0.9"
          strokeDasharray="0.9 1.1"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  if (code === 'CO') {
    return (
      <svg
        viewBox="0 0 30 20"
        aria-label={label}
        className={`inline-block shrink-0 rounded-[2px] ring-1 ring-white/15 ${className}`}
      >
        <rect x="0" y="0" width="30" height="10" fill="#FCD116" />
        <rect x="0" y="10" width="30" height="5" fill="#003893" />
        <rect x="0" y="15" width="30" height="5" fill="#CE1126" />
      </svg>
    );
  }

  if (code === 'MX') {
    return (
      <svg
        viewBox="0 0 30 20"
        aria-label={label}
        className={`inline-block shrink-0 rounded-[2px] ring-1 ring-white/15 ${className}`}
      >
        <rect x="0" y="0" width="10" height="20" fill="#006847" />
        <rect x="10" y="0" width="10" height="20" fill="#FFFFFF" />
        <rect x="20" y="0" width="10" height="20" fill="#CE1126" />
        <circle cx="15" cy="10" r="2.2" fill="#8C5A2B" />
      </svg>
    );
  }

  if (code === 'CA') {
    return (
      <svg
        viewBox="0 0 30 20"
        aria-label={label}
        className={`inline-block shrink-0 rounded-[2px] ring-1 ring-white/15 ${className}`}
      >
        <rect x="0" y="0" width="7.5" height="20" fill="#D80621" />
        <rect x="7.5" y="0" width="15" height="20" fill="#FFFFFF" />
        <rect x="22.5" y="0" width="7.5" height="20" fill="#D80621" />
        <polygon points="15,5 17,9 19.5,8.5 17,12 18,14.5 15,13 12,14.5 13,12 10.5,8.5 13,9" fill="#D80621" />
      </svg>
    );
  }

  if (code === 'ES') {
    return (
      <svg
        viewBox="0 0 30 20"
        aria-label={label}
        className={`inline-block shrink-0 rounded-[2px] ring-1 ring-white/15 ${className}`}
      >
        <rect x="0" y="0" width="30" height="5" fill="#AA151B" />
        <rect x="0" y="5" width="30" height="10" fill="#F1BF00" />
        <rect x="0" y="15" width="30" height="5" fill="#AA151B" />
      </svg>
    );
  }

  return (
    <span
      title={label}
      className="inline-flex shrink-0 items-center justify-center text-[#A3A3A3]"
    >
      <Globe className="h-3.5 w-3.5" />
    </span>
  );
};
