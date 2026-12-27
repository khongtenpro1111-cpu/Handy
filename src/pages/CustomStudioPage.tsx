import React, { useState } from 'react';
import {
  Box,
  CheckCircle2,
  Clock,
  Leaf,
  Paintbrush,
  ShieldCheck,
  ShoppingBag,
} from 'lucide-react';
import { CraftShape3D, CustomSpec, GlazeFinish, Product } from '../types';
import { formatVND, GLAZE_PALETTE } from '../data/mockData';
import { CraftStage3D } from '../components/CraftStage3D';

interface CustomStudioPageProps {
  products: Product[];
  onAddCustomToCart: (product: Product, spec: CustomSpec, goCheckout: boolean) => void;
}

const STUDIO_FORMS: {
  shape: CraftShape3D;
  label: string;
  basePrice: number;
  leadDays: string;
  productId: string;
  desc: string;
}[] = [
  {
    shape: 'vase',
    label: 'Bình gốm vuốt tay',
    basePrice: 680000,
    leadDays: '4–6 ngày',
    productId: 'prd-01',
    desc: 'Bình cổ cao vuốt tay từ đất sét phù sa, hợp cắm hoa khô và hoa tươi.',
  },
  {
    shape: 'teapot',
    label: 'Ấm trà thủ công',
    basePrice: 890000,
    leadDays: '5–7 ngày',
    productId: 'prd-02',
    desc: 'Dung tích 240ml, giữ nhiệt tốt, vòi rót gọn không đọng nước.',
  },
  {
    shape: 'lamp',
    label: 'Đèn gỗ tiện tay',
    basePrice: 950000,
    leadDays: '5–7 ngày',
    productId: 'prd-03',
    desc: 'Thân gỗ tái chế phủ sáp ong, chao vải lanh ánh sáng vàng ấm.',
  },
  {
    shape: 'mug',
    label: 'Cốc gốm quai tay',
    basePrice: 290000,
    leadDays: '2–3 ngày',
    productId: 'prd-06',
    desc: 'Cốc cà phê 320ml nặn tay, khắc tên cá nhân hóa làm quà tặng.',
  },
  {
    shape: 'frame',
    label: 'Tranh giấy dó đóng khung',
    basePrice: 1250000,
    leadDays: '7–10 ngày',
    productId: 'prd-05',
    desc: 'Ký họa màu nước trên giấy dó Bắc Ninh theo ảnh kỷ niệm gửi riêng.',
  },
];

