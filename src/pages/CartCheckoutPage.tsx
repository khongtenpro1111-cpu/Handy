import React, { useState } from 'react';
import {
  ArrowRight,
  Banknote,
  CheckCircle2,
  CreditCard,
  Minus,
  PackageCheck,
  Plus,
  QrCode,
  ShieldCheck,
  Trash2,
  Truck,
} from 'lucide-react';
import { CartItem, Order } from '../types';
import { formatVND } from '../data/mockData';

interface CartCheckoutPageProps {
  items: CartItem[];
  defaultBuyerName?: string;
  fragileInsuranceFee?: number;
  onUpdateQty: (id: string, delta: number) => void;
  onRemoveItem: (id: string) => void;
  onPlaceOrder: (payload: {
    buyerName: string;
    phone: string;
    address: string;
    carrier: 'GHN' | 'GHTK' | 'Viettel Post';
    fragileInsurance: boolean;
    paymentMethod: string;
  }) => Order;
  onExplore: () => void;
  onViewOrders: () => void;
}

export const CartCheckoutPage: React.FC<CartCheckoutPageProps> = ({
  items,
  defaultBuyerName,
  fragileInsuranceFee = 35000,
  onUpdateQty,
  onRemoveItem,
  onPlaceOrder,
  onExplore,
  onViewOrders,
}) => {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [fragileInsurance, setFragileInsurance] = useState(true);
  const [carrier, setCarrier] = useState<'GHN' | 'GHTK' | 'Viettel Post'>('GHN');
  const [buyerName, setBuyerName] = useState(defaultBuyerName || 'Nguyễn Thảo Linh');
  const [phone, setPhone] = useState('0912 345 678');
  const [address, setAddress] = useState('42 Trần Hưng Đạo, Quận Hoàn Kiếm, Hà Nội');
  const [paymentMethod, setPaymentMethod] = useState<'MoMo' | 'VNPay' | 'VietQR' | 'Card' | 'COD'>(
    'VietQR'
  );
  const [placedOrder, setPlacedOrder] = useState<Order | null>(null);

  const subtotal = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const hasCustom = items.some((i) => i.orderType === 'custom');
  const shippingFee = items.length > 0 ? 32000 : 0;
  const insuranceFee = items.length > 0 && fragileInsurance ? fragileInsuranceFee : 0;
  const total = subtotal + shippingFee + insuranceFee;
  const isCod = paymentMethod === 'COD';
  const depositNow = isCod ? (hasCustom ? Math.round(total * 0.5) : 0) : hasCustom ? Math.round(total * 0.5) : total;
  const payOnDelivery = isCod ? total - depositNow : 0;

  const handleConfirmPayment = () => {
    const newOrder = onPlaceOrder({
      buyerName,
      phone,
      address,
      carrier,
      fragileInsurance,
      paymentMethod,
    });
    setPlacedOrder(newOrder);
  };

  if (placedOrder) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-12 text-center">
        <div className="rounded-3xl border border-[#81B0B2]/45 bg-white p-8 shadow-xs">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#D6EAD4] text-[#00738C]">
            <CheckCircle2 className="h-9 w-9" />
          </span>
          <h1 className="mt-4 font-display text-2xl font-extrabold text-[#132A2E]">
            {placedOrder.depositPaid === 0
              ? 'Đặt hàng COD thành công'
              : 'Đặt hàng & Nạp quỹ Escrow thành công'}
          </h1>
          <p className="mt-2 text-sm text-[#496267]">
            Mã đơn hàng <strong className="text-[#00738C]">{placedOrder.id}</strong> đã được ghi
            nhận.{' '}
            {placedOrder.depositPaid === 0 ? (
              <>
                Bạn sẽ thanh toán{' '}
                <strong className="tabular-nums text-[#132A2E]">
                  {formatVND(placedOrder.totalAmount)}
                </strong>{' '}
                tiền mặt cho shipper sau khi đồng kiểm hàng nguyên vẹn.
              </>
            ) : (
              <>
                Khoản thanh toán{' '}
                <strong className="tabular-nums text-[#132A2E]">
                  {formatVND(placedOrder.depositPaid)}
                </strong>{' '}
                đang được giữ an toàn trong Quỹ Escrow Handy và chỉ giải ngân sau 48 giờ đồng kiểm
                nguyên vẹn.
              </>
            )}
          </p>
          <div className="mt-5 grid grid-cols-2 gap-3 rounded-2xl bg-[#EFF2D8] p-4 text-left text-xs">
            <div>
              <span className="text-[#496267]">Đơn vị vận chuyển</span>
              <p className="font-bold text-[#132A2E]">{placedOrder.carrier}</p>
            </div>
            <div>
              <span className="text-[#496267]">Bảo hiểm vỡ hỏng 3 lớp</span>
              <p className="font-bold text-[#00738C]">
                {placedOrder.fragileInsurance ? 'Đã kích hoạt (Đền bù 100%)' : 'Tiêu chuẩn'}
              </p>
            </div>
          </div>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={onViewOrders}
              className="rounded-full bg-[#00738C] px-6 py-3 text-sm font-bold text-white hover:bg-[#005A6E]"
            >
              Theo dõi đơn &amp; Quỹ Escrow
            </button>
            <button
              type="button"
              onClick={onExplore}
              className="rounded-full border border-[#81B0B2] px-6 py-3 text-sm font-semibold text-[#132A2E] hover:bg-[#EFF2D8]"
            >
              Tiếp tục khám phá
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-6 pb-20 lg:px-6 lg:py-8">
      {/* 3-Step Progress Stepper */}
      <div className="mb-8 flex items-center justify-center gap-2 sm:gap-4">
        {(
          [
            { id: 1, label: '1. Giỏ hàng' },
            { id: 2, label: '2. Đặt hàng & Vận chuyển' },
            { id: 3, label: '3. Thanh toán an toàn (Escrow)' },
          ] as const
        ).map((s, idx) => (
          <React.Fragment key={s.id}>
            <button
              type="button"
              onClick={() => items.length > 0 && setStep(s.id)}
              className={`rounded-full px-3.5 py-2 text-xs font-bold transition-colors sm:px-4 ${
                step === s.id
                  ? 'bg-[#00738C] text-white'
                  : step > s.id
                    ? 'bg-[#D6EAD4] text-[#00738C]'
                    : 'border border-[#81B0B2]/45 bg-white text-[#496267]'
              }`}
            >
              {s.label}
            </button>
            {idx < 2 && <span className="hidden h-px w-8 bg-[#81B0B2]/50 sm:block" />}
          </React.Fragment>
        ))}
      </div>

      {items.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-[#81B0B2] bg-[#EFF2D8]/50 p-12 text-center">
          <p className="font-display text-lg font-bold text-[#132A2E]">
            Giỏ hàng của bạn đang trống
          </p>
          <p className="mt-1 text-sm text-[#496267]">
            Hãy khám phá các tác phẩm thủ công độc bản hoặc thử mẫu đặt làm riêng 3D.
          </p>
          <button
            type="button"
            onClick={onExplore}
            className="mt-5 rounded-full bg-[#00738C] px-6 py-3 text-sm font-bold text-white"
          >
            Khám phá tác phẩm ngay
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left 65% (8 cols): Items, Fragile 3-Layer Packaging & Shipping */}
          <div className="space-y-5 lg:col-span-8">
            {/* Cart Items List */}
            <div className="rounded-2xl border border-[#81B0B2]/35 bg-white p-5">
              <h2 className="mb-4 font-display text-base font-extrabold text-[#132A2E]">
                Tác phẩm đã chọn ({items.length})
              </h2>
              <div className="divide-y divide-[#EFF2D8]">
                {items.map((item) => (
                  <div key={item.id} className="flex gap-4 py-4 first:pt-0 last:pb-0">
                    <img
                      src={item.product.images[0]}
                      alt={item.product.name}
                      className="h-20 w-20 shrink-0 rounded-xl object-cover sm:h-24 sm:w-24"
                    />
                    <div className="flex flex-1 flex-col justify-between">
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="text-sm font-bold text-[#132A2E]">{item.product.name}</h3>
                          <button
                            type="button"
                            onClick={() => onRemoveItem(item.id)}
                            aria-label="Xóa khỏi giỏ"
                            className="text-[#81B0B2] hover:text-[#C2410C]"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>

                        <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px]">
                          <span
                            className={`rounded-full px-2 py-0.5 font-semibold ${
                              item.orderType === 'custom'
                                ? 'bg-[#00738C] text-white'
                                : 'bg-[#D6EAD4] text-[#132A2E]'
                            }`}
                          >
                            {item.orderType === 'custom' ? 'Đặt làm Custom (Cọc 50%)' : 'Hàng có sẵn'}
                          </span>
                          <span className="text-[#496267]">{item.product.leadTimeLabel}</span>
                        </div>

                        {item.customSpec && (
                          <div className="mt-2 rounded-xl bg-[#FAFAF7] p-2.5 text-xs text-[#496267]">
                            <span className="font-semibold text-[#132A2E]">Tùy chỉnh: </span>
                            {item.customSpec.colorName} ({item.customSpec.finish})
                            {item.customSpec.engravingText &&
                              ` • Khắc: "${item.customSpec.engravingText}"`}
                            {item.customSpec.note && ` • ${item.customSpec.note}`}
                          </div>
                        )}
                      </div>

                      <div className="mt-3 flex items-center justify-between">
                        <span className="tabular-nums text-sm font-extrabold text-[#00738C]">
                          {formatVND(item.product.price * item.quantity)}
                        </span>
                        <div className="inline-flex items-center rounded-full border border-[#81B0B2]/50 bg-[#FAFAF7]">
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.id, -1)}
                            className="p-1.5 text-[#132A2E] hover:text-[#00738C]"
                            aria-label="Giảm số lượng"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="tabular-nums min-w-7 text-center text-xs font-bold">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.id, 1)}
                            className="p-1.5 text-[#132A2E] hover:text-[#00738C]"
                            aria-label="Tăng số lượng"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Highlighted Fragile 3-Layer Protection Add-on (+35.000đ per spec) */}
            <label className="flex cursor-pointer items-start gap-3.5 rounded-2xl border-2 border-[#00738C] bg-[#EFF2D8] p-5">
              <input
                type="checkbox"
                checked={fragileInsurance}
                onChange={(e) => setFragileInsurance(e.target.checked)}
                className="mt-1 h-5 w-5 rounded accent-[#00738C]"
              />
              <div className="flex-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-sm font-extrabold text-[#00738C]">
                    <PackageCheck className="h-4 w-4" />
                    Gói vận chuyển đặc biệt cho hàng thủ công / dễ vỡ (+{formatVND(fragileInsuranceFee)})
                  </span>
                  <span className="rounded-full bg-[#D6EAD4] px-2.5 py-0.5 text-[11px] font-bold text-[#132A2E]">
                    Khuyên dùng cho gốm &amp; tranh
                  </span>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-[#132A2E]">
                  Áp dụng quy chuẩn đóng gói 3 lớp sinh học (giấy tổ ong + rơm ép định hình + hộp
                  carton tái chế) kèm <strong>Tem Bảo Hiểm Vỡ Hỏng 100%</strong>. Đền bù toàn bộ giá
                  trị hoặc chế tác lại miễn phí nếu hư hỏng trong quá trình vận chuyển.
                </p>
              </div>
            </label>

            {/* Step 2: Shipping Address & Carrier */}
            {step >= 2 && (
              <div className="space-y-4 rounded-2xl border border-[#81B0B2]/35 bg-white p-5">
                <h2 className="flex items-center gap-2 font-display text-base font-extrabold text-[#132A2E]">
                  <Truck className="h-4 w-4 text-[#00738C]" />
                  Thông tin nhận hàng &amp; Đơn vị vận chuyển
                </h2>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#496267]">
                      Họ và tên người nhận
                    </label>
                    <input
                      type="text"
                      value={buyerName}
                      onChange={(e) => setBuyerName(e.target.value)}
                      className="w-full rounded-xl border border-[#81B0B2]/50 bg-[#FAFAF7] px-3.5 py-2.5 text-sm text-[#132A2E] focus:border-[#00738C] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#496267]">
                      Số điện thoại
                    </label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full rounded-xl border border-[#81B0B2]/50 bg-[#FAFAF7] px-3.5 py-2.5 text-sm text-[#132A2E] focus:border-[#00738C] focus:outline-none"
                    />
                  </div>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#496267]">
                    Địa chỉ nhận hàng
                  </label>
                  <input
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="w-full rounded-xl border border-[#81B0B2]/50 bg-[#FAFAF7] px-3.5 py-2.5 text-sm text-[#132A2E] focus:border-[#00738C] focus:outline-none"
                  />
                </div>
                <div className="grid grid-cols-3 gap-2.5">
                  {(['GHN', 'GHTK', 'Viettel Post'] as const).map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setCarrier(c)}
                      className={`rounded-xl border-2 p-3 text-left text-xs font-bold transition-colors ${
                        carrier === c
                          ? 'border-[#00738C] bg-[#D6EAD4]/30 text-[#00738C]'
                          : 'border-[#81B0B2]/35 text-[#496267]'
                      }`}
                    >
                      {c}
                      <span className="mt-0.5 block font-normal text-[#496267]">
                        Hỗ trợ đồng kiểm
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Step 3: Payment Methods */}
            {step === 3 && (
              <div className="space-y-4 rounded-2xl border border-[#81B0B2]/35 bg-white p-5">
                <h2 className="flex items-center gap-2 font-display text-base font-extrabold text-[#132A2E]">
                  <CreditCard className="h-4 w-4 text-[#00738C]" />
                  Phương thức thanh toán (Escrow &amp; COD)
                </h2>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
                  {(
                    [
                      { id: 'VietQR', label: 'Chuyển khoản QR', sub: 'Xác nhận tức thì', icon: QrCode },
                      { id: 'MoMo', label: 'Ví MoMo', sub: 'Mở ứng dụng 1 chạm', icon: QrCode },
                      { id: 'VNPay', label: 'VNPay QR', sub: 'Ngân hàng nội địa', icon: QrCode },
                      { id: 'Card', label: 'Thẻ ngân hàng', sub: 'ATM / Visa / Master', icon: CreditCard },
                      {
                        id: 'COD',
                        label: 'Thanh toán khi nhận hàng',
                        sub: hasCustom ? 'Cọc 50% + COD 50%' : 'Đồng kiểm rồi trả tiền',
                        icon: Banknote,
                      },
                    ] as const
                  ).map((m) => {
                    const Icon = m.icon;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setPaymentMethod(m.id)}
                        className={`rounded-xl border-2 p-3 text-left transition-colors ${
                          paymentMethod === m.id
                            ? 'border-[#00738C] bg-[#EFF2D8]'
                            : 'border-[#81B0B2]/35 bg-white hover:border-[#81B0B2]'
                        }`}
                      >
                        <Icon className="mb-1.5 h-4 w-4 text-[#00738C]" />
                        <p className="text-xs font-bold leading-snug text-[#132A2E]">{m.label}</p>
                        <p className="mt-0.5 text-[11px] text-[#496267]">{m.sub}</p>
                      </button>
                    );
                  })}
                </div>

                {isCod && (
                  <div className="rounded-xl border border-[#81B0B2]/40 bg-[#EFF2D8]/80 p-3 text-xs text-[#132A2E]">
                    {hasCustom ? (
                      <p>
                        <strong>Lưu ý đơn đặt làm riêng (COD kết hợp Escrow):</strong> Bạn chỉ cần
                        đặt cọc trước <strong>50% ({formatVND(depositNow)})</strong> qua Escrow để
                        xưởng chuẩn bị nguyên liệu; <strong>50% còn lại ({formatVND(payOnDelivery)})</strong>{' '}
                        thanh toán tiền mặt khi nhận hàng &amp; đồng kiểm nguyên vẹn.
                      </p>
                    ) : (
                      <p>
                        <strong>Thanh toán khi nhận hàng (COD):</strong> Không cần thanh toán trước.
                        Bạn được mở hộp đồng kiểm 3 lớp trước khi trả{' '}
                        <strong className="tabular-nums">{formatVND(total)}</strong> cho đơn vị vận
                        chuyển ({carrier}).
                      </p>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Right 35% (4 cols): Order Summary & Escrow Explanation */}
          <aside className="lg:col-span-4">
            <div className="sticky top-24 space-y-4 rounded-2xl border border-[#81B0B2]/40 bg-white p-5">
              <h2 className="font-display text-base font-extrabold text-[#132A2E]">
                Tóm tắt đơn &amp; Thanh toán Escrow
              </h2>

              <div className="space-y-2.5 text-sm">
                <div className="flex justify-between text-[#496267]">
                  <span>Tạm tính</span>
                  <span className="tabular-nums font-semibold text-[#132A2E]">
                    {formatVND(subtotal)}
                  </span>
                </div>
                <div className="flex justify-between text-[#496267]">
                  <span>Phí bảo hiểm &amp; đóng gói 3 lớp</span>
                  <span className="tabular-nums font-semibold text-[#132A2E]">
                    {formatVND(insuranceFee)}
                  </span>
                </div>
                <div className="flex justify-between text-[#496267]">
                  <span>Phí vận chuyển ({carrier})</span>
                  <span className="tabular-nums font-semibold text-[#132A2E]">
                    {formatVND(shippingFee)}
                  </span>
                </div>

                <div className="border-t border-[#EFF2D8] pt-3">
                  <div className="flex items-baseline justify-between">
                    <span className="font-bold text-[#132A2E]">Tổng cộng</span>
                    <span className="tabular-nums font-display text-xl font-extrabold text-[#00738C]">
                      {formatVND(total)}
                    </span>
                  </div>
                  {isCod && !hasCustom && (
                    <div className="mt-2 rounded-xl bg-[#D6EAD4]/55 p-3 text-xs">
                      <div className="flex items-center justify-between font-bold text-[#00738C]">
                        <span>Thanh toán khi nhận hàng (COD)</span>
                        <span className="tabular-nums">{formatVND(total)}</span>
                      </div>
                      <p className="mt-1 text-[11px] text-[#132A2E]">
                        Thanh toán tiền mặt trực tiếp sau khi đồng kiểm hàng nguyên vẹn.
                      </p>
                    </div>
                  )}
                  {hasCustom && (
                    <div className="mt-2 rounded-xl bg-[#D6EAD4]/55 p-3 text-xs">
                      <div className="flex items-center justify-between font-bold text-[#00738C]">
                        <span>Tiền đặt cọc 50% (thanh toán ngay)</span>
                        <span className="tabular-nums">{formatVND(depositNow)}</span>
                      </div>
                      <p className="mt-1 text-[11px] text-[#132A2E]">
                        50% còn lại ({formatVND(total - depositNow)}){' '}
                        {isCod
                          ? 'thanh toán tiền mặt khi nhận hàng (COD) sau khi đồng kiểm.'
                          : 'thanh toán khi nghệ nhân gửi ảnh hoàn thiện trước khi giao.'}
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {step < 3 ? (
                <button
                  type="button"
                  onClick={() => setStep((s) => (s === 1 ? 2 : 3))}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#00738C] px-6 py-3.5 text-sm font-bold text-white transition-colors hover:bg-[#005A6E]"
                >
                  {step === 1 ? 'TIẾN HÀNH ĐẶT HÀNG' : 'CHỌN PHƯƠNG THỨC THANH TOÁN'}
                  <ArrowRight className="h-4 w-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleConfirmPayment}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#00738C] px-6 py-3.5 text-sm font-bold text-white transition-colors hover:bg-[#005A6E]"
                >
                  {isCod && !hasCustom ? (
                    <>
                      <Banknote className="h-4 w-4" />
                      XÁC NHẬN ĐẶT HÀNG COD ({formatVND(total)})
                    </>
                  ) : (
                    <>
                      <ShieldCheck className="h-4 w-4" />
                      XÁC NHẬN NẠP QUỸ ESCROW ({formatVND(depositNow)})
                    </>
                  )}
                </button>
              )}

              {/* Escrow Guarantee Card */}
              <div className="rounded-xl border border-[#81B0B2]/35 bg-[#EFF2D8] p-3.5 text-xs text-[#132A2E]">
                <p className="flex items-center gap-1.5 font-bold text-[#00738C]">
                  <ShieldCheck className="h-4 w-4" />
                  Cơ chế giữ tiền trung gian Escrow
                </p>
                <p className="mt-1 leading-relaxed text-[#496267]">
                  Tiền của bạn được lưu giữ tại Quỹ trung gian Handy và{' '}
                  <strong className="text-[#132A2E]">chỉ giải ngân sau 48 giờ</strong> kể từ khi bạn
                  đồng kiểm nhận hàng nguyên vẹn.
                </p>
              </div>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
};
