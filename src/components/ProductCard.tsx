import React from 'react';
import { Clock, Heart, Leaf, MapPin, Paintbrush, Star } from 'lucide-react';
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
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-[#81B0B2]/35 bg-white transition-all duration-200 hover:-translate-y-0.5 hover:border-[#00738C]/50 hover:shadow-md">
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

        {/* Top-left Badges */}
        <div className="pointer-events-none absolute left-2.5 top-2.5 flex flex-wrap gap-1.5">
          {product.acceptsCustom && (
            <span className="inline-flex items-center gap-1 rounded-full bg-[#00738C] px-2.5 py-1 text-[11px] font-semibold text-white shadow-xs">
              <Paintbrush className="h-3 w-3" />
              Nhận làm theo yêu cầu
            </span>
          )}
          {product.esgLabels.length > 0 && (
            <span className="inline-flex items-center gap-1 rounded-full bg-[#D6EAD4] px-2.5 py-1 text-[11px] font-semibold text-[#132A2E] shadow-xs">
              <Leaf className="h-3 w-3 text-[#4d6134]" />
              Nhãn Xanh ESG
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
          className={`absolute right-2.5 top-2.5 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 shadow-xs backdrop-blur-xs transition-colors ${
            isWishlisted ? 'text-[#C2410C]' : 'text-[#496267] hover:text-[#00738C]'
          }`}
        >
          <Heart className={`h-4 w-4 ${isWishlisted ? 'fill-current' : ''}`} />
        </button>
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col p-3.5 sm:p-4">
        <div className="flex items-center justify-between gap-2 text-xs text-[#496267]">
          <button
            type="button"
            onClick={() => artisan && onSelectArtisan?.(artisan.id)}
            className="truncate font-medium hover:text-[#00738C] hover:underline"
          >
            {artisan?.studioName ?? 'Xưởng thủ công'}
          </button>
          <span className="inline-flex shrink-0 items-center gap-0.5 text-[11px] text-[#496267]">
            <MapPin className="h-3 w-3 text-[#81B0B2]" />
            {artisan?.location.split(',')[0]}
          </span>
        </div>

        <button
          type="button"
          onClick={() => onSelect(product)}
          className="mt-1.5 text-left text-sm font-bold leading-snug text-[#132A2E] transition-colors group-hover:text-[#00738C] sm:text-[15px]"
        >
          <span className="line-clamp-2">{product.name}</span>
        </button>

        {showShortDesc && (
          <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#496267]">
            {product.shortDesc}
          </p>
        )}

        <div className="mt-auto pt-3">
          <div className="flex items-baseline justify-between gap-2">
            <div>
              <span className="tabular-nums text-base font-extrabold text-[#00738C]">
                {formatVND(product.price)}
              </span>
              {product.originalPrice && (
                <span className="tabular-nums ml-1.5 text-xs text-[#81B0B2] line-through">
                  {formatVND(product.originalPrice)}
                </span>
              )}
            </div>
            <div className="inline-flex items-center gap-1 text-xs font-semibold text-[#132A2E]">
              <Star className="h-3.5 w-3.5 fill-[#97A675] text-[#97A675]" />
              <span className="tabular-nums">{product.rating.toFixed(1)}</span>
              <span className="tabular-nums font-normal text-[#496267]">
                ({product.reviewCount})
              </span>
            </div>
          </div>

          <div className="mt-2 flex items-center justify-between border-t border-[#EFF2D8] pt-2 text-[11px] text-[#496267]">
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3 w-3 text-[#81B0B2]" />
              {product.leadTimeLabel}
            </span>
            {product.isFragile && (
              <span className="font-medium text-[#00738C]">Bảo hiểm vỡ 100%</span>
            )}
          </div>
        </div>
      </div>
    </article>
  );
};
