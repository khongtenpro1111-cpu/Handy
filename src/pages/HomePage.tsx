import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Box,
  Leaf,
  PackageCheck,
  Paintbrush,
  ShieldCheck,
  Store,
} from 'lucide-react';
import { Artisan, BuyerPage, CraftCategoryId, CraftShape3D, Product } from '../types';
import { CATEGORY_META, GLAZE_PALETTE } from '../data/mockData';
import { CraftStage3D } from '../components/CraftStage3D';
import { ProductCard } from '../components/ProductCard';

interface HomePageProps {
  products: Product[];
  artisans: Artisan[];
  wishlist: string[];
  onToggleWishlist: (id: string) => void;
  onSelectProduct: (product: Product) => void;
  onSelectCategory: (cat: CraftCategoryId) => void;
  onSelectArtisan: (artisanId: string) => void;
  onNavigate: (page: BuyerPage) => void;
}

const HERO_MODELS: { shape: CraftShape3D; label: string; color: string }[] = [
  { shape: 'vase', label: 'Bình gốm men ngọc', color: '#00738C' },
  { shape: 'teapot', label: 'Ấm trà men rêu', color: '#97A675' },
  { shape: 'lamp', label: 'Đèn gỗ tiện tay', color: '#C29B7B' },
  { shape: 'frame', label: 'Tranh giấy dó', color: '#81B0B2' },
];