export const CustomStudioPage: React.FC<CustomStudioPageProps> = ({
  products,
  onAddCustomToCart,
}) => {
  const [selectedForm, setSelectedForm] = useState(STUDIO_FORMS[0]);
  const [glaze, setGlaze] = useState(GLAZE_PALETTE[0]);
  const [finish, setFinish] = useState<GlazeFinish>('gloss');
  const [engraving, setEngraving] = useState('Handy Craft 2026');
  const [note, setNote] = useState('');
  const [showPackaging, setShowPackaging] = useState(false);

  const engravingFee = engraving.trim().length > 0 ? 45000 : 0;
  const estimatedTotal = selectedForm.basePrice + engravingFee;
  const escrowDeposit50 = Math.round(estimatedTotal * 0.5);

  const matchedProduct =
    products.find((p) => p.id === selectedForm.productId) ?? products[0];

  const handleOrder = (goCheckout: boolean) => {
    onAddCustomToCart(
      matchedProduct,
      {
        shape: selectedForm.shape,
        colorName: glaze.name,
        colorHex: glaze.hex,
        finish,
        engravingText: engraving.trim(),
        note: note.trim() || `Thiết kế từ Xưởng 3D Handy (${selectedForm.label})`,
      },
      goCheckout
    );
  };

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-6 pb-16 lg:px-6 lg:py-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#D6EAD4] px-3 py-1 text-xs font-bold text-[#132A2E]">
            <Paintbrush className="h-3.5 w-3.5 text-[#00738C]" />
            Xưởng thử mẫu trực quan 3D
          </span>
          <h1 className="mt-2 font-display text-2xl font-extrabold text-[#132A2E] sm:text-3xl">
            Đặt làm tác phẩm thủ công theo yêu cầu
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-[#496267]">
            Xoay 360°, chọn sắc men tự nhiên, kiểm tra cấu trúc đóng gói 3 lớp chống vỡ và nhận báo
            giá cọc Escrow 50% ngay lập tức trước khi nghệ nhân bắt đầu chế tác.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left 7 cols: Live 3D Interactive Stage */}
        <div className="space-y-4 lg:col-span-7">
          <CraftStage3D
            shape={selectedForm.shape}
            color={glaze.hex}
            finish={finish}
            showPackaging={showPackaging}
            engravingText={engraving}
            heightClass="h-[340px] sm:h-[460px]"
          />

          {/* Packaging Cutaway Exploded Info */}
          <div className="rounded-2xl border border-[#81B0B2]/40 bg-[#EFF2D8] p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-sm font-bold text-[#132A2E]">
                  Kiểm tra quy chuẩn đóng gói 3 lớp chống vỡ (SDG 12)
                </h2>
                <p className="text-xs text-[#496267]">
                  Bật mô phỏng 3D để xem lớp đệm rơm ép, khung định hình và hộp carton tái chế.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowPackaging((v) => !v)}
                className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold transition-colors ${
                  showPackaging
                    ? 'bg-[#00738C] text-white'
                    : 'border border-[#00738C] bg-white text-[#00738C]'
                }`}
              >
                <Box className="h-4 w-4" />
                {showPackaging ? 'Đang bật mô phỏng 3 lớp' : 'Xem đóng gói 3 lớp trên 3D'}
              </button>
            </div>
            <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3">
              {[
                { step: 'Lớp 1', text: 'Giấy tổ ong & đệm rơm khô ôm sát bề mặt men' },
                { step: 'Lớp 2', text: 'Khung bột giấy định hình triệt tiêu lực va đập' },
                { step: 'Lớp 3', text: 'Carton 5 lớp tái chế + Tem Bảo Hiểm Vỡ Hỏng 100%' },
              ].map((l) => (
                <div
                  key={l.step}
                  className="rounded-xl border border-[#81B0B2]/30 bg-white/85 p-2.5 text-xs"
                >
                  <span className="font-bold text-[#00738C]">{l.step}: </span>
                  <span className="text-[#132A2E]">{l.text}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right 5 cols: Configuration Panel */}
        <div className="space-y-5 rounded-2xl border border-[#81B0B2]/40 bg-white p-5 lg:col-span-5">
          {/* Step 1: Shape */}
          <div>
            <p className="mb-2 text-xs font-bold uppercase tracking-wider text-[#00738C]">
              1. Chọn phôi tác phẩm
            </p>
            <div className="grid grid-cols-2 gap-2">
              {STUDIO_FORMS.map((f) => (
                <button
                  key={f.shape}
                  type="button"
                  onClick={() => setSelectedForm(f)}
                  className={`rounded-xl border p-2.5 text-left transition-colors ${
                    selectedForm.shape === f.shape
                      ? 'border-[#00738C] bg-[#D6EAD4]/35'
                      : 'border-[#81B0B2]/35 hover:border-[#81B0B2]'
                  }`}
                >
                  <p className="text-xs font-bold text-[#132A2E]">{f.label}</p>
                  <p className="tabular-nums mt-0.5 text-[11px] font-semibold text-[#00738C]">
                    Từ {formatVND(f.basePrice)}
                  </p>
                </button>
              ))}
            </div>
            <p className="mt-2 text-xs text-[#496267]">{selectedForm.desc}</p>
          </div>

          {/* Step 2: Natural Pigment / Glaze */}
          <div className="border-t border-[#EFF2D8] pt-4">
            <p className="mb-2 text-xs font-bold uppercase tracking-wider text-[#00738C]">
              2. Chọn sắc men / chất liệu tự nhiên
            </p>
            <div className="flex flex-wrap gap-2">
              {GLAZE_PALETTE.map((g) => (
                <button
                  key={g.hex}
                  type="button"
                  onClick={() => setGlaze(g)}
                  className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors ${
                    glaze.hex === g.hex
                      ? 'border-[#00738C] bg-[#EFF2D8] text-[#00738C]'
                      : 'border-[#81B0B2]/40 text-[#496267]'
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
            <p className="mt-1.5 text-[11px] text-[#496267]">{glaze.note}</p>
          </div>

          {/* Step 3: Surface Texture */}
          <div className="border-t border-[#EFF2D8] pt-4">
            <p className="mb-2 text-xs font-bold uppercase tracking-wider text-[#00738C]">
              3. Độ hoàn thiện bề mặt
            </p>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { id: 'gloss', label: 'Men bóng' },
                  { id: 'crackle', label: 'Men rạn cổ' },
                  { id: 'matte', label: 'Mộc nhám' },
                ] as const
              ).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setFinish(f.id)}
                  className={`rounded-xl border py-2 text-xs font-semibold ${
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

          {/* Step 4: Personalization */}
          <div className="space-y-3 border-t border-[#EFF2D8] pt-4">
            <p className="text-xs font-bold uppercase tracking-wider text-[#00738C]">
              4. Khắc tên &amp; Ghi chú xưởng
            </p>
            <input
              type="text"
              maxLength={36}
              value={engraving}
              onChange={(e) => setEngraving(e.target.value)}
              placeholder="Nội dung khắc tên (+45.000đ, để trống nếu không khắc)"
              className="w-full rounded-xl border border-[#81B0B2]/50 bg-[#FAFAF7] px-3.5 py-2.5 text-xs text-[#132A2E] focus:border-[#00738C] focus:bg-white focus:outline-none"
            />
            <textarea
              rows={2}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Yêu cầu thêm về hộp quà, kích thước hoặc ngày cần nhận..."
              className="w-full rounded-xl border border-[#81B0B2]/50 bg-[#FAFAF7] px-3.5 py-2 text-xs text-[#132A2E] focus:border-[#00738C] focus:bg-white focus:outline-none"
            />
          </div>

          {/* Live Summary & Escrow Deposit */}
          <div className="rounded-2xl bg-[#EFF2D8] p-4">
            <div className="flex items-center justify-between text-xs text-[#496267]">
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3.5 w-3.5 text-[#00738C]" />
                Thời gian chế tác dự kiến
              </span>
              <span className="font-bold text-[#132A2E]">{selectedForm.leadDays}</span>
            </div>
            <div className="mt-2 flex items-baseline justify-between">
              <span className="text-xs font-semibold text-[#132A2E]">Tổng dự kiến</span>
              <span className="tabular-nums font-display text-xl font-extrabold text-[#00738C]">
                {formatVND(estimatedTotal)}
              </span>
            </div>
            <div className="mt-1 flex items-center justify-between text-xs text-[#00738C]">
              <span className="inline-flex items-center gap-1 font-medium">
                <ShieldCheck className="h-3.5 w-3.5" />
                Đặt cọc Escrow 50% khi chốt đơn
              </span>
              <span className="tabular-nums font-bold">{formatVND(escrowDeposit50)}</span>
            </div>
          </div>

          <div className="flex gap-2.5">
            <button
              type="button"
              onClick={() => handleOrder(false)}
              className="inline-flex items-center justify-center gap-1.5 rounded-full border-2 border-[#00738C] px-4 py-3 text-xs font-bold text-[#00738C] hover:bg-[#EFF2D8]"
            >
              <ShoppingBag className="h-4 w-4" />
              Lưu giỏ hàng
            </button>
            <button
              type="button"
              onClick={() => handleOrder(true)}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-[#00738C] px-5 py-3 text-xs font-bold text-white hover:bg-[#005A6E]"
            >
              <CheckCircle2 className="h-4 w-4" />
              Đặt làm &amp; Thanh toán Escrow
            </button>
          </div>

          <p className="flex items-center gap-1.5 text-[11px] text-[#496267]">
            <Leaf className="h-3.5 w-3.5 shrink-0 text-[#97A675]" />
            Nghệ nhân sẽ gửi ảnh thành phẩm thực tế cho bạn duyệt trước khi niêm phong hộp 3 lớp.
          </p>
        </div>
      </div>
    </div>
  );
};
