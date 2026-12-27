import React, { useMemo, useState } from 'react';
import {
  ChevronRight,
  Leaf,
  Paintbrush,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { Artisan, CraftCategoryId, Product } from '../types';
import { CATEGORY_META, formatVND } from '../data/mockData';
import { ProductCard } from '../components/ProductCard';

interface ExplorePageProps {
  products: Product[];
  artisans: Artisan[];
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  selectedCategories: CraftCategoryId[];
  setSelectedCategories: (cats: CraftCategoryId[]) => void;
  wishlist: string[];
  onToggleWishlist: (id: string) => void;
  onSelectProduct: (product: Product) => void;
  onSelectArtisan: (artisanId: string) => void;
  onGoHome: () => void;
}

type SortKey = 'popular' | 'newest' | 'price_asc' | 'price_desc' | 'rating';

export const ExplorePage: React.FC<ExplorePageProps> = ({
  products,
  artisans,
  searchQuery,
  setSearchQuery,
  selectedCategories,
  setSelectedCategories,
  wishlist,
  onToggleWishlist,
  onSelectProduct,
  onSelectArtisan,
  onGoHome,
}) => {
  const [orderFilter, setOrderFilter] = useState<'all' | 'custom' | 'ready'>('all');
  const [esgOnly, setEsgOnly] = useState(false);
  const [maxPrice, setMaxPrice] = useState<number>(1500000);
  const [leadTime, setLeadTime] = useState<'all' | '<3' | '3-7' | '>7'>('all');
  const [sortBy, setSortBy] = useState<SortKey>('popular');
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  const toggleCategory = (cat: CraftCategoryId) => {
    if (selectedCategories.includes(cat)) {
      setSelectedCategories(selectedCategories.filter((c) => c !== cat));
    } else {
      setSelectedCategories([...selectedCategories, cat]);
    }
  };

  const resetFilters = () => {
    setSelectedCategories([]);
    setOrderFilter('all');
    setEsgOnly(false);
    setMaxPrice(1500000);
    setLeadTime('all');
    setSearchQuery('');
  };

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = products.filter((p) => {
      if (selectedCategories.length > 0 && !selectedCategories.includes(p.category)) return false;
      if (orderFilter === 'custom' && !p.acceptsCustom) return false;
      if (orderFilter === 'ready' && p.readyStock <= 0) return false;
      if (esgOnly && p.esgLabels.length === 0) return false;
      if (p.price > maxPrice) return false;
      if (leadTime !== 'all' && p.leadTimeRange !== leadTime) return false;
      if (q) {
        const artisan = artisans.find((a) => a.id === p.artisanId);
        const hay = `${p.name} ${p.shortDesc} ${p.categoryLabel} ${artisan?.studioName ?? ''} ${artisan?.name ?? ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'price_asc') return a.price - b.price;
      if (sortBy === 'price_desc') return b.price - a.price;
      if (sortBy === 'rating') return b.rating - a.rating;
      if (sortBy === 'newest') return b.id.localeCompare(a.id);
      return b.reviewCount - a.reviewCount;
    });
  }, [
    products,
    artisans,
    selectedCategories,
    orderFilter,
    esgOnly,
    maxPrice,
    leadTime,
    searchQuery,
    sortBy,
  ]);

  const activeChips: { label: string; onRemove: () => void }[] = [];
  selectedCategories.forEach((cat) => {
    const meta = CATEGORY_META.find((c) => c.id === cat);
    if (meta) {
      activeChips.push({ label: meta.shortTitle, onRemove: () => toggleCategory(cat) });
    }
  });
  if (orderFilter === 'custom') {
    activeChips.push({ label: 'Nhận làm Custom', onRemove: () => setOrderFilter('all') });
  } else if (orderFilter === 'ready') {
    activeChips.push({ label: 'Hàng có sẵn', onRemove: () => setOrderFilter('all') });
  }
  if (esgOnly) {
    activeChips.push({ label: 'Nhãn Xanh ESG', onRemove: () => setEsgOnly(false) });
  }
  if (leadTime !== 'all') {
    activeChips.push({
      label: `Chế tác ${leadTime} ngày`,
      onRemove: () => setLeadTime('all'),
    });
  }
  if (maxPrice < 1500000) {
    activeChips.push({
      label: `≤ ${formatVND(maxPrice)}`,
      onRemove: () => setMaxPrice(1500000),
    });
  }
  if (searchQuery.trim()) {
    activeChips.push({
      label: `Từ khóa: "${searchQuery.trim()}"`,
      onRemove: () => setSearchQuery(''),
    });
  }

  const FilterControls = () => (
    <div className="space-y-6">
      {/* Categories */}
      <div>
        <h3 className="mb-2.5 text-xs font-bold uppercase tracking-wider text-[#00738C]">
          Danh mục thủ công
        </h3>
        <div className="space-y-2">
          {CATEGORY_META.map((cat) => (
            <label
              key={cat.id}
              className="flex cursor-pointer items-center justify-between gap-2 text-sm text-[#132A2E]"
            >
              <span className="flex items-center gap-2.5">
                <input
                  type="checkbox"
                  checked={selectedCategories.includes(cat.id)}
                  onChange={() => toggleCategory(cat.id)}
                  className="h-4 w-4 rounded border-[#81B0B2] accent-[#00738C]"
                />
                <span>{cat.shortTitle}</span>
              </span>
              <span className="tabular-nums text-xs text-[#81B0B2]">{cat.artisanCount}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Order Mode */}
      <div className="border-t border-[#EFF2D8] pt-5">
        <h3 className="mb-2.5 text-xs font-bold uppercase tracking-wider text-[#00738C]">
          Tùy chọn đặt hàng
        </h3>
        <div className="grid grid-cols-1 gap-1.5">
          {(
            [
              { id: 'all', label: 'Tất cả tác phẩm' },
              { id: 'custom', label: 'Nhận đặt làm Custom' },
              { id: 'ready', label: 'Hàng có sẵn (giao nhanh)' },
            ] as const
          ).map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setOrderFilter(opt.id)}
              className={`rounded-xl px-3 py-2 text-left text-xs font-semibold transition-colors ${
                orderFilter === opt.id
                  ? 'bg-[#00738C] text-white'
                  : 'bg-[#FAFAF7] text-[#132A2E] hover:bg-[#EFF2D8]'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Price Range */}
      <div className="border-t border-[#EFF2D8] pt-5">
        <div className="mb-2 flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#00738C]">Khoảng giá</h3>
          <span className="tabular-nums text-xs font-bold text-[#132A2E]">
            Đến {formatVND(maxPrice)}
          </span>
        </div>
        <input
          type="range"
          min={250000}
          max={1500000}
          step={50000}
          value={maxPrice}
          onChange={(e) => setMaxPrice(Number(e.target.value))}
          className="w-full accent-[#00738C]"
        />
        <div className="tabular-nums mt-1 flex justify-between text-[11px] text-[#496267]">
          <span>250.000đ</span>
          <span>1.500.000đ</span>
        </div>
      </div>

      {/* ESG Green Labels */}
      <div className="border-t border-[#EFF2D8] pt-5">
        <h3 className="mb-2.5 text-xs font-bold uppercase tracking-wider text-[#00738C]">
          Nhãn bền vững SDGs
        </h3>
        <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-[#D6EAD4] bg-[#D6EAD4]/35 p-3 text-xs font-semibold text-[#132A2E]">
          <input
            type="checkbox"
            checked={esgOnly}
            onChange={(e) => setEsgOnly(e.target.checked)}
            className="h-4 w-4 rounded accent-[#00738C]"
          />
          <Leaf className="h-4 w-4 text-[#97A675]" />
          Chỉ hiện tác phẩm đạt Nhãn Xanh ESG
        </label>
      </div>

      {/* Lead Time */}
      <div className="border-t border-[#EFF2D8] pt-5">
        <h3 className="mb-2.5 text-xs font-bold uppercase tracking-wider text-[#00738C]">
          Thời gian chế tác
        </h3>
        <div className="flex flex-wrap gap-1.5">
          {(
            [
              { id: 'all', label: 'Mọi mốc' },
              { id: '<3', label: '< 3 ngày' },
              { id: '3-7', label: '3–7 ngày' },
              { id: '>7', label: '> 7 ngày' },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setLeadTime(t.id)}
              className={`rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                leadTime === t.id
                  ? 'bg-[#00738C] text-white'
                  : 'border border-[#81B0B2]/50 bg-white text-[#496267] hover:border-[#00738C]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-6 lg:px-6 lg:py-8">
      {/* Breadcrumb */}
      <nav className="mb-4 flex items-center gap-1.5 text-xs text-[#496267]" aria-label="Breadcrumb">
        <button type="button" onClick={onGoHome} className="hover:text-[#00738C]">
          Trang chủ
        </button>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="font-semibold text-[#132A2E]">Khám phá sản phẩm</span>
      </nav>

      {/* Mobile Quick Filter Chips (per Mobile PWA spec) */}
      <div className="no-scrollbar mb-4 flex items-center gap-2 overflow-x-auto pb-1 lg:hidden">
        <button
          type="button"
          onClick={() => setMobileDrawerOpen(true)}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#00738C] px-3.5 py-2 text-xs font-semibold text-white"
        >
          <SlidersHorizontal className="h-3.5 w-3.5" />
          Bộ lọc
        </button>
        <button
          type="button"
          onClick={() => setOrderFilter(orderFilter === 'custom' ? 'all' : 'custom')}
          className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-3.5 py-2 text-xs font-semibold ${
            orderFilter === 'custom'
              ? 'border-[#00738C] bg-[#D6EAD4] text-[#00738C]'
              : 'border-[#81B0B2]/50 bg-white text-[#132A2E]'
          }`}
        >
          <Paintbrush className="h-3 w-3" />
          Nhận Custom
        </button>
        <button
          type="button"
          onClick={() => setEsgOnly((v) => !v)}
          className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-3.5 py-2 text-xs font-semibold ${
            esgOnly
              ? 'border-[#97A675] bg-[#D6EAD4] text-[#132A2E]'
              : 'border-[#81B0B2]/50 bg-white text-[#132A2E]'
          }`}
        >
          <Leaf className="h-3 w-3 text-[#97A675]" />
          Nhãn Xanh ESG
        </button>
        {CATEGORY_META.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => toggleCategory(cat.id)}
            className={`shrink-0 rounded-full border px-3.5 py-2 text-xs font-semibold ${
              selectedCategories.includes(cat.id)
                ? 'border-[#00738C] bg-[#00738C] text-white'
                : 'border-[#81B0B2]/50 bg-white text-[#132A2E]'
            }`}
          >
            {cat.shortTitle}
          </button>
        ))}
      </div>

      {/* Main 2-col Asymmetric Layout (260px sticky sidebar + 3-col grid) */}
      <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
        <aside className="hidden w-[260px] shrink-0 rounded-2xl border border-[#81B0B2]/35 bg-white p-5 lg:sticky lg:top-24 lg:block">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-base font-bold text-[#132A2E]">Bộ lọc tìm kiếm</h2>
            {activeChips.length > 0 && (
              <button
                type="button"
                onClick={resetFilters}
                className="text-xs font-semibold text-[#00738C] hover:underline"
              >
                Đặt lại
              </button>
            )}
          </div>
          <FilterControls />
        </aside>

        <div className="flex-1">
          {/* Toolbar above grid */}
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#81B0B2]/30 bg-white px-4 py-3">
            <p className="text-sm text-[#496267]">
              Hiển thị{' '}
              <span className="tabular-nums font-bold text-[#00738C]">
                {filteredProducts.length}
              </span>{' '}
              tác phẩm thủ công xác thực
            </p>
            <div className="flex items-center gap-2">
              <label htmlFor="explore-sort" className="text-xs font-medium text-[#496267]">
                Sắp xếp:
              </label>
              <select
                id="explore-sort"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortKey)}
                className="rounded-lg border border-[#81B0B2]/50 bg-[#FAFAF7] px-3 py-1.5 text-xs font-semibold text-[#132A2E] focus:border-[#00738C] focus:outline-none"
              >
                <option value="popular">Phổ biến nhất</option>
                <option value="newest">Mới nhất</option>
                <option value="price_asc">Giá tăng dần</option>
                <option value="price_desc">Giá giảm dần</option>
                <option value="rating">Đánh giá cao</option>
              </select>
            </div>
          </div>

          {/* Active filter chips */}
          {activeChips.length > 0 && (
            <div className="mb-4 flex flex-wrap items-center gap-2">
              {activeChips.map((chip) => (
                <span
                  key={chip.label}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#D6EAD4] px-3 py-1 text-xs font-semibold text-[#132A2E]"
                >
                  {chip.label}
                  <button
                    type="button"
                    onClick={chip.onRemove}
                    aria-label={`Bỏ lọc ${chip.label}`}
                    className="rounded-full p-0.5 hover:bg-white/60"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))}
              <button
                type="button"
                onClick={resetFilters}
                className="text-xs font-semibold text-[#00738C] hover:underline"
              >
                Xóa tất cả
              </button>
            </div>
          )}

          {/* Product Grid (3 cols desktop / 2 cols mobile) */}
          {filteredProducts.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#81B0B2] bg-[#EFF2D8]/50 p-10 text-center">
              <p className="text-base font-bold text-[#132A2E]">
                Chưa tìm thấy tác phẩm phù hợp bộ lọc
              </p>
              <p className="mt-1 text-sm text-[#496267]">
                Hãy thử nới lỏng khoảng giá hoặc đặt lại bộ lọc để xem thêm xưởng chế tác.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-4 rounded-full bg-[#00738C] px-5 py-2.5 text-xs font-semibold text-white"
              >
                Đặt lại bộ lọc
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3.5 sm:gap-5 md:grid-cols-3">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  artisan={artisans.find((a) => a.id === product.artisanId)}
                  isWishlisted={wishlist.includes(product.id)}
                  onToggleWishlist={onToggleWishlist}
                  onSelect={onSelectProduct}
                  onSelectArtisan={onSelectArtisan}
                  showShortDesc
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Mobile Bottom Sheet Filter Drawer */}
      {mobileDrawerOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end bg-black/45 lg:hidden"
          onClick={() => setMobileDrawerOpen(false)}
        >
          <div
            className="flex max-h-[82vh] w-full flex-col rounded-t-3xl bg-white"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#EFF2D8] px-5 py-4">
              <h3 className="font-display text-base font-bold text-[#132A2E]">Bộ lọc sản phẩm</h3>
              <button
                type="button"
                onClick={() => setMobileDrawerOpen(false)}
                className="rounded-full p-1.5 text-[#496267] hover:bg-[#EFF2D8]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-5 py-4">
              <FilterControls />
            </div>
            <div className="grid grid-cols-2 gap-3 border-t border-[#EFF2D8] p-4">
              <button
                type="button"
                onClick={resetFilters}
                className="rounded-full border border-[#81B0B2] py-3 text-sm font-semibold text-[#132A2E]"
              >
                Đặt lại
              </button>
              <button
                type="button"
                onClick={() => setMobileDrawerOpen(false)}
                className="rounded-full bg-[#00738C] py-3 text-sm font-semibold text-white"
              >
                Áp dụng ({filteredProducts.length} kết quả)
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
