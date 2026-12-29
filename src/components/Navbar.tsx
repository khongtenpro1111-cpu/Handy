import React, { useEffect, useRef, useState } from 'react';
import {
  Bell,
  CheckCheck,
  Compass,
  Home,
  LogIn,
  LogOut,
  Menu,
  Monitor,
  Moon,
  Paintbrush,
  Search,
  ShieldCheck,
  ShoppingBag,
  Store,
  Sun,
  User,
  X,
} from 'lucide-react';
import { AuthUser, BuyerPage, Order, UserRole } from '../types';
import { BrandLogo } from './BrandLogo';

export type ThemePreference = 'system' | 'light' | 'dark';

interface NavbarProps {
  role: UserRole;
  setRole: (role: UserRole) => void;
  theme: ThemePreference;
  setTheme: (theme: ThemePreference) => void;
  buyerPage: BuyerPage;
  navigateBuyer: (page: BuyerPage) => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  cartCount: number;
  orders: Order[];
  onOpenAuth: (mode: 'login' | 'kyc') => void;
  onLogout: () => void;
  currentUser: AuthUser | null;
}

const THEME_META: Record<ThemePreference, { label: string; icon: React.ElementType }> = {
  system: { label: 'Nền theo thiết bị (bấm để đổi)', icon: Monitor },
  light: { label: 'Nền sáng (bấm để đổi)', icon: Sun },
  dark: { label: 'Nền tối (bấm để đổi)', icon: Moon },
};

