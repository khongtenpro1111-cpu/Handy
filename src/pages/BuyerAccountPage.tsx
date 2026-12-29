import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  ChevronDown,
  Clock,
  Heart,
  LogIn,
  MapPin,
  Package,
  PackageCheck,
  Pencil,
  Phone,
  ShieldCheck,
  Store,
  Trash2,
  Truck,
  Upload,
  User,
} from 'lucide-react';
import { Artisan, Order, Product } from '../types';
import { formatVND } from '../data/mockData';
import { ProductCard } from '../components/ProductCard';

export interface BuyerProfileData {
  name: string;
  email: string;
  phone: string;
  address: string;
  deliveryNote: string;
  avatar?: string;
}

interface BuyerAccountPageProps {
  isLoggedIn: boolean;
  userName: string;
  userEmail: string;
  userAvatar?: string;
  userRoleLabel: string;
  canAccessSeller: boolean;
  orders: Order[];
  wishlistProducts: Product[];
  artisans: Artisan[];
  onConfirmReceived: (orderId: string) => void;
  onSubmitFragileClaim: (order: Order, reason: string) => void;
  onToggleWishlist: (id: string) => void;
  onSelectProduct: (p: Product) => void;
  onSwitchToSeller: () => void;
  onOpenLogin: () => void;
  onOpenKyc: () => void;
  onUpdateProfile: (profile: BuyerProfileData) => void;
}

const STATUS_LABEL: Record<Order['status'], { text: string; tone: string }> = {
  pending: { text: 'Chờ xác nhận', tone: 'bg-[#EFF2D8] text-[#132A2E]' },
  crafting: { text: 'Đang chế tác', tone: 'bg-[#D6EAD4] text-[#00738C]' },
  shipping: { text: 'Đang giao hàng', tone: 'bg-[#EFF2D8] text-[#00738C]' },
  inspecting_48h: { text: 'Chờ đồng kiểm 48h', tone: 'bg-[#00738C] text-white' },
  completed: { text: 'Hoàn thành • Đã giải ngân', tone: 'bg-[#D6EAD4] text-[#132A2E]' },
  disputed: { text: 'Đang giám định bảo hiểm', tone: 'bg-[#FEE2E2] text-[#991B1B]' },
};

const ORDER_TIMELINE_STEPS: { id: Order['status']; label: string }[] = [
  { id: 'pending', label: 'Đặt đơn' },
  { id: 'crafting', label: 'Đang chế tác' },
  { id: 'shipping', label: 'Đang giao' },
  { id: 'inspecting_48h', label: 'Đồng kiểm 48h' },
  { id: 'completed', label: 'Hoàn thành' },
];

const getStepIndex = (status: Order['status']) => {
  if (status === 'pending') return 0;
  if (status === 'crafting') return 1;
  if (status === 'shipping') return 2;
  if (status === 'inspecting_48h' || status === 'disputed') return 3;
  return 4;
};

