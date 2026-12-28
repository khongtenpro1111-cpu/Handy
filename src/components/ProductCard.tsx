import React from 'react';
import { Clock, Heart, Leaf, MapPin, Paintbrush, ShieldCheck, Star } from 'lucide-react';
import { Artisan, Product } from '../types';
import { formatVND } from '../data/mockData';

interface ProductCardProps {
  product: Product;
  artisan?: Artisan;
  isWishlisted: boolean;
  onToggleWishlist: (id: string) => void;
  onSelect: (product: Product) => void;
  onSelectArtisan?: (artisanId: string) => void;
  showShortDesc?: boolean;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  artisan,
  isWishlisted,
  onToggleWishlist,
  onSelect,
  onSelectArtisan,
  showShortDesc = false,
}) => {
  return (
    <article className="group flex min-w-0 flex-col overflow-hidden rounded-2xl border border-[#81B0B2]/35 bg-white transition-all duration-200 hover:-translate-y-0.5 hover:border-[#00738C]/50 hover:shadow-md">
      {/* 4:3 Image Container */}
      <div className="relative aspect-[4/3] overflow-hidden bg-[#EFF2D8]">
        <button
          type="button"
          onClick={() => onSelect(product)}
          className="block h-full w-full text-left focus:outline-none"
        >
          <img
            src={product.images[0]}
            alt={product.name}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        </button>

        {/* Top-left Badges — reserved right clearance so they never overlap the Heart icon */}
        <div className="pointer-events-none absolute left-2 right-10 top-2 flex flex-wrap gap-1 sm:left-2.5 sm:right-12 sm:top-2.5 sm:gap-1.5">
          {product.acceptsCustom && (
            <span className="inline-flex items-center gap-1 rounded-full bg-[#00738C]/95 px-2 py-0.5 text-[10px] font-semibold text-white shadow-xs sm:px-2.5 sm:py-1 sm:text-[11px]">
              <Paintbrush className="h-2.5 w-2.5 shrink-0 sm:h-3 sm:w-3" />
              <span className="sm:hidden">Đặt riêng</span>
              <span className="hidden sm:inline">Nhận làm theo yêu cầu</span>
            </span>
          )}
          {product.esgLabels.length > 0 && (
            <span className="inline-flex items-center gap-1 rounded-full bg-[#D6EAD4]/95 px-2 py-0.5 text-[10px] font-semibold text-[#132A2E] shadow-xs sm:px-2.5 sm:py-1 sm:text-[11px]">
              <Leaf className="h-2.5 w-2.5 shrink-0 text-[#4d6134] sm:h-3 sm:w-3" />
              <span className="sm:hidden">ESG</span>
              <span className="hidden sm:inline">Nhãn Xanh ESG</span>
            </span>
          )}
        </div>

        {/* Wishlist Heart */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleWishlist(product.id);
          }}
          aria-label={isWishlisted ? 'Bỏ lưu tác phẩm' : 'Lưu vào yêu thích'}
          className={`absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-white/90 shadow-xs backdrop-blur-xs transition-colors sm:right-2.5 sm:top-2.5 sm:h-9 sm:w-9 ${
            isWishlisted ? 'text-[#C2410C]' : 'text-[#496267] hover:text-[#00738C]'
          }`}
        >
          <Heart className={`h-3.5 w-3.5 sm:h-4 sm:w-4 ${isWishlisted ? 'fill-current' : ''}`} />
        </button>
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col p-3 sm:p-4">
        <div className="flex items-center justify-between gap-1.5 text-[11px] text-[#496267] sm:text-xs">
          <button
            type="button"
            onClick={() => artisan && onSelectArtisan?.(artisan.id)}
            className="min-w-0 truncate font-medium hover:text-[#00738C] hover:underline"
          >
            {artisan?.studioName ?? 'Xưởng thủ công'}
          </button>
          <span className="hidden shrink-0 items-center gap-0.5 text-[11px] text-[#496267] sm:inline-flex">
            <MapPin className="h-3 w-3 text-[#81B0B2]" />
            {artisan?.location.split(',')[0]}
          </span>
        </div>

        <button
          type="button"
          onClick={() => onSelect(product)}
          className="mt-1 text-left text-[13px] font-bold leading-snug text-[#132A2E] transition-colors group-hover:text-[#00738C] sm:mt-1.5 sm:text-[15px]"
        >
          <span className="line-clamp-2">{product.name}</span>
        </button>

        {showShortDesc && (
          <p className="mt-1.5 hidden line-clamp-2 text-xs leading-relaxed text-[#496267] sm:block">
            {product.shortDesc}
          </p>
        )}

        <div className="mt-auto pt-2.5 sm:pt-3">
          {/* Price + Rating: stacked cleanly on narrow mobile, side-by-side on sm+ */}
          <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between sm:gap-2">
            <div className="flex flex-wrap items-baseline gap-x-1.5">
              <span className="tabular-nums text-sm font-extrabold text-[#00738C] sm:text-base">
                {formatVND(product.price)}
              </span>
              {product.originalPrice && (
                <span className="tabular-nums text-[10px] text-[#81B0B2] line-through sm:text-xs">
                  {formatVND(product.originalPrice)}
                </span>
              )}
            </div>
            <div className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#132A2E] sm:text-xs">
              <Star className="h-3 w-3 shrink-0 fill-[#97A675] text-[#97A675] sm:h-3.5 sm:w-3.5" />
              <span className="tabular-nums">{product.rating.toFixed(1)}</span>
              <span className="tabular-nums font-normal text-[#496267]">
                ({product.reviewCount})
              </span>
            </div>
          </div>

          {/* Lead time + Insurance: clean stacked rows on mobile so nothing wraps awkwardly */}
          <div className="mt-2 flex flex-col gap-1 border-t border-[#EFF2D8] pt-2 text-[10px] text-[#496267] sm:flex-row sm:items-center sm:justify-between sm:text-[11px]">
            <span className="inline-flex items-center gap-1 truncate">
              <Clock className="h-3 w-3 shrink-0 text-[#81B0B2]" />
              <span className="truncate">{product.leadTimeLabel}</span>
            </span>
            {product.isFragile && (
              <span className="inline-flex items-center gap-1 font-medium text-[#00738C]">
                <ShieldCheck className="h-3 w-3 shrink-0 sm:hidden" />
                Bảo hiểm vỡ 100%
              </span>
            )}
          </div>
        </div>
      </div>
    </article>
  );
};