export const Navbar: React.FC<NavbarProps> = ({
  role,
  setRole,
  theme,
  setTheme,
  buyerPage,
  navigateBuyer,
  searchQuery,
  setSearchQuery,
  cartCount,
  orders,
  onOpenAuth,
  onLogout,
  currentUser,
}) => {
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [readNotifIds, setReadNotifIds] = useState<string[]>([]);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const canSeller = currentUser?.allowedPortals.includes('seller') ?? false;
  const canAdmin = currentUser?.allowedPortals.includes('admin') ?? false;

  const notifications = currentUser
    ? orders.slice(0, 6).map((o) => {
        if (o.status === 'pending' && canSeller) {
          return {
            id: `${o.id}-${o.status}`,
            title: `Đơn hàng mới ${o.id} cần duyệt`,
            body: `${o.buyerName} vừa đặt "${o.productName}" — bấm để nhận đơn tại Kênh Người bán.`,
            time: o.createdAt,
            target: 'seller' as const,
          };
        }
        if (o.status === 'inspecting_48h') {
          return {
            id: `${o.id}-${o.status}`,
            title: `Đơn ${o.id} đang chờ đồng kiểm 48h`,
            body: `Xác nhận nguyên vẹn cho "${o.productName}" trước khi hệ thống giải ngân Escrow.`,
            time: o.createdAt,
            target: 'account' as const,
          };
        }
        if (o.status === 'shipping') {
          return {
            id: `${o.id}-${o.status}`,
            title: `Đơn ${o.id} đang vận chuyển (${o.carrier})`,
            body: `Mã vận đơn: ${o.trackingCode ?? 'Đang cập nhật'} — đóng gói 3 lớp chống vỡ.`,
            time: o.createdAt,
            target: 'account' as const,
          };
        }
        if (o.status === 'crafting') {
          return {
            id: `${o.id}-${o.status}`,
            title: `${o.artisanName} đã nhận đơn ${o.id}`,
            body: `Xưởng đang chế tác "${o.productName}", dự kiến giao ${o.deadlineDate}.`,
            time: o.createdAt,
            target: 'account' as const,
          };
        }
        return {
          id: `${o.id}-${o.status}`,
          title:
            o.status === 'completed'
              ? `Đơn ${o.id} hoàn thành & đã giải ngân`
              : `Đơn ${o.id} đã được ghi nhận`,
          body: `${o.productName} • ${o.artisanName}`,
          time: o.createdAt,
          target: 'account' as const,
        };
      })
    : [];

  const unreadCount = notifications.filter((n) => !readNotifIds.includes(n.id)).length;

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setAccountMenuOpen(false);
        setNotifOpen(false);
        setMobileNavOpen(false);
        setMobileSearchOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const cycleTheme = () => {
    const order: ThemePreference[] = ['system', 'light', 'dark'];
    const next = order[(order.indexOf(theme) + 1) % order.length];
    setTheme(next);
  };

  const ThemeIcon = THEME_META[theme].icon;

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setMobileSearchOpen(false);
    if (role !== 'buyer') setRole('buyer');
    navigateBuyer('explore');
  };

  return (
    <>
      {role === 'buyer' ? (
        <header
          ref={menuRef}
          className="sticky top-0 z-40 border-b border-[#81B0B2]/30 bg-white/95 backdrop-blur-md"
        >
          <div className="mx-auto flex h-14 max-w-[1280px] items-center justify-between gap-1.5 px-2.5 sm:gap-3 sm:px-4 lg:h-[68px] lg:gap-4 lg:px-6">
            {/* Mobile Menu Button + Logo */}
            <div className="flex shrink-0 items-center gap-1 sm:gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setMobileNavOpen((v) => !v);
                  setAccountMenuOpen(false);
                }}
                aria-label={mobileNavOpen ? 'Đóng menu' : 'Mở menu điều hướng'}
                aria-expanded={mobileNavOpen}
                className="flex h-8 w-8 items-center justify-center rounded-xl text-[#132A2E] transition-colors hover:bg-[#EFF2D8] hover:text-[#00738C] sm:h-9 sm:w-9 lg:hidden"
              >
                {mobileNavOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileNavOpen(false);
                  navigateBuyer('home');
                }}
                className="shrink-0 text-left focus:outline-none"
              >
                <BrandLogo compact />
              </button>
            </div>

            {/* Search Input (Tablet / Desktop >= sm) */}
            <form
              onSubmit={handleSearchSubmit}
              className="relative hidden min-w-0 flex-1 max-w-xs sm:block"
            >
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#81B0B2]" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Tìm kiếm"
                className="w-full min-w-0 rounded-full border border-[#81B0B2]/50 bg-[#FAFAF7] py-2 pl-10 pr-4 text-sm text-[#132A2E] placeholder:text-[#496267]/75 transition-colors focus:border-[#00738C] focus:bg-white focus:outline-none"
              />
            </form>

            {/* Single-line Desktop Navigation */}
            <nav className="hidden shrink-0 items-center gap-1 lg:flex" aria-label="Điều hướng chính">
              {(
                [
                  { id: 'explore', label: 'Khám phá' },
                  { id: 'artisan', label: 'Nghệ nhân' },
                  { id: 'custom-studio', label: 'Đặt làm' },
                  { id: 'policies', label: 'Chính sách' },
                ] as { id: BuyerPage; label: string }[]
              ).map((item) => {
                const active = buyerPage === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => navigateBuyer(item.id)}
                    className={`whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                      active
                        ? 'bg-[#D6EAD4]/65 font-semibold text-[#00738C]'
                        : 'text-[#132A2E] hover:bg-[#EFF2D8]/80 hover:text-[#00738C]'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </nav>

            {/* Right Controls: Mobile Search Icon + Authorized Portal Pill + Theme + Cart + Bell + Account */}
            <div className="flex shrink-0 items-center gap-0.5 sm:gap-1.5">
              {/* Mobile Search Icon Button (< sm) */}
              <button
                type="button"
                onClick={() => {
                  setMobileSearchOpen((v) => !v);
                  setMobileNavOpen(false);
                  setAccountMenuOpen(false);
                }}
                aria-label="Tìm kiếm"
                className={`flex h-8 w-8 items-center justify-center rounded-full transition-colors sm:hidden ${
                  mobileSearchOpen
                    ? 'bg-[#D6EAD4] text-[#00738C]'
                    : 'text-[#132A2E] hover:bg-[#EFF2D8] hover:text-[#00738C]'
                }`}
              >
                <Search className="h-[17px] w-[17px]" />
              </button>
              {canSeller && (
                <button
                  type="button"
                  onClick={() => setRole('seller')}
                  className="hidden items-center gap-1.5 whitespace-nowrap rounded-full border border-[#00738C] bg-[#EFF2D8] px-3 py-1.5 text-xs font-bold text-[#00738C] transition-colors hover:bg-[#D6EAD4] sm:inline-flex"
                >
                  <Store className="h-3.5 w-3.5" />
                  Kênh Người bán
                </button>
              )}

              {canAdmin && (
                <button
                  type="button"
                  onClick={() => setRole('admin')}
                  className="hidden items-center gap-1.5 whitespace-nowrap rounded-full bg-[#1E293B] px-3 py-1.5 text-xs font-bold text-white transition-colors hover:bg-[#00738C] sm:inline-flex"
                >
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Cổng Quản trị
                </button>
              )}

              {/* Single Theme Cycle Icon */}
              <button
                type="button"
                onClick={cycleTheme}
                title={THEME_META[theme].label}
                aria-label={THEME_META[theme].label}
                className="flex h-8 w-8 items-center justify-center rounded-full text-[#132A2E] transition-colors hover:bg-[#EFF2D8] hover:text-[#00738C] sm:h-9 sm:w-9"
              >
                <ThemeIcon className="h-[17px] w-[17px] sm:h-[18px] sm:w-[18px]" />
              </button>

              {/* Cart Icon */}
              <button
                type="button"
                onClick={() => navigateBuyer('cart')}
                className="relative hidden h-9 w-9 items-center justify-center rounded-full text-[#132A2E] transition-colors hover:bg-[#EFF2D8] hover:text-[#00738C] lg:flex"
                aria-label="Giỏ hàng"
              >
                <ShoppingBag className="h-[18px] w-[18px]" />
                {cartCount > 0 && (
                  <span className="tabular-nums absolute right-0 top-0 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#00738C] px-1 text-[10px] font-bold text-white">
                    {cartCount}
                  </span>
                )}
              </button>

              {/* Notifications Dropdown */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setNotifOpen((v) => !v);
                    setAccountMenuOpen(false);
                    setMobileNavOpen(false);
                    setMobileSearchOpen(false);
                  }}
                  className={`relative flex h-8 w-8 items-center justify-center rounded-full transition-colors sm:h-9 sm:w-9 ${
                    notifOpen
                      ? 'bg-[#D6EAD4] text-[#00738C]'
                      : 'text-[#132A2E] hover:bg-[#EFF2D8] hover:text-[#00738C]'
                  }`}
                  aria-label="Thông báo"
                  aria-expanded={notifOpen}
                >
                  <Bell className="h-[17px] w-[17px] sm:h-[18px] sm:w-[18px]" />
                  {unreadCount > 0 && (
                    <span className="tabular-nums absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#00738C] px-1 text-[9px] font-bold text-white">
                      {unreadCount}
                    </span>
                  )}
                </button>

                {notifOpen && (
                  <div className="fixed left-3 right-3 top-16 z-50 overflow-hidden rounded-2xl border border-[#81B0B2]/45 bg-white shadow-xl sm:absolute sm:left-auto sm:right-0 sm:top-auto sm:mt-2 sm:w-80">
                    <div className="flex items-center justify-between border-b border-[#EFF2D8] px-4 py-3">
                      <p className="text-xs font-extrabold text-[#132A2E]">
                        Thông báo ({unreadCount} mới)
                      </p>
                      {unreadCount > 0 && (
                        <button
                          type="button"
                          onClick={() => setReadNotifIds(notifications.map((n) => n.id))}
                          className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#00738C] hover:underline"
                        >
                          <CheckCheck className="h-3.5 w-3.5" />
                          Đã đọc hết
                        </button>
                      )}
                    </div>

                    {!currentUser ? (
                      <div className="p-5 text-center">
                        <p className="text-xs text-[#496267]">
                          Đăng nhập để nhận thông báo đơn hàng và đối soát Escrow thời gian thực.
                        </p>
                        <button
                          type="button"
                          onClick={() => {
                            setNotifOpen(false);
                            onOpenAuth('login');
                          }}
                          className="mt-3 rounded-full bg-[#00738C] px-4 py-1.5 text-xs font-bold text-white"
                        >
                          Đăng nhập ngay
                        </button>
                      </div>
                    ) : notifications.length === 0 ? (
                      <p className="p-5 text-center text-xs text-[#496267]">
                        Chưa có thông báo mới nào.
                      </p>
                    ) : (
                      <div className="max-h-80 divide-y divide-[#EFF2D8] overflow-y-auto">
                        {notifications.map((item) => {
                          const isUnread = !readNotifIds.includes(item.id);
                          return (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => {
                                setReadNotifIds((prev) =>
                                  prev.includes(item.id) ? prev : [...prev, item.id]
                                );
                                setNotifOpen(false);
                                if (item.target === 'seller' && canSeller) {
                                  setRole('seller');
                                } else {
                                  navigateBuyer('account');
                                }
                              }}
                              className={`flex w-full items-start gap-2.5 px-4 py-3 text-left transition-colors hover:bg-[#EFF2D8]/65 ${
                                isUnread ? 'bg-[#EFF2D8]/35' : 'bg-white'
                              }`}
                            >
                              <span
                                className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                                  isUnread ? 'bg-[#00738C]' : 'bg-transparent'
                                }`}
                              />
                              <div className="min-w-0 flex-1">
                                <p className="text-xs font-bold text-[#132A2E]">{item.title}</p>
                                <p className="mt-0.5 line-clamp-2 text-[11px] leading-relaxed text-[#496267]">
                                  {item.body}
                                </p>
                                <p className="mt-1 text-[10px] text-[#81B0B2]">{item.time}</p>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Single Account / Auth Icon */}
              <div className="relative ml-0.5">
                <button
                  type="button"
                  onClick={() => {
                    setAccountMenuOpen((v) => !v);
                    setMobileNavOpen(false);
                  }}
                  aria-label="Tài khoản, đăng nhập và đăng ký"
                  title={
                    currentUser
                      ? `${currentUser.name} (${currentUser.roleLabel})`
                      : 'Đăng nhập / Đăng ký'
                  }
                  className="flex h-8 w-8 items-center justify-center overflow-hidden rounded-full bg-[#00738C] text-xs font-bold text-white transition-colors hover:bg-[#005A6E] sm:h-9 sm:w-9"
                >
                  {currentUser?.avatar ? (
                    <img
                      src={currentUser.avatar}
                      alt={currentUser.name}
                      className="h-full w-full object-cover"
                    />
                  ) : currentUser ? (
                    currentUser.name.charAt(0).toUpperCase()
                  ) : (
                    <User className="h-[18px] w-[18px]" />
                  )}
                </button>

                {accountMenuOpen && (
                  <div className="absolute right-0 mt-2 w-60 overflow-hidden rounded-2xl border border-[#81B0B2]/45 bg-white p-1.5 shadow-lg">
                    {currentUser ? (
                      <div className="border-b border-[#EFF2D8] px-3 py-2">
                        <p className="truncate text-xs font-bold text-[#132A2E]">
                          {currentUser.name}
                        </p>
                        <p className="mt-0.5 inline-flex items-center gap-1 rounded-full bg-[#D6EAD4] px-2 py-0.5 text-[10px] font-bold text-[#132A2E]">
                          <ShieldCheck className="h-3 w-3 text-[#00738C]" />
                          {currentUser.roleLabel}
                        </p>
                      </div>
                    ) : (
                      <div className="border-b border-[#EFF2D8] px-3 py-2">
                        <p className="text-xs font-bold text-[#132A2E]">Khách truy cập</p>
                      </div>
                    )}

                    {canSeller && (
                      <button
                        type="button"
                        onClick={() => {
                          setAccountMenuOpen(false);
                          setRole('seller');
                        }}
                        className="mt-1 flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-bold text-[#00738C] hover:bg-[#EFF2D8]"
                      >
                        <Store className="h-4 w-4" />
                        Vào Kênh Người bán
                      </button>
                    )}

                    {canAdmin && (
                      <button
                        type="button"
                        onClick={() => {
                          setAccountMenuOpen(false);
                          setRole('admin');
                        }}
                        className="mt-1 flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-bold text-[#00738C] hover:bg-[#EFF2D8]"
                      >
                        <ShieldCheck className="h-4 w-4" />
                        Vào Cổng Quản trị Admin
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => {
                        setAccountMenuOpen(false);
                        navigateBuyer('account');
                      }}
                      className="mt-1 flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-semibold text-[#132A2E] hover:bg-[#EFF2D8]"
                    >
                      <User className="h-4 w-4 text-[#00738C]" />
                      Tài khoản &amp; Đơn hàng
                    </button>

                    {!currentUser && (
                      <button
                        type="button"
                        onClick={() => {
                          setAccountMenuOpen(false);
                          onOpenAuth('login');
                        }}
                        className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-semibold text-[#132A2E] hover:bg-[#EFF2D8]"
                      >
                        <LogIn className="h-4 w-4 text-[#00738C]" />
                        Đăng nhập
                      </button>
                    )}

                    {!canSeller && !canAdmin && (
                      <button
                        type="button"
                        onClick={() => {
                          setAccountMenuOpen(false);
                          onOpenAuth('kyc');
                        }}
                        className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-semibold text-[#00738C] hover:bg-[#EFF2D8]"
                      >
                        <Store className="h-4 w-4" />
                        Đăng ký khởi nghiệp (0đ)
                      </button>
                    )}

                    {currentUser && (
                      <button
                        type="button"
                        onClick={() => {
                          setAccountMenuOpen(false);
                          onLogout();
                        }}
                        className="mt-1 flex w-full items-center gap-2 rounded-xl border-t border-[#EFF2D8] px-3 py-2 text-left text-xs font-semibold text-[#C2410C] hover:bg-[#FFF7ED]"
                      >
                        <LogOut className="h-4 w-4" />
                        Đăng xuất
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Mobile Expandable Search Bar (< sm) */}
          {mobileSearchOpen && (
            <form
              onSubmit={handleSearchSubmit}
              className="flex items-center gap-2 border-t border-[#EFF2D8] bg-white px-3 py-2.5 shadow-md sm:hidden"
            >
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#81B0B2]" />
                <input
                  autoFocus
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Tìm kiếm sản phẩm, nghệ nhân..."
                  className="w-full rounded-full border border-[#81B0B2]/60 bg-[#FAFAF7] py-2 pl-10 pr-4 text-sm text-[#132A2E] focus:border-[#00738C] focus:bg-white focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="shrink-0 rounded-full bg-[#00738C] px-4 py-2 text-xs font-bold text-white"
              >
                Tìm
              </button>
            </form>
          )}

          {/* Mobile Dropdown Menu (< lg) */}
          {mobileNavOpen && (
            <nav
              aria-label="Menu di động"
              className="border-t border-[#EFF2D8] bg-white px-4 py-3 shadow-lg lg:hidden"
            >
              <div className="flex flex-col gap-1">
                {(
                  [
                    { id: 'home', label: 'Trang chủ' },
                    { id: 'explore', label: 'Khám phá' },
                    { id: 'artisan', label: 'Nghệ nhân' },
                    { id: 'custom-studio', label: 'Đặt làm' },
                    { id: 'policies', label: 'Chính sách' },
                  ] as { id: BuyerPage; label: string }[]
                ).map((item) => {
                  const active = buyerPage === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setMobileNavOpen(false);
                        navigateBuyer(item.id);
                      }}
                      className={`w-full rounded-xl px-3.5 py-2.5 text-left text-sm font-semibold transition-colors ${
                        active
                          ? 'bg-[#D6EAD4]/65 text-[#00738C]'
                          : 'text-[#132A2E] hover:bg-[#EFF2D8]'
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </nav>
          )}
        </header>
      ) : (
        /* Authorized Portal Top Bar (Seller or Admin) */
        <div className="sticky top-0 z-40 border-b border-[#81B0B2]/30 bg-white/95 backdrop-blur-md">
          <div className="mx-auto flex h-12 max-w-[1280px] items-center justify-between gap-2 px-3 sm:px-4 lg:px-6">
            <div className="flex min-w-0 items-center gap-1.5 sm:gap-2">
              <span className="inline-flex min-w-0 items-center gap-1.5 rounded-full bg-[#D6EAD4] py-1 pl-1.5 pr-2.5 text-[11px] font-bold text-[#132A2E] sm:pr-3">
                {currentUser?.avatar ? (
                  <img
                    src={currentUser.avatar}
                    alt={currentUser.name}
                    className="h-5 w-5 shrink-0 rounded-full object-cover"
                  />
                ) : (
                  <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#00738C]" />
                )}
                <span className="max-w-[90px] truncate sm:max-w-none">{currentUser?.name}</span>
                <span className="hidden whitespace-nowrap sm:inline">
                  • {currentUser?.roleLabel}
                </span>
              </span>
              <button
                type="button"
                onClick={() => setRole('buyer')}
                className="shrink-0 whitespace-nowrap rounded-full border border-[#81B0B2]/50 bg-[#FAFAF7] px-2.5 py-1 text-[11px] font-semibold text-[#132A2E] hover:border-[#00738C] hover:text-[#00738C] sm:px-3"
              >
                <span className="sm:hidden">← Cửa hàng</span>
                <span className="hidden sm:inline">← Xem trang Người mua</span>
              </button>
            </div>

            <div className="flex shrink-0 items-center gap-1 sm:gap-1.5">
              <button
                type="button"
                onClick={onLogout}
                title="Đăng xuất"
                className="inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2 py-1 text-[11px] font-semibold text-[#C2410C] hover:bg-[#FFF7ED] sm:px-2.5"
              >
                <LogOut className="h-3.5 w-3.5 shrink-0" />
                <span className="hidden sm:inline">Đăng xuất</span>
              </button>
              <button
                type="button"
                onClick={cycleTheme}
                title={THEME_META[theme].label}
                aria-label={THEME_META[theme].label}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[#132A2E] hover:bg-[#EFF2D8] hover:text-[#00738C]"
              >
                <ThemeIcon className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Bottom Navigation Bar (60px fixed, 5 tabs) */}
      {role === 'buyer' && (
        <nav
          aria-label="Thanh điều hướng di động"
          className="fixed bottom-0 left-0 right-0 z-50 border-t border-[#81B0B2]/40 bg-white/95 px-2 pb-[env(safe-area-inset-bottom,0px)] backdrop-blur-md lg:hidden"
        >
          <div className="mx-auto grid h-[60px] max-w-md grid-cols-5 items-center">
            <button
              type="button"
              onClick={() => navigateBuyer('home')}
              className={`flex flex-col items-center justify-center gap-0.5 py-1 text-[11px] ${
                buyerPage === 'home' ? 'font-bold text-[#00738C]' : 'text-[#496267]'
              }`}
            >
              <Home className="h-5 w-5" />
              <span>Trang chủ</span>
            </button>

            <button
              type="button"
              onClick={() => navigateBuyer('explore')}
              className={`flex flex-col items-center justify-center gap-0.5 py-1 text-[11px] ${
                buyerPage === 'explore' ? 'font-bold text-[#00738C]' : 'text-[#496267]'
              }`}
            >
              <Compass className="h-5 w-5" />
              <span>Khám phá</span>
            </button>

            <button
              type="button"
              onClick={() => navigateBuyer('custom-studio')}
              className="-mt-4 flex flex-col items-center justify-center"
            >
              <span className="flex h-12 w-12 items-center justify-center rounded-full border-4 border-white bg-[#00738C] text-white shadow-md">
                <Paintbrush className="h-5 w-5" />
              </span>
              <span className="mt-0.5 text-[10px] font-bold text-[#00738C]">Đặt làm</span>
            </button>

            <button
              type="button"
              onClick={() => navigateBuyer('cart')}
              className={`relative flex flex-col items-center justify-center gap-0.5 py-1 text-[11px] ${
                buyerPage === 'cart' ? 'font-bold text-[#00738C]' : 'text-[#496267]'
              }`}
            >
              <div className="relative">
                <ShoppingBag className="h-5 w-5" />
                {cartCount > 0 && (
                  <span className="tabular-nums absolute -right-2 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#00738C] px-1 text-[10px] font-bold text-white">
                    {cartCount}
                  </span>
                )}
              </div>
              <span>Giỏ hàng</span>
            </button>

            <button
              type="button"
              onClick={() => navigateBuyer('account')}
              className={`flex flex-col items-center justify-center gap-0.5 py-1 text-[11px] ${
                buyerPage === 'account' ? 'font-bold text-[#00738C]' : 'text-[#496267]'
              }`}
            >
              <User className="h-5 w-5" />
              <span>Cá nhân</span>
            </button>
          </div>
        </nav>
      )}
    </>
  );
};
