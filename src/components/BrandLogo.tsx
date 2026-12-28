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
    <div className="flex items-center gap-1.5 sm:gap-2.5">
      <div
        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl sm:h-9 sm:w-9 ${
          inverted ? 'bg-white text-[#00738C]' : 'bg-[#00738C] text-white'
        }`}
      >
        {/* Artisan crafting hand holding ceramic vessel — bespoke vector mark */}
        <svg
          viewBox="0 0 28 28"
          fill="none"
          className="h-5 w-5"
          aria-hidden="true"
        >
          <path
            d="M10.5 5.5C10.5 4.67 11.17 4 12 4H16C16.83 4 17.5 4.67 17.5 5.5V7.2C19.3 8.3 20.5 10.3 20.5 12.6C20.5 15.8 18.2 18.2 14 18.2C9.8 18.2 7.5 15.8 7.5 12.6C7.5 10.3 8.7 8.3 10.5 7.2V5.5Z"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinejoin="round"
          />
          <path
            d="M4.5 19.2C6.4 18.4 8.2 18.8 10.2 20.1C12.1 21.3 15.9 21.3 17.8 20.1C19.8 18.8 21.6 18.4 23.5 19.2"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M7.5 23.2H20.5"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            opacity="0.7"
          />
        </svg>
      </div>
      <div className="leading-tight">
        <span
          className={`block font-display text-lg font-extrabold tracking-tight sm:text-xl ${
            inverted ? 'text-white' : 'text-[#00738C]'
          }`}
        >
          HANDY
        </span>
        {!compact && subtitle && (
          <span
            className={`block text-[11px] font-medium ${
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