export const BuyerAccountPage: React.FC<BuyerAccountPageProps> = ({
  isLoggedIn,
  userName,
  userEmail,
  userAvatar,
  userRoleLabel,
  canAccessSeller,
  orders,
  wishlistProducts,
  artisans,
  onConfirmReceived,
  onSubmitFragileClaim,
  onToggleWishlist,
  onSelectProduct,
  onSwitchToSeller,
  onOpenLogin,
  onOpenKyc,
  onUpdateProfile,
}) => {
  const [tab, setTab] = useState<'orders' | 'wishlist' | 'profile'>('orders');
  const [orderFilter, setOrderFilter] = useState<'all' | Order['status']>('all');
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);
  const [claimOrder, setClaimOrder] = useState<Order | null>(null);
  const [claimReason, setClaimReason] = useState('');

  // Editable personal profile & address state
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [profileName, setProfileName] = useState(userName);
  const [profileEmail, setProfileEmail] = useState(userEmail);
  const [profileAvatar, setProfileAvatar] = useState<string | undefined>(userAvatar);
  const [profilePhone, setProfilePhone] = useState('0912 345 678');
  const [profileAddress, setProfileAddress] = useState(
    '42 Trần Hưng Đạo, Quận Hoàn Kiếm, Hà Nội'
  );
  const [profileNote, setProfileNote] = useState('Gọi trước 15 phút khi giao hàng đồng kiểm');
  const [profileSaved, setProfileSaved] = useState(false);

  useEffect(() => {
    setProfileName(userName);
    setProfileEmail(userEmail);
    setProfileAvatar(userAvatar);
  }, [userName, userEmail, userAvatar]);

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>, autoSave = false) => {
    const file = e.target.files?.[0];
    if (!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== 'string') return;
      const img = new Image();
      img.onload = () => {
        const size = 256;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        let nextAvatar = reader.result as string;
        if (ctx) {
          const minSide = Math.min(img.width, img.height);
          const sx = (img.width - minSide) / 2;
          const sy = (img.height - minSide) / 2;
          ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
          nextAvatar = canvas.toDataURL('image/jpeg', 0.85);
        }
        setProfileAvatar(nextAvatar);
        if (autoSave) {
          onUpdateProfile({
            name: profileName.trim() || userName,
            email: profileEmail.trim() || userEmail,
            phone: profilePhone.trim(),
            address: profileAddress.trim(),
            deliveryNote: profileNote.trim(),
            avatar: nextAvatar,
          });
        }
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!profileName.trim() || !profileEmail.trim()) return;
    onUpdateProfile({
      name: profileName.trim(),
      email: profileEmail.trim(),
      phone: profilePhone.trim(),
      address: profileAddress.trim(),
      deliveryNote: profileNote.trim(),
      avatar: profileAvatar,
    });
    setIsEditingProfile(false);
    setProfileSaved(true);
    window.setTimeout(() => setProfileSaved(false), 3000);
  };

  const handleClaimSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!claimOrder || !claimReason.trim()) return;
    onSubmitFragileClaim(claimOrder, claimReason.trim());
    setClaimOrder(null);
    setClaimReason('');
  };

  if (!isLoggedIn) {
    return (
      <div className="mx-auto max-w-lg px-4 py-14 text-center">
        <div className="rounded-3xl border border-[#81B0B2]/45 bg-white p-8 shadow-xs">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#EFF2D8] text-[#00738C]">
            <User className="h-7 w-7" />
          </span>
          <h1 className="mt-4 font-display text-xl font-extrabold text-[#132A2E]">
            Đăng nhập để xem tài khoản &amp; đơn hàng
          </h1>
          <p className="mt-2 text-xs leading-relaxed text-[#496267]">
            Thông tin đơn hàng, đồng kiểm Escrow 48h, sổ địa chỉ và danh sách tác phẩm yêu thích
            chỉ hiển thị sau khi bạn đăng nhập tài khoản Handy.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={onOpenLogin}
              className="inline-flex items-center gap-2 rounded-full bg-[#00738C] px-6 py-3 text-xs font-bold text-white transition-colors hover:bg-[#005A6E]"
            >
              <LogIn className="h-4 w-4" />
              Đăng nhập ngay
            </button>
            <button
              type="button"
              onClick={onOpenKyc}
              className="inline-flex items-center gap-2 rounded-full border border-[#00738C] bg-[#EFF2D8] px-5 py-3 text-xs font-bold text-[#00738C] hover:bg-[#D6EAD4]"
            >
              <Store className="h-4 w-4" />
              Đăng ký khởi nghiệp (0đ)
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-6 pb-20 lg:px-6 lg:py-8">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Sidebar */}
        <aside className="space-y-4 lg:col-span-3">
          <div className="rounded-2xl border border-[#81B0B2]/40 bg-white p-5">
            <div className="flex items-center gap-3">
              <label
                title="Đổi ảnh đại diện"
                className="group relative flex h-12 w-12 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-full bg-[#00738C] font-display text-lg font-extrabold text-white"
              >
                {profileAvatar ? (
                  <img
                    src={profileAvatar}
                    alt={userName}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  userName.charAt(0).toUpperCase()
                )}
                <span className="absolute inset-0 flex items-center justify-center bg-black/45 opacity-0 transition-opacity group-hover:opacity-100">
                  <Camera className="h-4 w-4 text-white" />
                </span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => handleAvatarUpload(e, true)}
                />
              </label>
              <div className="min-w-0">
                <h1 className="truncate text-sm font-bold text-[#132A2E]">{userName}</h1>
                <p className="text-xs text-[#496267]">{userRoleLabel}</p>
              </div>
            </div>

            <nav className="mt-5 space-y-1.5">
              {(
                [
                  { id: 'orders', label: `Đơn hàng & Escrow (${orders.length})`, icon: Package },
                  {
                    id: 'wishlist',
                    label: `Tác phẩm yêu thích (${wishlistProducts.length})`,
                    icon: Heart,
                  },
                  { id: 'profile', label: 'Hồ sơ & Sổ địa chỉ', icon: User },
                ] as const
              ).map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setTab(item.id)}
                    className={`flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-left text-xs font-bold transition-colors ${
                      tab === item.id
                        ? 'bg-[#00738C] text-white'
                        : 'text-[#132A2E] hover:bg-[#EFF2D8]'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    {item.label}
                  </button>
                );
              })}
            </nav>

            {canAccessSeller ? (
              <button
                type="button"
                onClick={onSwitchToSeller}
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-[#00738C] bg-[#EFF2D8] py-2.5 text-xs font-bold text-[#00738C] hover:bg-[#D6EAD4]"
              >
                <Store className="h-4 w-4" />
                Chuyển sang Kênh Người bán
              </button>
            ) : (
              <button
                type="button"
                onClick={onOpenKyc}
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-[#00738C] bg-[#EFF2D8] py-2.5 text-xs font-bold text-[#00738C] hover:bg-[#D6EAD4]"
              >
                <Store className="h-4 w-4" />
                Đăng ký mở gian hàng 0đ (KYC)
              </button>
            )}
          </div>
        </aside>

        {/* Main Content */}
        <div className="lg:col-span-9">
          {tab === 'orders' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-display text-xl font-extrabold text-[#132A2E]">
                  Quản lý đơn hàng &amp; Đồng kiểm 48h
                </h2>
                <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto">
                  {(
                    [
                      { id: 'all', label: `Tất cả (${orders.length})` },
                      { id: 'pending', label: 'Chờ xác nhận' },
                      { id: 'crafting', label: 'Đang chế tác' },
                      { id: 'shipping', label: 'Đang giao' },
                      { id: 'inspecting_48h', label: 'Đồng kiểm 48h' },
                      { id: 'completed', label: 'Hoàn thành' },
                    ] as const
                  ).map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setOrderFilter(f.id)}
                      className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                        orderFilter === f.id
                          ? 'bg-[#00738C] text-white'
                          : 'border border-[#81B0B2]/45 bg-white text-[#496267] hover:bg-[#EFF2D8]'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>

              {orders.filter((o) => orderFilter === 'all' || o.status === orderFilter).length === 0 ? (
                <div className="rounded-2xl border border-dashed border-[#81B0B2] bg-[#EFF2D8]/50 p-10 text-center">
                  <p className="text-sm font-bold text-[#132A2E]">
                    Bạn chưa có đơn hàng mua sắm nào ở mục này
                  </p>
                  <p className="mt-1 text-xs text-[#496267]">
                    Chỉ các đơn hàng do chính tài khoản của bạn đặt mua mới hiển thị tại đây.
                  </p>
                </div>
              ) : (
                [...orders]
                  .filter((o) => orderFilter === 'all' || o.status === orderFilter)
                  .sort((a, b) => b.id.localeCompare(a.id))
                  .map((order) => {
                  const badge = STATUS_LABEL[order.status];
                  const activeStep = getStepIndex(order.status);
                  const isExpanded = expandedOrderId === order.id;

                  return (
                    <div
                      key={order.id}
                      className="rounded-2xl border border-[#81B0B2]/35 bg-white p-5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EFF2D8] pb-3">
                        <div className="flex flex-wrap items-center gap-2 text-xs">
                          <span className="font-extrabold text-[#00738C]">{order.id}</span>
                          <span className="text-[#81B0B2]">•</span>
                          <span className="font-semibold text-[#132A2E]">{order.artisanName}</span>
                          <span className="text-[#496267]">({order.createdAt})</span>
                        </div>
                        <span
                          className={`rounded-full px-3 py-1 text-[11px] font-bold ${badge.tone}`}
                        >
                          {badge.text}
                        </span>
                      </div>

                      {/* 5-Step Live Order Progress Tracker */}
                      <div className="mt-4 rounded-xl bg-[#FAFAF7] px-3 py-3">
                        <div className="grid grid-cols-5 gap-1">
                          {ORDER_TIMELINE_STEPS.map((step, idx) => {
                            const reached = idx <= activeStep;
                            const current = idx === activeStep;
                            return (
                              <div key={step.id} className="flex flex-col items-center text-center">
                                <div className="flex w-full items-center">
                                  <span
                                    className={`h-0.5 flex-1 ${
                                      idx === 0
                                        ? 'bg-transparent'
                                        : idx <= activeStep
                                          ? 'bg-[#00738C]'
                                          : 'bg-[#81B0B2]/30'
                                    }`}
                                  />
                                  <span
                                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${
                                      current
                                        ? 'bg-[#00738C] text-white ring-4 ring-[#D6EAD4]'
                                        : reached
                                          ? 'bg-[#00738C] text-white'
                                          : 'border border-[#81B0B2]/50 bg-white text-[#81B0B2]'
                                    }`}
                                  >
                                    {idx + 1}
                                  </span>
                                  <span
                                    className={`h-0.5 flex-1 ${
                                      idx === ORDER_TIMELINE_STEPS.length - 1
                                        ? 'bg-transparent'
                                        : idx < activeStep
                                          ? 'bg-[#00738C]'
                                          : 'bg-[#81B0B2]/30'
                                    }`}
                                  />
                                </div>
                                <span
                                  className={`mt-1.5 text-[10px] leading-tight sm:text-[11px] ${
                                    reached ? 'font-bold text-[#00738C]' : 'text-[#496267]'
                                  }`}
                                >
                                  {step.label}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-center">
                        <img
                          src={order.productImage}
                          alt={order.productName}
                          className="h-20 w-20 rounded-xl object-cover"
                        />
                        <div className="flex-1">
                          <h3 className="text-sm font-bold text-[#132A2E]">{order.productName}</h3>
                          {order.customNote && (
                            <p className="mt-1 text-xs text-[#496267]">
                              Ghi chú tùy chỉnh:{' '}
                              <strong className="text-[#132A2E]">{order.customNote}</strong>
                            </p>
                          )}
                          <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-[#496267]">
                            <span className="tabular-nums font-bold text-[#00738C]">
                              Tổng: {formatVND(order.totalAmount)}
                            </span>
                            {order.escrowHeldAmount > 0 ? (
                              <span className="inline-flex items-center gap-1 rounded-full bg-[#EFF2D8] px-2.5 py-0.5 font-semibold text-[#132A2E]">
                                <ShieldCheck className="h-3.5 w-3.5 text-[#00738C]" />
                                Escrow đang giữ: {formatVND(order.escrowHeldAmount)}
                              </span>
                            ) : (
                              order.status !== 'completed' && (
                                <span className="inline-flex items-center gap-1 rounded-full bg-[#EFF2D8] px-2.5 py-0.5 font-semibold text-[#132A2E]">
                                  Thanh toán khi nhận hàng (COD)
                                </span>
                              )
                            )}
                            {order.escrowCountdownHours && order.status === 'inspecting_48h' && (
                              <span className="inline-flex items-center gap-1 font-semibold text-[#00738C]">
                                <Clock className="h-3.5 w-3.5" />
                                Còn {order.escrowCountdownHours}h đồng kiểm
                              </span>
                            )}
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => setExpandedOrderId(isExpanded ? null : order.id)}
                          className="inline-flex shrink-0 items-center gap-1 self-start rounded-full border border-[#81B0B2]/50 bg-[#FAFAF7] px-3.5 py-1.5 text-xs font-semibold text-[#132A2E] hover:border-[#00738C] hover:text-[#00738C] sm:self-center"
                        >
                          {isExpanded ? 'Thu gọn' : 'Chi tiết đơn'}
                          <ChevronDown
                            className={`h-3.5 w-3.5 transition-transform ${
                              isExpanded ? 'rotate-180' : ''
                            }`}
                          />
                        </button>
                      </div>

                      {/* Expandable Order Details */}
                      {isExpanded && (
                        <div className="mt-4 grid grid-cols-1 gap-3 rounded-2xl border border-[#EFF2D8] bg-[#FAFAF7] p-4 text-xs sm:grid-cols-3">
                          <div>
                            <p className="flex items-center gap-1 text-[#496267]">
                              <Truck className="h-3.5 w-3.5 text-[#00738C]" />
                              Vận chuyển &amp; Mã vận đơn
                            </p>
                            <p className="mt-1 font-bold text-[#132A2E]">
                              {order.carrier}{' '}
                              {order.trackingCode ? `• ${order.trackingCode}` : '(Đang chờ tạo mã)'}
                            </p>
                          </div>
                          <div>
                            <p className="flex items-center gap-1 text-[#496267]">
                              <PackageCheck className="h-3.5 w-3.5 text-[#00738C]" />
                              Bảo hiểm &amp; Đóng gói 3 lớp
                            </p>
                            <p className="mt-1 font-bold text-[#00738C]">
                              {order.fragileInsurance
                                ? 'Đã kích hoạt đền bù vỡ hỏng 100%'
                                : 'Đóng gói tiêu chuẩn'}
                            </p>
                          </div>
                          <div>
                            <p className="text-[#496267]">Thanh toán &amp; Dự kiến giao</p>
                            <p className="tabular-nums mt-1 font-bold text-[#132A2E]">
                              Đã thanh toán: {formatVND(order.depositPaid)} • Hạn giao:{' '}
                              {order.deadlineDate}
                            </p>
                          </div>
                        </div>
                      )}

                      {/* Escrow Release / Fragile Claim Actions */}
                      {order.status === 'inspecting_48h' && (
                        <div className="mt-4 flex flex-wrap items-center justify-end gap-2.5 border-t border-[#EFF2D8] pt-3.5">
                          <button
                            type="button"
                            onClick={() => setClaimOrder(order)}
                            className="inline-flex items-center gap-1.5 rounded-full border border-[#81B0B2] px-4 py-2 text-xs font-bold text-[#132A2E] hover:bg-[#EFF2D8]"
                          >
                            <AlertTriangle className="h-3.5 w-3.5 text-[#C2410C]" />
                            Gửi yêu cầu bảo hiểm vỡ hỏng
                          </button>
                          <button
                            type="button"
                            onClick={() => onConfirmReceived(order.id)}
                            className="inline-flex items-center gap-1.5 rounded-full bg-[#00738C] px-5 py-2 text-xs font-bold text-white hover:bg-[#005A6E]"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Xác nhận đã nhận hàng nguyên vẹn (Giải ngân Escrow)
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          )}

          {tab === 'wishlist' && (
            <div>
              <h2 className="mb-4 font-display text-xl font-extrabold text-[#132A2E]">
                Tác phẩm đã lưu ({wishlistProducts.length})
              </h2>
              {wishlistProducts.length === 0 ? (
                <p className="rounded-2xl border border-dashed border-[#81B0B2] bg-[#EFF2D8]/50 p-8 text-center text-sm text-[#496267]">
                  Bạn chưa lưu tác phẩm nào. Nhấn biểu tượng trái tim trên sản phẩm để lưu lại.
                </p>
              ) : (
                <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
                  {wishlistProducts.map((p) => (
                    <ProductCard
                      key={p.id}
                      product={p}
                      artisan={artisans.find((a) => a.id === p.artisanId)}
                      isWishlisted
                      onToggleWishlist={onToggleWishlist}
                      onSelect={onSelectProduct}
                    />
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === 'profile' && (
            <div className="rounded-2xl border border-[#81B0B2]/35 bg-white p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-lg font-extrabold text-[#132A2E]">
                    Thông tin cá nhân &amp; Sổ địa chỉ
                  </h2>
                  <p className="mt-0.5 text-xs text-[#496267]">
                    Cập nhật họ tên, số điện thoại và địa chỉ mặc định để nhận hàng đồng kiểm thuận
                    tiện.
                  </p>
                </div>
                {!isEditingProfile && (
                  <button
                    type="button"
                    onClick={() => {
                      setIsEditingProfile(true);
                      setProfileSaved(false);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#00738C] bg-[#EFF2D8] px-4 py-2 text-xs font-bold text-[#00738C] transition-colors hover:bg-[#00738C] hover:text-white"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    Chỉnh sửa thông tin
                  </button>
                )}
              </div>

              {profileSaved && (
                <div className="mt-4 flex items-center gap-2 rounded-xl bg-[#D6EAD4] px-4 py-2.5 text-xs font-semibold text-[#132A2E]">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[#00738C]" />
                  Đã lưu thay đổi thông tin cá nhân thành công.
                </div>
              )}

              {isEditingProfile ? (
                <form onSubmit={handleSaveProfile} className="mt-5 space-y-4">
                  {/* Avatar Upload Block */}
                  <div className="flex flex-wrap items-center gap-4 rounded-2xl border border-[#81B0B2]/35 bg-[#FAFAF7] p-4">
                    <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#00738C] font-display text-2xl font-extrabold text-white ring-4 ring-white shadow-xs">
                      {profileAvatar ? (
                        <img
                          src={profileAvatar}
                          alt={profileName}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        (profileName || userName).charAt(0).toUpperCase()
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold text-[#132A2E]">Ảnh đại diện</p>
                      <p className="mt-0.5 text-[11px] text-[#496267]">
                        Hỗ trợ JPG, PNG, WebP. Ảnh sẽ hiển thị đồng bộ trên thanh tiêu đề và đánh
                        giá.
                      </p>
                      <div className="mt-2 flex flex-wrap items-center gap-2">
                        <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#00738C] bg-white px-3.5 py-1.5 text-xs font-bold text-[#00738C] transition-colors hover:bg-[#EFF2D8]">
                          <Camera className="h-3.5 w-3.5" />
                          Tải ảnh lên
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => handleAvatarUpload(e, false)}
                          />
                        </label>
                        {profileAvatar && (
                          <button
                            type="button"
                            onClick={() => setProfileAvatar(undefined)}
                            className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold text-[#C2410C] hover:bg-[#FFF7ED]"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            Xóa ảnh
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-[#496267]">
                        Họ và tên
                      </label>
                      <input
                        required
                        type="text"
                        value={profileName}
                        onChange={(e) => setProfileName(e.target.value)}
                        className="w-full rounded-xl border border-[#81B0B2]/50 bg-[#FAFAF7] px-3.5 py-2.5 text-sm text-[#132A2E] focus:border-[#00738C] focus:bg-white focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-[#496267]">
                        Số điện thoại
                      </label>
                      <input
                        required
                        type="tel"
                        value={profilePhone}
                        onChange={(e) => setProfilePhone(e.target.value)}
                        className="w-full rounded-xl border border-[#81B0B2]/50 bg-[#FAFAF7] px-3.5 py-2.5 text-sm text-[#132A2E] focus:border-[#00738C] focus:bg-white focus:outline-none"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="mb-1 block text-xs font-semibold text-[#496267]">
                        Email tài khoản
                      </label>
                      <input
                        required
                        type="email"
                        value={profileEmail}
                        onChange={(e) => setProfileEmail(e.target.value)}
                        className="w-full rounded-xl border border-[#81B0B2]/50 bg-[#FAFAF7] px-3.5 py-2.5 text-sm text-[#132A2E] focus:border-[#00738C] focus:bg-white focus:outline-none"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="mb-1 block text-xs font-semibold text-[#496267]">
                        Địa chỉ mặc định nhận hàng đồng kiểm
                      </label>
                      <input
                        required
                        type="text"
                        value={profileAddress}
                        onChange={(e) => setProfileAddress(e.target.value)}
                        className="w-full rounded-xl border border-[#81B0B2]/50 bg-[#FAFAF7] px-3.5 py-2.5 text-sm text-[#132A2E] focus:border-[#00738C] focus:bg-white focus:outline-none"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="mb-1 block text-xs font-semibold text-[#496267]">
                        Ghi chú giao hàng mặc định
                      </label>
                      <input
                        type="text"
                        value={profileNote}
                        onChange={(e) => setProfileNote(e.target.value)}
                        placeholder="Ví dụ: Giao giờ hành chính, gọi trước khi đến..."
                        className="w-full rounded-xl border border-[#81B0B2]/50 bg-[#FAFAF7] px-3.5 py-2.5 text-sm text-[#132A2E] focus:border-[#00738C] focus:bg-white focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="flex flex-wrap justify-end gap-2.5 pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        setProfileName(userName);
                        setProfileEmail(userEmail);
                        setProfileAvatar(userAvatar);
                        setIsEditingProfile(false);
                      }}
                      className="rounded-full border border-[#81B0B2] px-5 py-2.5 text-xs font-semibold text-[#132A2E] hover:bg-[#EFF2D8]"
                    >
                      Hủy
                    </button>
                    <button
                      type="submit"
                      className="rounded-full bg-[#00738C] px-6 py-2.5 text-xs font-bold text-white hover:bg-[#005A6E]"
                    >
                      Lưu thay đổi
                    </button>
                  </div>
                </form>
              ) : (
                <div className="mt-4 grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
                  <div className="rounded-xl bg-[#FAFAF7] p-4">
                    <p className="text-xs text-[#496267]">Họ và tên</p>
                    <p className="mt-1 font-bold text-[#132A2E]">{profileName}</p>
                  </div>
                  <div className="rounded-xl bg-[#FAFAF7] p-4">
                    <p className="flex items-center gap-1 text-xs text-[#496267]">
                      <Phone className="h-3 w-3 text-[#81B0B2]" />
                      Số điện thoại
                    </p>
                    <p className="tabular-nums mt-1 font-bold text-[#132A2E]">{profilePhone}</p>
                  </div>
                  <div className="rounded-xl bg-[#FAFAF7] p-4 sm:col-span-2">
                    <p className="text-xs text-[#496267]">Email tài khoản</p>
                    <p className="mt-1 font-bold text-[#132A2E]">{profileEmail}</p>
                  </div>
                  <div className="rounded-xl bg-[#FAFAF7] p-4 sm:col-span-2">
                    <p className="flex items-center gap-1 text-xs text-[#496267]">
                      <MapPin className="h-3.5 w-3.5 text-[#00738C]" />
                      Địa chỉ mặc định nhận hàng đồng kiểm
                    </p>
                    <p className="mt-1 font-bold text-[#132A2E]">{profileAddress}</p>
                    {profileNote && (
                      <p className="mt-1 text-xs text-[#496267]">Ghi chú: {profileNote}</p>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Fragile Insurance Claim Modal */}
      {claimOrder && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => setClaimOrder(null)}
        >
          <form
            onSubmit={handleClaimSubmit}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md space-y-4 rounded-3xl bg-white p-6 shadow-xl"
          >
            <h3 className="font-display text-lg font-extrabold text-[#132A2E]">
              Gửi yêu cầu bảo hiểm vỡ hỏng 100%
            </h3>
            <p className="text-xs text-[#496267]">
              Đơn hàng <strong className="text-[#00738C]">{claimOrder.id}</strong> — Quỹ Escrow sẽ
              tạm đóng băng giải ngân trong khi ban quản trị đối chiếu video đồng kiểm.
            </p>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#132A2E]">
                Mô tả tình trạng hư hỏng
              </label>
              <textarea
                required
                rows={3}
                value={claimReason}
                onChange={(e) => setClaimReason(e.target.value)}
                placeholder="Ví dụ: Miệng bình bị nứt nhẹ do thùng móp góc..."
                className="w-full rounded-xl border border-[#81B0B2]/50 bg-[#FAFAF7] p-3 text-xs focus:border-[#00738C] focus:outline-none"
              />
            </div>
            <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-[#00738C] bg-[#EFF2D8]/60 p-3 text-xs font-semibold text-[#00738C]">
              <Upload className="h-4 w-4" />
              Đính kèm ảnh / video mở hộp đồng kiểm
              <input type="file" accept="image/*,video/*" className="hidden" />
            </label>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setClaimOrder(null)}
                className="rounded-full border border-[#81B0B2] px-4 py-2 text-xs font-semibold text-[#132A2E]"
              >
                Hủy
              </button>
              <button
                type="submit"
                className="rounded-full bg-[#00738C] px-5 py-2 text-xs font-bold text-white"
              >
                Gửi hồ sơ bảo hiểm
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
