import React from 'react';
import {
  Bell,
  Compass,
  Home,
  Monitor,
  Moon,
  Paintbrush,
  Search,
  ShieldCheck,
  ShoppingBag,
  Store,
  Sun,
  User,
} from 'lucide-react';
import { BuyerPage, UserRole } from '../types';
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
  unreadNotifications: number;
  onOpenAuth: (mode: 'login' | 'kyc') => void;
  userName: string | null;
}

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
  unreadNotifications,
  onOpenAuth,
  userName,
}) => {
  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (role !== 'buyer') setRole('buyer');
    navigateBuyer('explore');
  };

  return (
    <>
      {/* Top Role Bar for instant evaluation of all 3 Handy Portals */}
      <div className="border-b border-[#81B0B2]/30 bg-[#EFF2D8] text-xs text-[#132A2E]">
        <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-2 px-4 py-1.5 lg:px-6">
          <div className="hidden items-center gap-3 sm:flex">
            <span className="inline-flex items-center gap-1.5 font-medium text-[#00738C]">
              <ShieldCheck className="h-3.5 w-3.5" />
              Thanh toán trung gian Escrow 48h
            </span>
            <span className="text-[#81B0B2]">|</span>
            <span className="text-[#496267]">
              Nền tảng kỹ thuật số cho người mới khởi nghiệp &amp; doanh nghiệp mới (SDG 8 &amp; 12)
            </span>
          </div>

          <div className="flex w-full flex-wrap items-center justify-between gap-2 sm:w-auto sm:justify-end">
            {/* Theme selector (defaults to device theme) */}
            <div
              className="inline-flex items-center rounded-lg border border-[#81B0B2]/45 bg-white p-0.5"
              role="group"
              aria-label="Giao diện nền"
            >
              {(
                [
                  { id: 'system', label: 'Thiết bị', icon: Monitor },
                  { id: 'light', label: 'Sáng', icon: Sun },
                  { id: 'dark', label: 'Tối', icon: Moon },
                ] as const
              ).map((opt) => {
                const Icon = opt.icon;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setTheme(opt.id)}
                    title={`Giao diện ${opt.label}`}
                    className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-semibold transition-colors ${
                      theme === opt.id
                        ? 'bg-[#00738C] text-white'
                        : 'text-[#496267] hover:text-[#00738C]'
                    }`}
                  >
                    <Icon className="h-3 w-3" />
                    <span className="hidden md:inline">{opt.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="inline-flex items-center gap-1">
              <span className="hidden text-[11px] font-medium text-[#496267] sm:inline">
                Chế độ:
              </span>
              <div className="inline-flex rounded-lg border border-[#81B0B2]/45 bg-white p-0.5">
                {(
                  [
                    { id: 'buyer', label: 'Người mua' },
                    { id: 'seller', label: 'Kênh Người bán' },
                    { id: 'admin', label: 'Quản trị Admin' },
                  ] as { id: UserRole; label: string }[]
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setRole(tab.id)}
                    className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                      role === tab.id
                        ? 'bg-[#00738C] text-white'
                        : 'text-[#496267] hover:text-[#00738C]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Sticky Header (72px Desktop / 56px Mobile) — Buyer Mode */}
      {role === 'buyer' && (
        <header className="sticky top-0 z-40 border-b border-[#81B0B2]/30 bg-white/95 backdrop-blur-md">
          <div className="mx-auto flex h-14 max-w-[1280px] items-center justify-between gap-3 px-4 lg:h-[72px] lg:gap-5 lg:px-6">
            {/* Left: Logo */}
            <button
              type="button"
              onClick={() => navigateBuyer('home')}
              className="shrink-0 text-left focus:outline-none"
            >
              <BrandLogo compact />
            </button>

            {/* Center: Search Bar */}
            <form
              onSubmit={handleSearchSubmit}
              className="relative min-w-[160px] flex-1 max-w-sm"
            >
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#81B0B2]" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Tìm kiếm"
                className="w-full rounded-full border border-[#81B0B2]/50 bg-[#FAFAF7] py-2 pl-10 pr-4 text-sm text-[#132A2E] placeholder:text-[#496267]/75 transition-colors focus:border-[#00738C] focus:bg-white focus:outline-none"
              />
            </form>

            {/* Desktop Nav Links — strictly single-line */}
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

            {/* Right: Actions */}
            <div className="flex shrink-0 items-center gap-1.5 lg:gap-2">
              <button
                type="button"
                onClick={() => navigateBuyer('cart')}
                className="relative hidden h-10 w-10 items-center justify-center rounded-full text-[#132A2E] transition-colors hover:bg-[#EFF2D8] hover:text-[#00738C] lg:flex"
                aria-label="Giỏ hàng"
              >
                <ShoppingBag className="h-5 w-5" />
                {cartCount > 0 && (
                  <span className="tabular-nums absolute right-0.5 top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#00738C] px-1 text-[11px] font-bold text-white">
                    {cartCount}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => navigateBuyer('account')}
                className="relative flex h-9 w-9 items-center justify-center rounded-full text-[#132A2E] transition-colors hover:bg-[#EFF2D8] hover:text-[#00738C] lg:h-10 lg:w-10"
                aria-label="Thông báo"
              >
                <Bell className="h-5 w-5" />
                {unreadNotifications > 0 && (
                  <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-[#00738C]" />
                )}
              </button>

              <button
                type="button"
                onClick={() => onOpenAuth('kyc')}
                className="hidden items-center gap-1.5 whitespace-nowrap rounded-full border border-[#00738C] px-3.5 py-2 text-xs font-semibold text-[#00738C] transition-colors hover:bg-[#EFF2D8] xl:inline-flex"
              >
                <Store className="h-3.5 w-3.5" />
                Đăng ký khởi nghiệp
              </button>

              {userName ? (
                <button
                  type="button"
                  onClick={() => navigateBuyer('account')}
                  className="hidden items-center gap-2 whitespace-nowrap rounded-full bg-[#D6EAD4] py-1.5 pl-2 pr-3.5 text-xs font-semibold text-[#132A2E] transition-colors hover:bg-[#c5e2c2] lg:inline-flex"
                >
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#00738C] text-[11px] font-bold text-white">
                    {userName.charAt(0).toUpperCase()}
                  </span>
                  {userName}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => onOpenAuth('login')}
                  className="hidden whitespace-nowrap rounded-full bg-[#00738C] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#005A6E] lg:inline-flex"
                >
                  Đăng nhập
                </button>
              )}
            </div>
          </div>
        </header>
      )}

      {/* Mobile Bottom Navigation Bar (60px fixed, 5 tabs per Mobile PWA Spec) */}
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

            {/* Tab 3: Highlighted Custom Studio FAB */}
            <button
              type="button"
              onClick={() => navigateBuyer('custom-studio')}
              className="flex flex-col items-center justify-center -mt-4"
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
