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
      <div
        className={`relative h-9 w-9 shrink-0 overflow-hidden rounded-full transition-transform duration-200 group-hover:scale-[1.04] sm:h-10 sm:w-10 ${
          inverted
            ? 'ring-2 ring-[#EFF2D8]/80 shadow-[0_2px_8px_rgba(0,0,0,0.28)]'
            : 'ring-1 ring-[#00738C]/20 shadow-[0_2px_8px_rgba(0,115,140,0.18)]'
        }`}
      >
        <img
          src="/handy-logo.png"
          alt="Handy"
          className="h-full w-full object-cover"
        />
      </div>

      <div className="flex flex-col justify-center leading-none">
        <div className="flex items-baseline gap-1">
          <span
            style={{ fontFamily: "'Fraunces', Georgia, serif" }}
            className={`text-[22px] font-bold tracking-[-0.02em] sm:text-[25px] ${
              inverted ? 'text-white' : 'text-[#132A2E]'
            }`}
          >
            Handy
          </span>
          <span
            className="h-1.5 w-1.5 rounded-full bg-[#00738C]"
            aria-hidden="true"
          />
        </div>
        {!compact && (
          <span
            className={`mt-0.5 text-[9.5px] font-semibold uppercase tracking-[0.14em] ${
              inverted ? 'text-[#D6EAD4]' : 'text-[#00738C]'
            }`}
          >
            {subtitle ?? 'Thủ công độc bản'}
          </span>
        )}
      </div>
    </div>
  );
};