export const HomePage: React.FC<HomePageProps> = ({
  products,
  artisans,
  wishlist,
  onToggleWishlist,
  onSelectProduct,
  onSelectCategory,
  onSelectArtisan,
  onNavigate,
}) => {
  const [heroShape, setHeroShape] = useState<CraftShape3D>('vase');
  const [heroColor, setHeroColor] = useState<string>('#00738C');
  const [showPackaging, setShowPackaging] = useState<boolean>(false);

  // Silky GPU-eased card-by-card carousel on mobile (with swipe support)
  const [activeCatIdx, setActiveCatIdx] = useState(0);
  const [dragOffsetPx, setDragOffsetPx] = useState(0);
  const [isDraggingCat, setIsDraggingCat] = useState(false);
  const touchStartXRef = useRef<number | null>(null);
  const pauseAutoRef = useRef<boolean>(false);

  useEffect(() => {
    const timer = window.setInterval(() => {
      if (pauseAutoRef.current) return;
      setActiveCatIdx((prev) => (prev + 1) % CATEGORY_META.length);
    }, 3500);
    return () => window.clearInterval(timer);
  }, []);

  const handleCatTouchStart = (e: React.TouchEvent) => {
    pauseAutoRef.current = true;
    touchStartXRef.current = e.touches[0].clientX;
    setIsDraggingCat(true);
    setDragOffsetPx(0);
  };

  const handleCatTouchMove = (e: React.TouchEvent) => {
    if (touchStartXRef.current === null) return;
    const dx = e.touches[0].clientX - touchStartXRef.current;
    setDragOffsetPx(dx);
  };

  const handleCatTouchEnd = () => {
    if (touchStartXRef.current !== null) {
      if (dragOffsetPx < -45) {
        setActiveCatIdx((prev) => (prev + 1) % CATEGORY_META.length);
      } else if (dragOffsetPx > 45) {
        setActiveCatIdx((prev) => (prev - 1 + CATEGORY_META.length) % CATEGORY_META.length);
      }
    }
    touchStartXRef.current = null;
    setIsDraggingCat(false);
    setDragOffsetPx(0);
    window.setTimeout(() => {
      pauseAutoRef.current = false;
    }, 3500);
  };

  return (
    <div className="space-y-12 pb-16 lg:space-y-16">
      {/* 1. Hero Banner (2-col desktop, stacked mobile) — #EFF2D8 to #D6EAD4 */}
      <section className="handy-grain border-b border-[#81B0B2]/30 bg-gradient-to-br from-[#EFF2D8] via-[#EFF2D8] to-[#D6EAD4]/85">
        <div className="mx-auto grid max-w-[1280px] grid-cols-1 items-center gap-8 px-4 py-8 lg:grid-cols-12 lg:gap-10 lg:px-6 lg:py-14">
          {/* Left Copy */}
          <div className="min-w-0 space-y-5 lg:col-span-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#81B0B2]/50 bg-white/85 px-3.5 py-1.5 text-xs font-semibold text-[#00738C]">
              <Leaf className="h-3.5 w-3.5 text-[#97A675]" />
              Khởi nghiệp xanh &amp; Chế tác thủ công độc bản • SDG 8 &amp; 12
            </div>

            <h1 className="font-display text-2xl font-extrabold leading-[1.2] tracking-tight text-[#132A2E] sm:text-3xl lg:text-[38px]">
              <span className="text-[#00738C]">Handy</span> – Nền tảng kỹ thuật số hỗ trợ cá nhân
              khởi nghiệp và thương mại hóa sản phẩm thủ công
            </h1>

            <p className="max-w-xl text-sm leading-relaxed text-[#496267] sm:text-base">
              Kết nối trực tiếp xưởng chế tác thủ công, sinh viên sáng tạo và doanh nghiệp mới với
              người yêu đồ độc bản. Thử mẫu đặt làm riêng bằng mô hình 3D trực tiếp, thanh toán giữ
              tiền Escrow 48 giờ và bảo hiểm vỡ hỏng 100%.
            </p>

            {/* Primary CTA */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => onNavigate('explore')}
                className="inline-flex min-h-[46px] items-center gap-2 rounded-full bg-[#00738C] px-6 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#005A6E]"
              >
                Khám phá ngay
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>

            {/* Key Numbers */}
            <div className="grid grid-cols-3 gap-4 border-t border-[#81B0B2]/35 pt-5">
              <div>
                <p className="tabular-nums font-display text-xl font-extrabold text-[#00738C] sm:text-2xl">
                  677+
                </p>
                <p className="text-xs text-[#496267]">Xưởng &amp; nghệ nhân xác thực</p>
              </div>
              <div>
                <p className="tabular-nums font-display text-xl font-extrabold text-[#00738C] sm:text-2xl">
                  100%
                </p>
                <p className="text-xs text-[#496267]">Bảo hiểm vỡ hỏng 3 lớp</p>
              </div>
              <div>
                <p className="tabular-nums font-display text-xl font-extrabold text-[#00738C] sm:text-2xl">
                  48 giờ
                </p>
                <p className="text-xs text-[#496267]">Giữ tiền Escrow đồng kiểm</p>
              </div>
            </div>
          </div>

          {/* Right Interactive 3D Craft Stage */}
          <div className="min-w-0 space-y-3 lg:col-span-6">
            <CraftStage3D
              shape={heroShape}
              color={heroColor}
              finish="gloss"
              showPackaging={showPackaging}
              imageUrl={
                heroShape === 'frame'
                  ? 'https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=900&q=80'
                  : undefined
              }
              heightClass="h-[290px] sm:h-[370px] lg:h-[410px]"
            />

            {/* Interactive Controls beneath 3D Stage */}
            <div className="flex flex-col gap-2.5 rounded-2xl border border-[#81B0B2]/35 bg-white/90 p-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
              <div className="flex flex-wrap items-center gap-1.5">
                {HERO_MODELS.map((m) => (
                  <button
                    key={m.shape}
                    type="button"
                    onClick={() => {
                      setHeroShape(m.shape);
                      setHeroColor(m.color);
                    }}
                    className={`rounded-full px-2.5 py-1.5 text-[11px] font-semibold transition-colors sm:px-3 sm:text-xs ${
                      heroShape === m.shape
                        ? 'bg-[#00738C] text-white'
                        : 'bg-[#EFF2D8] text-[#132A2E] hover:bg-[#D6EAD4]'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  {GLAZE_PALETTE.slice(0, 4).map((g) => (
                    <button
                      key={g.hex}
                      type="button"
                      onClick={() => setHeroColor(g.hex)}
                      title={g.name}
                      aria-label={`Chọn màu ${g.name}`}
                      className={`h-6 w-6 rounded-full border-2 transition-transform ${
                        heroColor === g.hex
                          ? 'scale-110 border-[#00738C]'
                          : 'border-white shadow-xs'
                      }`}
                      style={{ backgroundColor: g.hex }}
                    />
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => setShowPackaging((v) => !v)}
                  className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-[11px] font-semibold transition-colors sm:text-xs ${
                    showPackaging
                      ? 'bg-[#97A675] text-white'
                      : 'border border-[#81B0B2] text-[#00738C] hover:bg-[#EFF2D8]'
                  }`}
                >
                  <Box className="h-3.5 w-3.5 shrink-0" />
                  {showPackaging ? 'Ẩn hộp 3 lớp' : 'Xem đóng gói 3 lớp'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Explore by Category (4-col desktop, horizontal scroll mobile) */}
      <section className="mx-auto max-w-[1280px] px-4 lg:px-6">
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#97A675]">
              4 nhóm ngành thủ công chủ lực
            </p>
            <h2 className="mt-1 font-display text-2xl font-extrabold text-[#132A2E] sm:text-3xl">
              Khám phá theo Danh mục
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('explore')}
            className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-[#00738C] hover:underline"
          >
            Xem tất cả
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        {/* Mobile: Silky GPU-eased centered card-by-card slide carousel */}
        <div
          className="overflow-hidden lg:hidden"
          onTouchStart={handleCatTouchStart}
          onTouchMove={handleCatTouchMove}
          onTouchEnd={handleCatTouchEnd}
          onTouchCancel={handleCatTouchEnd}
        >
          <div
            className="flex"
            style={{
              transform: `translate3d(calc(-${activeCatIdx * 100}% + ${dragOffsetPx}px), 0, 0)`,
              transition: isDraggingCat
                ? 'none'
                : 'transform 700ms cubic-bezier(0.22, 1, 0.36, 1)',
              willChange: 'transform',
            }}
          >
            {CATEGORY_META.map((cat) => (
              <div key={cat.id} className="w-full shrink-0 px-1">
                <button
                  type="button"
                  onClick={() => onSelectCategory(cat.id)}
                  className="group relative mx-auto flex h-full w-full max-w-[340px] flex-col overflow-hidden rounded-2xl border border-[#81B0B2]/35 bg-white text-left shadow-xs"
                >
                  <div className="aspect-[4/3] w-full overflow-hidden bg-[#EFF2D8]">
                    <img
                      src={cat.image}
                      alt={cat.title}
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="flex flex-1 flex-col justify-between bg-[#00738C] p-4 text-white">
                    <h3 className="text-sm font-bold leading-snug">{cat.title}</h3>
                    <p className="mt-2 flex items-center justify-between text-xs text-[#D6EAD4]">
                      <span className="tabular-nums">
                        {cat.artisanCount} doanh nghiệp &amp; nghệ nhân
                      </span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </p>
                  </div>
                </button>
              </div>
            ))}
          </div>

          {/* Smooth indicator dots */}
          <div className="mt-3.5 flex items-center justify-center gap-1.5">
            {CATEGORY_META.map((cat, idx) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveCatIdx(idx)}
                aria-label={`Chuyển đến danh mục ${cat.shortTitle}`}
                className={`h-2 rounded-full transition-all duration-300 ${
                  activeCatIdx === idx ? 'w-6 bg-[#00738C]' : 'w-2 bg-[#81B0B2]/50'
                }`}
              />
            ))}
          </div>
        </div>

        {/* Desktop: 4-column static grid */}
        <div className="hidden lg:grid lg:grid-cols-4 lg:gap-6">
          {CATEGORY_META.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => onSelectCategory(cat.id)}
              className="group relative flex flex-col overflow-hidden rounded-2xl border border-[#81B0B2]/35 bg-white text-left transition-all duration-200 hover:shadow-md"
            >
              <div className="aspect-[4/3] w-full overflow-hidden bg-[#EFF2D8]">
                <img
                  src={cat.image}
                  alt={cat.title}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />
              </div>
              <div className="flex flex-1 flex-col justify-between bg-[#00738C] p-4 text-white">
                <h3 className="text-[15px] font-bold leading-snug">{cat.title}</h3>
                <p className="mt-2 flex items-center justify-between text-xs text-[#D6EAD4]">
                  <span className="tabular-nums">{cat.artisanCount} doanh nghiệp &amp; nghệ nhân</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* 3. Featured Custom & ESG Products (4-col desktop, 2-col mobile) */}
      <section className="mx-auto max-w-[1280px] px-4 lg:px-6">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#97A675]">
              Tuyển chọn từ các xưởng khởi nghiệp xác thực
            </p>
            <h2 className="mt-1 font-display text-2xl font-extrabold text-[#132A2E] sm:text-3xl">
              Tác phẩm Đặt làm Nổi bật
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('custom-studio')}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#EFF2D8] px-4 py-2 text-xs font-semibold text-[#00738C] transition-colors hover:bg-[#D6EAD4]"
          >
            <Paintbrush className="h-3.5 w-3.5" />
            Mở Xưởng Thử Mẫu 3D
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3.5 sm:gap-5 lg:grid-cols-4 lg:gap-6">
          {products.slice(0, 8).map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              artisan={artisans.find((a) => a.id === product.artisanId)}
              isWishlisted={wishlist.includes(product.id)}
              onToggleWishlist={onToggleWishlist}
              onSelect={onSelectProduct}
              onSelectArtisan={onSelectArtisan}
            />
          ))}
        </div>
      </section>

      {/* 4. Trust Bar (4 pillars — click navigates to Policies) */}
      <section className="mx-auto max-w-[1280px] px-4 lg:px-6">
        <div className="rounded-3xl border border-[#81B0B2]/40 bg-[#EFF2D8] p-5 sm:p-8">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-xl font-extrabold text-[#132A2E] sm:text-2xl">
              Cam kết Uy tín từ Handy
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('policies')}
              className="text-xs font-semibold text-[#00738C] hover:underline"
            >
              Xem chi tiết quy chuẩn &amp; FAQ →
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                icon: ShieldCheck,
                title: 'Thanh toán trung gian Escrow bảo vệ 2 bên',
                desc: 'Giữ tiền an toàn 48 giờ sau đồng kiểm nhận hàng; cọc 50% chống bom hàng đơn Custom.',
              },
              {
                icon: PackageCheck,
                title: 'Bảo hiểm vỡ hỏng 100% hàng thủ công',
                desc: 'Quy chuẩn đóng gói 3 lớp giấy tổ ong & rơm ép, hoàn tiền hoặc chế tác mới miễn phí.',
              },
              {
                icon: Store,
                title: 'Hỗ trợ khởi nghiệp & doanh nghiệp mới',
                desc: 'Mở gian hàng 0đ không cần lập trình, phí sàn minh bạch 3–5%, quản lý lịch chế tác gọn nhẹ.',
              },
              {
                icon: Leaf,
                title: 'SDG 8 & 12: Khởi nghiệp xanh & Bền vững',
                desc: 'Kiểm duyệt Nhãn Xanh ESG cho vật liệu tự nhiên, tái chế và bao bì không nhựa.',
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.title}
                  type="button"
                  onClick={() => onNavigate('policies')}
                  className="flex flex-col items-start rounded-2xl border border-[#81B0B2]/30 bg-white p-5 text-left transition-colors hover:border-[#00738C]"
                >
                  <span className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-[#D6EAD4] text-[#00738C]">
                    <Icon className="h-5 w-5" />
                  </span>
                  <h3 className="text-sm font-bold text-[#132A2E]">{item.title}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#496267]">{item.desc}</p>
                </button>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
};
