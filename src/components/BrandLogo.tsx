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
      {/* Open-form organic botanical & handcrafted ceramic emblem (no boxy container) */}
      <div className="relative h-10 w-10 shrink-0 transition-transform duration-300 group-hover:scale-105 sm:h-11 sm:w-11">
        <svg
          viewBox="0 0 48 48"
          fill="none"
          className="h-full w-full"
          aria-hidden="true"
        >
          {/* Flowing lower cradle ribbon (artisan hand gesture) */}
          <path
            d="M8.5 31.5C11.5 38.8 18.8 42.5 26.8 41.4C33.8 40.4 39.2 35.5 41.2 28.8"
            stroke={inverted ? '#D6EAD4' : '#00738C'}
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          {/* Left curving botanical vine */}
          <path
            d="M11.8 34.5C7.6 29.2 7.2 20.8 11.4 14.2C13.1 11.6 15.4 9.6 18 8.4"
            stroke="#97A675"
            strokeWidth="1.7"
            strokeLinecap="round"
          />
          {/* Left natural olive leaves */}
          <path
            d="M9.6 26.2C5.4 25.1 4.2 21.8 6.4 19.4C9.1 20.2 10.6 22.8 9.6 26.2Z"
            fill="#97A675"
          />
          <path
            d="M11.4 18.6C7.8 16.4 7.6 12.6 10.6 10.8C12.8 12.4 13.2 15.6 11.4 18.6Z"
            fill="#81B0B2"
          />
          <path
            d="M15.8 11.6C14.2 8.2 16 5.4 19.2 5.4C19.8 8.2 18.5 10.4 15.8 11.6Z"
            fill="#97A675"
          />

          {/* Right delicate vine & leaves */}
          <path
            d="M36.5 33.4C40.4 28.6 41.2 21.4 37.8 15.4"
            stroke="#81B0B2"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <path
            d="M38.8 25.4C42.6 24 43.8 20.8 41.6 18.6C39 19.4 37.8 22 38.8 25.4Z"
            fill="#97A675"
          />
          <path
            d="M36.8 17.8C39.8 15.2 39.6 11.8 36.8 10.6C35 12.4 35 15.2 36.8 17.8Z"
            fill={inverted ? '#EFF2D8' : '#D6EAD4'}
            stroke="#81B0B2"
            strokeWidth="0.9"
          />

          {/* Handcrafted ceramic vessel in center */}
          <path
            d="M19.8 15.2C19.8 14.3 20.5 13.6 21.4 13.6H26.6C27.5 13.6 28.2 14.3 28.2 15.2V17.4C31.2 19.2 33 22.4 33 26.2C33 31.8 29.2 36 24 36C18.8 36 15 31.8 15 26.2C15 22.4 16.8 19.2 19.8 17.4V15.2Z"
            fill={inverted ? '#EFF2D8' : '#00738C'}
          />
          <path
            d="M18.6 13.6H29.4"
            stroke={inverted ? '#EFF2D8' : '#00738C'}
            strokeWidth="2.3"
            strokeLinecap="round"
          />
          {/* Hand-painted ceramic glaze wave */}
          <path
            d="M16.2 24.4C19.2 25.8 28.8 25.8 31.8 24.4"
            stroke={inverted ? '#00738C' : '#EFF2D8'}
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <path
            d="M17.2 28.2C20.2 29.4 27.8 29.4 30.8 28.2"
            stroke={inverted ? '#81B0B2' : '#D6EAD4'}
            strokeWidth="1.2"
            strokeLinecap="round"
            opacity="0.9"
          />

          {/* Sprouting botanical leaves from vessel rim */}
          <path
            d="M24 13.4C24.2 9.4 26.6 6.2 30.6 5.2C30.4 9.2 28 12.4 24 13.4Z"
            fill="#97A675"
          />
          <path
            d="M24 13.4C23.5 10.6 21.8 8.4 19.2 7.8C19.8 10.6 21.6 12.6 24 13.4Z"
            fill="#81B0B2"
          />
        </svg>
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
