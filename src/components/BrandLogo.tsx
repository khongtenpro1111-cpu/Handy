import React from 'react';

interface BrandLogoProps {
  subtitle?: string;
  inverted?: boolean;
  compact?: boolean;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  subtitle,
  inverted = false,
  compact = false,
}) => {
  return (
    <div className="group flex items-center gap-2 sm:gap-2.5">
      {/* Artisan Monogram Seal: Sculpted H + cupped hands bridge + botanical leaf */}
      <div className="relative h-9 w-9 shrink-0 sm:h-10 sm:w-10">
        <svg
          viewBox="0 0 40 40"
          fill="none"
          className="h-full w-full drop-shadow-[0_2px_6px_rgba(0,115,140,0.18)] transition-transform duration-200 group-hover:scale-[1.03]"
          aria-hidden="true"
        >
          <rect
            width="40"
            height="40"
            rx="12"
            fill={inverted ? '#EFF2D8' : '#00738C'}
          />
          <rect
            x="2.5"
            y="2.5"
            width="35"
            height="35"
            rx="9.5"
            stroke={inverted ? '#00738C' : '#D6EAD4'}
            strokeOpacity={inverted ? '0.24' : '0.34'}
            strokeWidth="1.2"
          />
          {/* Left & Right ceramic pillars forming monogram H */}
          <path
            d="M11 10.5C11 9.67 11.67 9 12.5 9H14.5C15.33 9 16 9.67 16 10.5V29.5C16 30.33 15.33 31 14.5 31H12.5C11.67 31 11 30.33 11 29.5V10.5Z"
            fill={inverted ? '#00738C' : '#EFF2D8'}
          />
          <path
            d="M24 10.5C24 9.67 24.67 9 25.5 9H27.5C28.33 9 29 9.67 29 10.5V29.5C29 30.33 28.33 31 27.5 31H25.5C24.67 31 24 30.33 24 29.5V10.5Z"
            fill={inverted ? '#00738C' : '#EFF2D8'}
          />
          {/* Cupped artisan bridge curve */}
          <path
            d="M15.4 20.6C17.2 22.9 22.8 22.9 24.6 20.6"
            stroke={inverted ? '#00738C' : '#EFF2D8'}
            strokeWidth="3.3"
            strokeLinecap="round"
          />
          {/* Natural SDG 12 leaf emblem nestled in the craft arc */}
          <path
            d="M20 17.6C17.4 16.5 16.6 13.7 17.4 10.8C20.2 10.9 22.6 12.7 22.6 15.3C22.6 16.4 21.6 17.4 20 17.6Z"
            fill="#97A675"
          />
          <path
            d="M20 17.6C21.8 16.7 23.1 15 23.2 12.8C21.2 13.3 20.1 15 20 17.6Z"
            fill={inverted ? '#81B0B2' : '#D6EAD4'}
          />
        </svg>
      </div>

      {/* Editorial Craft Wordmark */}
      <div className="flex flex-col justify-center leading-none">
        <div className="flex items-baseline gap-0.5">
          <span
            style={{ fontFamily: "'Fraunces', Georgia, serif" }}
            className={`text-[22px] font-bold tracking-[-0.03em] sm:text-[25px] ${
              inverted ? 'text-white' : 'text-[#00738C]'
            }`}
          >
            Handy
          </span>
          <span
            className="inline-block h-1.5 w-1.5 rounded-full bg-[#97A675]"
            aria-hidden="true"
          />
        </div>
        {!compact && subtitle && (
          <span
            className={`mt-0.5 text-[10px] font-semibold tracking-[0.04em] ${
              inverted ? 'text-[#D6EAD4]' : 'text-[#496267]'
            }`}
          >
            {subtitle}
          </span>
        )}
      </div>
    </div>
  );
};
