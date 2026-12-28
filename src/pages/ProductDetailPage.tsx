import React, { useState } from 'react';
import {
  ArrowLeft,
  BadgeCheck,
  Box,
  Camera,
  CheckCircle2,
  Clock,
  Heart,
  Leaf,
  MessageSquare,
  PackageCheck,
  Paintbrush,
  Rotate3d,
  ShieldCheck,
  ShoppingBag,
  Star,
  ZoomIn,
} from 'lucide-react';
import { Artisan, CustomSpec, GlazeFinish, Product } from '../types';
import { formatVND, GLAZE_PALETTE } from '../data/mockData';
import { CraftStage3D } from '../components/CraftStage3D';
import { ArtisanChatDrawer } from '../components/ArtisanChatDrawer';

interface ProductDetailPageProps {
  product: Product;
  artisan: Artisan;
  isWishlisted: boolean;
  onToggleWishlist: (id: string) => void;
  onBack: () => void;
  onOpenArtisan: (artisanId: string) => void;
  onAddToCart: (
    product: Product,
    orderType: 'ready' | 'custom',
    customSpec?: CustomSpec,
    goCheckout?: boolean
  ) => void;
}

export const ProductDetailPage: React.FC<ProductDetailPageProps> = ({
  product,
  artisan,
  isWishlisted,
  onToggleWishlist,
  onBack,
  onOpenArtisan,
  onAddToCart,
}) => {
  const [mediaMode, setMediaMode] = useState<'gallery' | '3d'>('gallery');
  const [activeImage, setActiveImage] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const [orderType, setOrderType] = useState<'ready' | 'custom'>(
    product.acceptsCustom ? 'custom' : 'ready'
  );
  const [selectedGlaze, setSelectedGlaze] = useState(
    GLAZE_PALETTE.find((g) => g.hex === product.defaultColor3D) ?? GLAZE_PALETTE[0]
  );
  const [finish, setFinish] = useState<GlazeFinish>(product.defaultFinish3D);
  const [showPackaging3D, setShowPackaging3D] = useState(false);
  const [engravingText, setEngravingText] = useState('');
  const [customNote, setCustomNote] = useState('');
  const [refFileName, setRefFileName] = useState('');
  const [refImageUrl, setRefImageUrl] = useState<string | undefined>(undefined);
  const [reviewWithPhotoOnly, setReviewWithPhotoOnly] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);

  const handleReferencePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setRefFileName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setRefImageUrl(reader.result);
        setMediaMode('3d');
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const filteredReviews = reviewWithPhotoOnly
    ? product.reviews.filter((r) => Boolean(r.photo))
    : product.reviews;

  const buildCustomSpec = (): CustomSpec | undefined => {
    if (orderType !== 'custom') return undefined;
    return {
      shape: product.shape3D,
      colorName: selectedGlaze.name,
      colorHex: selectedGlaze.hex,
      finish,
      engravingText: engravingText.trim(),
      note: customNote.trim(),
      referenceImageName: refFileName || undefined,
    };
  };

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-6 pb-28 lg:px-6 lg:py-8 lg:pb-16">
      {/* Back button */}
      <button
        type="button"
        onClick={onBack}
        className="mb-5 inline-flex items-center gap-1.5 rounded-full border border-[#81B0B2]/45 bg-white px-3.5 py-1.5 text-xs font-semibold text-[#132A2E] transition-colors hover:border-[#00738C] hover:text-[#00738C]"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Quay lại trang trước
      </button>

      {/* Main 50/50 Split */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left 50%: Gallery + Interactive 3D & 3-Layer Packaging Viewer */}
        <div className="space-y-3 lg:col-span-6">
          {/* Switcher between Real Photos & 3D Studio */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex rounded-full border border-[#81B0B2]/45 bg-white p-1">
              <button
                type="button"
                onClick={() => setMediaMode('gallery')}
                className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold transition-colors sm:px-3.5 ${
                  mediaMode === 'gallery'
                    ? 'bg-[#00738C] text-white'
                    : 'text-[#496267] hover:text-[#00738C]'
                }`}
              >
                <Camera className="h-3.5 w-3.5 shrink-0" />
                <span className="sm:hidden">Ảnh xưởng</span>
                <span className="hidden sm:inline">Ảnh xưởng &amp; Đóng gói</span>
              </button>
              <button
                type="button"
                onClick={() => setMediaMode('3d')}
                className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold transition-colors sm:px-3.5 ${
                  mediaMode === '3d'
                    ? 'bg-[#00738C] text-white'
                    : 'text-[#496267] hover:text-[#00738C]'
                }`}
              >
                <Rotate3d className="h-3.5 w-3.5 shrink-0" />
                <span className="sm:hidden">Xem 3D</span>
                <span className="hidden sm:inline">Xem mẫu 3D trực tiếp</span>
              </button>
            </div>

            {mediaMode === '3d' && (
              <button
                type="button"
                onClick={() => setShowPackaging3D((v) => !v)}
                className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                  showPackaging3D
                    ? 'bg-[#97A675] text-white'
                    : 'border border-[#81B0B2] bg-white text-[#00738C]'
                }`}
              >
                <Box className="h-3.5 w-3.5 shrink-0" />
                {showPackaging3D ? 'Ẩn hộp 3 lớp' : 'Đóng gói 3 lớp'}
              </button>
            )}
          </div>

          {mediaMode === 'gallery' ? (
            <>
              <div className="group relative aspect-square overflow-hidden rounded-2xl border border-[#81B0B2]/35 bg-[#EFF2D8]">
                <img
                  src={product.images[activeImage] ?? product.images[0]}
                  alt={product.name}
                  className="h-full w-full object-cover"
                />
                <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
                  <span className="rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-[#132A2E] backdrop-blur-xs">
                    Độc bản &amp; Thủ công
                  </span>
                  {product.acceptsCustom && (
                    <span className="rounded-full bg-[#00738C] px-3 py-1 text-xs font-semibold text-white">
                      Có nhận Custom
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setLightboxOpen(true)}
                  className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1.5 text-xs font-semibold text-[#132A2E] shadow-xs backdrop-blur-xs hover:bg-white"
                >
                  <ZoomIn className="h-3.5 w-3.5 text-[#00738C]" />
                  Phóng to soi men
                </button>
              </div>

              {/* Thumbnails */}
              <div className="grid grid-cols-4 gap-2.5">
                {product.images.map((img, idx) => (
                  <button
                    key={img + idx}
                    type="button"
                    onClick={() => setActiveImage(idx)}
                    className={`aspect-square overflow-hidden rounded-xl border-2 transition-all ${
                      activeImage === idx
                        ? 'border-[#00738C] ring-2 ring-[#00738C]/20'
                        : 'border-transparent opacity-80 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={img}
                      alt={`${product.name} góc ${idx + 1}`}
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            </>
          ) : (
            <div className="space-y-2.5">
              <CraftStage3D
                shape={product.shape3D}
                color={selectedGlaze.hex}
                finish={finish}
                showPackaging={showPackaging3D}
                engravingText={engravingText}
                imageUrl={product.images[activeImage] ?? product.images[0]}
                customPatternUrl={refImageUrl}
                heightClass="h-[380px] sm:h-[460px]"
              />
              <p className="text-xs text-[#496267]">
                Mọi thay đổi sắc men, bề mặt và chữ khắc ở cột bên phải sẽ cập nhật trực tiếp lên mô hình 3D này.
              </p>
            </div>
          )}
        </div>

        {/* Right 50%: Product Info, Customizer & Escrow Protection */}
        <div className="space-y-5 lg:col-span-6">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#496267]">
              <span className="font-semibold text-[#00738C]">{product.categoryLabel}</span>
              <span>•</span>
              <span>{product.origin}</span>
            </div>
            <h1 className="mt-1.5 font-display text-2xl font-extrabold leading-tight text-[#132A2E] sm:text-3xl">
              {product.name}
            </h1>

            {/* Artisan pill + rating */}
            <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#81B0B2]/35 bg-white p-3">
              <button
                type="button"
                onClick={() => onOpenArtisan(artisan.id)}
                className="flex items-center gap-3 text-left"
              >
                <img
                  src={artisan.avatar}
                  alt={artisan.name}
                  className="h-10 w-10 rounded-full object-cover ring-2 ring-[#D6EAD4]"
                />
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-sm font-bold text-[#132A2E] hover:text-[#00738C]">
                      {artisan.studioName}
                    </span>
                    {artisan.verified && (
                      <span className="inline-flex items-center gap-0.5 rounded-full bg-[#D6EAD4] px-2 py-0.5 text-[10px] font-bold text-[#132A2E]">
                        <BadgeCheck className="h-3 w-3 text-[#00738C]" />
                        Verified Artisan
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-[#496267]">
                    {artisan.name} • Đúng hạn {artisan.onTimeRate}%
                  </p>
                </div>
              </button>

              <div className="flex items-center gap-1.5 text-sm font-bold text-[#132A2E]">
                <Star className="h-4 w-4 fill-[#97A675] text-[#97A675]" />
                <span className="tabular-nums">{product.rating.toFixed(1)}</span>
                <span className="tabular-nums text-xs font-normal text-[#496267]">
                  ({product.reviewCount} đánh giá)
                </span>
              </div>
            </div>
          </div>

          {/* Price */}
          <div className="flex items-baseline gap-3">
            <span className="tabular-nums font-display text-3xl font-extrabold text-[#00738C]">
              {formatVND(product.price)}
            </span>
            {product.originalPrice && (
              <span className="tabular-nums text-sm text-[#81B0B2] line-through">
                {formatVND(product.originalPrice)}
              </span>
            )}
            {product.esgLabels.length > 0 && (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#D6EAD4] px-2.5 py-1 text-xs font-semibold text-[#132A2E]">
                <Leaf className="h-3.5 w-3.5 text-[#4d6134]" />
                {product.esgLabels[0]}
              </span>
            )}
          </div>

          {/* 2 Tabs: Ready-made vs Custom */}
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => setOrderType('ready')}
              className={`rounded-2xl border-2 p-3 text-left transition-colors ${
                orderType === 'ready'
                  ? 'border-[#00738C] bg-[#D6EAD4]/30'
                  : 'border-[#81B0B2]/35 bg-white hover:border-[#81B0B2]'
              }`}
            >
              <p className="text-sm font-bold text-[#132A2E]">Hàng có sẵn</p>
              <p className="mt-0.5 text-xs text-[#496267]">
                Giao 2–3 ngày • Còn {product.readyStock} tác phẩm
              </p>
            </button>

            <button
              type="button"
              disabled={!product.acceptsCustom}
              onClick={() => setOrderType('custom')}
              className={`rounded-2xl border-2 p-3 text-left transition-colors ${
                orderType === 'custom'
                  ? 'border-[#00738C] bg-[#D6EAD4]/30'
                  : 'border-[#81B0B2]/35 bg-white hover:border-[#81B0B2]'
              }`}
            >
              <p className="flex items-center gap-1 text-sm font-bold text-[#00738C]">
                <Paintbrush className="h-3.5 w-3.5" />
                Đặt làm theo yêu cầu
              </p>
              <p className="mt-0.5 text-xs text-[#496267]">
                {product.leadTimeLabel} • Cọc Escrow 50%
              </p>
            </button>
          </div>

          {/* Custom Request Form */}
          {orderType === 'custom' && (
            <div className="space-y-4 rounded-2xl border border-[#00738C]/35 bg-white p-4">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-[#132A2E]">Yêu cầu tùy chỉnh (Custom)</h2>
                <button
                  type="button"
                  onClick={() => setMediaMode('3d')}
                  className="text-xs font-semibold text-[#00738C] hover:underline"
                >
                  Xem thử trên mô hình 3D →
                </button>
              </div>

              {/* Glaze/Color Swatches */}
              <div>
                <p className="mb-2 text-xs font-semibold text-[#496267]">
                  Sắc men / Chất liệu:{' '}
                  <span className="text-[#132A2E]">{selectedGlaze.name}</span>
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  {GLAZE_PALETTE.map((g) => (
                    <button
                      key={g.hex}
                      type="button"
                      onClick={() => {
                        setSelectedGlaze(g);
                        setMediaMode('3d');
                      }}
                      className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                        selectedGlaze.hex === g.hex
                          ? 'border-[#00738C] bg-[#EFF2D8] font-semibold text-[#00738C]'
                          : 'border-[#81B0B2]/40 bg-white text-[#496267]'
                      }`}
                    >
                      <span
                        className="h-4 w-4 rounded-full border border-black/15"
                        style={{ backgroundColor: g.hex }}
                      />
                      {g.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* Surface Finish */}
              <div>
                <p className="mb-1.5 text-xs font-semibold text-[#496267]">Bề mặt hoàn thiện</p>
                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      { id: 'gloss', label: 'Men bóng sâu' },
                      { id: 'crackle', label: 'Men rạn cổ' },
                      { id: 'matte', label: 'Mộc nhám lì' },
                    ] as const
                  ).map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => {
                        setFinish(f.id);
                        setMediaMode('3d');
                      }}
                      className={`rounded-xl border py-2 text-xs font-semibold transition-colors ${
                        finish === f.id
                          ? 'border-[#00738C] bg-[#00738C] text-white'
                          : 'border-[#81B0B2]/40 bg-[#FAFAF7] text-[#132A2E]'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Engraving Input */}
              <div>
                <label
                  htmlFor="custom-engraving"
                  className="mb-1 block text-xs font-semibold text-[#496267]"
                >
                  Chữ muốn khắc / Thêu tên / Thông điệp quà tặng
                </label>
                <input
                  id="custom-engraving"
                  type="text"
                  maxLength={36}
                  value={engravingText}
                  onChange={(e) => setEngravingText(e.target.value)}
                  placeholder="Ví dụ: An Yên 2026 • Tặng Minh Anh"
                  className="w-full rounded-xl border border-[#81B0B2]/50 bg-[#FAFAF7] px-3.5 py-2.5 text-sm text-[#132A2E] focus:border-[#00738C] focus:bg-white focus:outline-none"
                />
              </div>

              {/* Extra Note + Reference Photo */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="custom-note"
                    className="mb-1 block text-xs font-semibold text-[#496267]"
                  >
                    Ghi chú thêm cho nghệ nhân
                  </label>
                  <input
                    id="custom-note"
                    type="text"
                    value={customNote}
                    onChange={(e) => setCustomNote(e.target.value)}
                    placeholder="Kích thước, ngày cần nhận..."
                    className="w-full rounded-xl border border-[#81B0B2]/50 bg-[#FAFAF7] px-3 py-2 text-xs text-[#132A2E] focus:border-[#00738C] focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <div className="mb-1 flex items-center justify-between">
                    <label className="block text-xs font-semibold text-[#496267]">
                      Tải ảnh mẫu tham khảo (áp lên 3D)
                    </label>
                    {refImageUrl && (
                      <button
                        type="button"
                        onClick={() => {
                          setRefImageUrl(undefined);
                          setRefFileName('');
                        }}
                        className="text-[11px] font-semibold text-[#C2410C] hover:underline"
                      >
                        Dùng ảnh gốc
                      </button>
                    )}
                  </div>
                  <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-[#00738C]/60 bg-[#EFF2D8]/50 px-3 py-2 text-xs font-semibold text-[#00738C] hover:bg-[#EFF2D8]">
                    <Camera className="h-3.5 w-3.5" />
                    <span className="truncate">
                      {refFileName || 'Chọn ảnh từ thiết bị'}
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handleReferencePhotoUpload}
                    />
                  </label>
                </div>
              </div>
            </div>
          )}

          {/* Desktop Action Buttons */}
          <div className="hidden flex-wrap items-center gap-3 lg:flex">
            <button
              type="button"
              onClick={() => onAddToCart(product, orderType, buildCustomSpec(), true)}
              className="flex-1 rounded-full bg-[#00738C] px-6 py-3.5 text-sm font-bold text-white shadow-sm transition-colors hover:bg-[#005A6E]"
            >
              {orderType === 'custom' ? 'ĐẶT LÀM THEO YÊU CẦU' : 'MUA NGAY'}
            </button>
            <button
              type="button"
              onClick={() => onAddToCart(product, orderType, buildCustomSpec(), false)}
              className="inline-flex items-center gap-2 rounded-full border-2 border-[#00738C] bg-white px-5 py-3 text-sm font-bold text-[#00738C] transition-colors hover:bg-[#EFF2D8]"
            >
              <ShoppingBag className="h-4 w-4" />
              Thêm vào giỏ hàng
            </button>
            <button
              type="button"
              onClick={() => onToggleWishlist(product.id)}
              aria-label="Yêu thích"
              className={`flex h-12 w-12 items-center justify-center rounded-full border transition-colors ${
                isWishlisted
                  ? 'border-[#C2410C] bg-[#FFF7ED] text-[#C2410C]'
                  : 'border-[#81B0B2] bg-white text-[#496267] hover:text-[#00738C]'
              }`}
            >
              <Heart className={`h-5 w-5 ${isWishlisted ? 'fill-current' : ''}`} />
            </button>
          </div>

          {/* Transaction Protection Box (#EFF2D8 per spec) */}
          <div className="space-y-2.5 rounded-2xl border border-[#81B0B2]/40 bg-[#EFF2D8] p-4">
            <p className="text-xs font-bold uppercase tracking-wider text-[#00738C]">
              Bảo vệ giao dịch Handy
            </p>
            <div className="flex items-start gap-2.5 text-xs text-[#132A2E]">
              <PackageCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#00738C]" />
              <span>
                <strong>Bảo hiểm vận chuyển hàng dễ vỡ đền bù 100%</strong> khi chọn gói đóng gói 3
                lớp giấy tổ ong &amp; rơm ép.
              </span>
            </div>
            <div className="flex items-start gap-2.5 text-xs text-[#132A2E]">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#00738C]" />
              <span>
                <strong>Thanh toán trung gian Escrow giữ tiền an toàn</strong> — chỉ giải ngân sau
                48 giờ đồng kiểm nguyên vẹn.
              </span>
            </div>
            <div className="flex items-start gap-2.5 text-xs text-[#132A2E]">
              <Leaf className="mt-0.5 h-4 w-4 shrink-0 text-[#97A675]" />
              <span>
                <strong>Đóng gói thân thiện môi trường</strong> — 100% bao bì giấy tái chế &amp; rơm
                tự nhiên đạt chuẩn SDG 12.
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Below: Craft Story, Specifications Table & Photo Reviews */}
      <div className="mt-10 grid grid-cols-1 gap-8 border-t border-[#81B0B2]/30 pt-8 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          <section className="rounded-2xl border border-[#81B0B2]/35 bg-white p-6">
            <h2 className="font-display text-lg font-extrabold text-[#132A2E]">
              Câu chuyện tác phẩm
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#496267]">{product.story}</p>
            <div className="mt-5 overflow-hidden rounded-xl border border-[#EFF2D8]">
              <table className="w-full text-left text-xs">
                <tbody className="divide-y divide-[#EFF2D8]">
                  <tr>
                    <th className="w-1/3 bg-[#FAFAF7] px-4 py-2.5 font-semibold text-[#496267]">
                      Kích thước &amp; Trọng lượng
                    </th>
                    <td className="px-4 py-2.5 text-[#132A2E]">{product.dimensions}</td>
                  </tr>
                  <tr>
                    <th className="bg-[#FAFAF7] px-4 py-2.5 font-semibold text-[#496267]">
                      Chất liệu chủ đạo
                    </th>
                    <td className="px-4 py-2.5 text-[#132A2E]">{product.materials}</td>
                  </tr>
                  <tr>
                    <th className="bg-[#FAFAF7] px-4 py-2.5 font-semibold text-[#496267]">
                      Xuất xứ chế tác
                    </th>
                    <td className="px-4 py-2.5 text-[#132A2E]">{product.origin}</td>
                  </tr>
                  <tr>
                    <th className="bg-[#FAFAF7] px-4 py-2.5 font-semibold text-[#496267]">
                      Quy chuẩn đóng gói
                    </th>
                    <td className="px-4 py-2.5 text-[#132A2E]">{product.packagingNote}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>
        </div>

        <div className="lg:col-span-5">
          <section className="rounded-2xl border border-[#81B0B2]/35 bg-white p-6">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-lg font-extrabold text-[#132A2E]">
                Đánh giá thực tế ({product.reviews.length})
              </h2>
              <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-[#00738C]">
                <input
                  type="checkbox"
                  checked={reviewWithPhotoOnly}
                  onChange={(e) => setReviewWithPhotoOnly(e.target.checked)}
                  className="accent-[#00738C]"
                />
                Có ảnh mở hộp
              </label>
            </div>

            {filteredReviews.length === 0 ? (
              <p className="mt-4 text-xs text-[#496267]">
                Chưa có đánh giá phù hợp bộ lọc. Các đánh giá trên Handy chỉ mở sau khi đơn hoàn tất
                đồng kiểm Escrow.
              </p>
            ) : (
              <div className="mt-4 space-y-4">
                {filteredReviews.map((rev) => (
                  <div
                    key={rev.id}
                    className="rounded-xl border border-[#EFF2D8] bg-[#FAFAF7] p-4"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-[#132A2E]">{rev.author}</span>
                      <span className="text-[#496267]">{rev.date}</span>
                    </div>
                    <div className="mt-1 flex items-center gap-2">
                      <span className="flex text-[#97A675]">
                        {Array.from({ length: rev.rating }).map((_, i) => (
                          <Star key={i} className="h-3.5 w-3.5 fill-current" />
                        ))}
                      </span>
                      {rev.isCustomOrder && (
                        <span className="rounded-full bg-[#D6EAD4] px-2 py-0.5 text-[10px] font-semibold text-[#132A2E]">
                          Đơn đặt Custom
                        </span>
                      )}
                      {rev.verifiedPurchase && (
                        <span className="inline-flex items-center gap-0.5 text-[10px] font-medium text-[#00738C]">
                          <CheckCircle2 className="h-3 w-3" />
                          Đã đồng kiểm
                        </span>
                      )}
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-[#132A2E]">{rev.comment}</p>
                    {rev.photo && (
                      <img
                        src={rev.photo}
                        alt="Ảnh mở hộp thực tế"
                        className="mt-2.5 h-16 w-16 rounded-lg object-cover"
                      />
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>

      {/* Mobile Sticky Bottom Action Bar (per Mobile PWA spec) */}
      <div className="fixed bottom-[60px] left-0 right-0 z-40 border-t border-[#81B0B2]/40 bg-white px-3 py-2.5 shadow-lg lg:hidden">
        <div className="mx-auto flex max-w-md items-center gap-2">
          <button
            type="button"
            onClick={() => setChatOpen(true)}
            className="flex h-11 w-11 shrink-0 flex-col items-center justify-center rounded-xl border border-[#81B0B2]/50 text-[#00738C]"
            aria-label="Chat trực tiếp với nghệ nhân"
          >
            <MessageSquare className="h-4 w-4" />
            <span className="text-[9px] font-semibold">Chat</span>
          </button>
          <button
            type="button"
            onClick={() => onAddToCart(product, orderType, buildCustomSpec(), false)}
            className="flex h-11 shrink-0 items-center justify-center gap-1 rounded-xl border border-[#00738C] px-3 text-xs font-bold text-[#00738C]"
          >
            <ShoppingBag className="h-4 w-4" />
            Thêm giỏ
          </button>
          <button
            type="button"
            onClick={() => onAddToCart(product, orderType, buildCustomSpec(), true)}
            className="flex h-11 flex-1 items-center justify-center whitespace-nowrap rounded-xl bg-[#00738C] px-4 text-xs font-bold text-white"
          >
            {orderType === 'custom' ? 'ĐẶT LÀM NGAY' : 'MUA NGAY'}
          </button>
        </div>
      </div>

      {/* Floating Direct Chat Button (Desktop only — mobile uses the sticky Chat button above) */}
      {!chatOpen && (
        <button
          type="button"
          onClick={() => setChatOpen(true)}
          aria-label={`Chat trực tiếp với ${artisan.studioName}`}
          className="fixed bottom-6 right-6 z-40 hidden items-center gap-2.5 rounded-full bg-[#00738C] py-2 pl-2 pr-4 text-xs font-bold text-white shadow-xl transition-transform hover:scale-[1.03] hover:bg-[#005A6E] lg:inline-flex"
        >
          <span className="relative h-8 w-8 shrink-0">
            <img
              src={artisan.avatar}
              alt={artisan.name}
              className="h-8 w-8 rounded-full border-2 border-white object-cover"
            />
            <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-[#00738C] bg-[#D6EAD4]" />
          </span>
          <span className="flex flex-col text-left leading-tight">
            <span>Chat trực tiếp</span>
            <span className="text-[10px] font-normal text-[#D6EAD4]">{artisan.studioName}</span>
          </span>
        </button>
      )}

      {/* Live Direct Chat Drawer with Artisan */}
      {chatOpen && (
        <ArtisanChatDrawer
          artisan={artisan}
          productName={product.name}
          customSummary={
            orderType === 'custom'
              ? `${product.name} — ${selectedGlaze.name} (${finish})${engravingText.trim() ? `, khắc: "${engravingText.trim()}"` : ''}`
              : undefined
          }
          customImageUrl={refImageUrl}
          onClose={() => setChatOpen(false)}
        />
      )}

      {/* Lightbox Modal */}
      {lightboxOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
          onClick={() => setLightboxOpen(false)}
        >
          <img
            src={product.images[activeImage] ?? product.images[0]}
            alt={product.name}
            className="max-h-[85vh] max-w-full rounded-2xl object-contain"
          />
        </div>
      )}
    </div>
  );
};
