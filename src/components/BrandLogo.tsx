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
    <div className="group flex items-center gap-1.5 sm:gap-2">
      {/* Creative Open-Form Woven Ribbon Monogram H + Connecting Hands + Natural Leaf */}
      <div
        className={`relative flex h-9 w-9 shrink-0 items-center justify-center transition-transform duration-300 group-hover:scale-105 sm:h-10 sm:w-10 ${
          inverted ? 'rounded-xl bg-[#EFF2D8] p-1 shadow-xs' : ''
        }`}
      >
        <img
          src="/handy-logo.png"
          alt="Handy"
          className="h-full w-full object-contain"
        />
      </div>

      {/* Flowing Handwritten Calligraphy Wordmark + Organic Brush Swash */}
      <div className="flex flex-col justify-center leading-none">
        <div className="relative inline-flex flex-col">
          <span
            style={{ fontFamily: "'Dancing Script', cursive" }}
            className={`text-[30px] font-bold leading-[0.95] tracking-[0.01em] sm:text-[34px] ${
              inverted ? 'text-white' : 'text-[#00738C]'
            }`}
          >
            Handy
          </span>
          {/* Graceful calligraphic underline flourish */}
          <svg
            viewBox="0 0 88 9"
            fill="none"
            className="-mt-0.5 h-[7px] w-[72px] sm:w-[82px]"
            aria-hidden="true"
          >
            <path
              d="M2 6.5C22 2.2 52 1.8 78 4.8C81.5 5.2 84.5 4.2 86.5 2.4"
              stroke={inverted ? '#D6EAD4' : '#97A675'}
              strokeWidth="1.8"
              strokeLinecap="round"
            />
            <path
              d="M74 4.4C76.2 1.8 79.4 1.2 81.2 2.6C79.4 4.6 76.6 5.2 74 4.4Z"
              fill={inverted ? '#EFF2D8' : '#81B0B2'}
            />
          </svg>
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
