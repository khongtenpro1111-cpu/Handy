import React, { useState } from 'react';
import { CheckCircle2, Lock, Store, UserPlus, X } from 'lucide-react';
import { AuthUser, KycApplication } from '../types';
import { authenticateAccount, registerBuyerAccount } from '../data/authAccounts';
import { upsertDocument } from '../lib/firebase';

interface AuthModalProps {
  mode: 'login' | 'kyc';
  onClose: () => void;
  onLoginSuccess: (user: AuthUser) => void;
  onSubmitKyc: (app: KycApplication) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  mode,
  onClose,
  onLoginSuccess,
  onSubmitKyc,
}) => {
  const [activeTab, setActiveTab] = useState<'login' | 'register' | 'kyc'>(mode);

  // Login state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');

  // Register state
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirm, setRegConfirm] = useState('');
  const [regError, setRegError] = useState('');

  // KYC registration state
  const [applicantName, setApplicantName] = useState('');
  const [studioName, setStudioName] = useState('');
  const [craft, setCraft] = useState('Đồ Gốm Thủ Công');
  const [location, setLocation] = useState('Hà Nội');
  const [esgPledge, setEsgPledge] = useState('Bao bì giấy tái chế và vật liệu tự nhiên 100%');
  const [submitted, setSubmitted] = useState(false);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const matched = authenticateAccount(email, password);
    if (!matched) {
      setLoginError('Email hoặc mật khẩu chưa chính xác. Vui lòng kiểm tra lại.');
      return;
    }
    setLoginError('');
    onLoginSuccess(matched);
    onClose();
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (regPassword.length < 6) {
      setRegError('Mật khẩu cần tối thiểu 6 ký tự.');
      return;
    }
    if (regPassword !== regConfirm) {
      setRegError('Mật khẩu xác nhận chưa khớp.');
      return;
    }
    const result = registerBuyerAccount({
      name: regName,
      email: regEmail,
      password: regPassword,
    });
    if (result.error || !result.user) {
      setRegError(result.error ?? 'Không thể đăng ký tài khoản.');
      return;
    }
    void upsertDocument('userProfiles', {
      id: result.user.id,
      name: result.user.name,
      email: result.user.email,
    });
    setRegError('');
    onLoginSuccess(result.user);
    onClose();
  };

  const handleKyc = (e: React.FormEvent) => {
    e.preventDefault();
    if (!studioName.trim()) return;
    onSubmitKyc({
      id: `KYC-${Math.floor(110 + Math.random() * 880)}`,
      applicantName: applicantName.trim() || 'Nghệ nhân mới',
      studioName: studioName.trim(),
      craft,
      location,
      sampleCount: 5,
      esgPledge,
      submittedAt: '28/12/2026',
      status: 'pending',
      documentNote: 'Đã nộp CCCD & ảnh xưởng chế tác thực tế qua cổng KYC Handy.',
    });
    setSubmitted(true);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="max-h-[92vh] w-full max-w-md overflow-y-auto rounded-3xl bg-white p-6 shadow-xl"
      >
        <div className="flex items-center justify-between gap-2">
          <div className="inline-flex rounded-full border border-[#81B0B2]/40 p-1">
            {(
              [
                { id: 'login', label: 'Đăng nhập' },
                { id: 'register', label: 'Đăng ký' },
                { id: 'kyc', label: 'Mở shop 0đ' },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  setActiveTab(t.id);
                  setSubmitted(false);
                }}
                className={`whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-bold transition-colors ${
                  activeTab === t.id ? 'bg-[#00738C] text-white' : 'text-[#496267]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1 text-[#496267] hover:bg-[#EFF2D8]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* TAB 1: LOGIN */}
        {activeTab === 'login' && (
          <form onSubmit={handleLogin} className="mt-5 space-y-4">
            <div>
              <h2 className="font-display text-lg font-extrabold text-[#132A2E]">
                Đăng nhập vào Handy
              </h2>
              <p className="mt-0.5 text-xs text-[#496267]">
                Nhập email và mật khẩu tài khoản của bạn để tiếp tục.
              </p>
            </div>

            <div className="space-y-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#496267]">Email</label>
                <input
                  required
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setLoginError('');
                  }}
                  placeholder="ten@handy.vn"
                  className="w-full rounded-xl border border-[#81B0B2]/50 bg-[#FAFAF7] px-3.5 py-2.5 text-sm text-[#132A2E] focus:border-[#00738C] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#496267]">Mật khẩu</label>
                <input
                  required
                  type="password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setLoginError('');
                  }}
                  placeholder="Nhập mật khẩu"
                  className="w-full rounded-xl border border-[#81B0B2]/50 bg-[#FAFAF7] px-3.5 py-2.5 text-sm text-[#132A2E] focus:border-[#00738C] focus:outline-none"
                />
              </div>
            </div>

            {loginError && (
              <p className="rounded-xl bg-[#FEE2E2] px-3 py-2 text-xs font-semibold text-[#991B1B]">
                {loginError}
              </p>
            )}

            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#00738C] py-3 text-sm font-bold text-white hover:bg-[#005A6E]"
            >
              <Lock className="h-4 w-4" />
              Đăng nhập
            </button>

            <p className="text-center text-xs text-[#496267]">
              Chưa có tài khoản?{' '}
              <button
                type="button"
                onClick={() => setActiveTab('register')}
                className="font-bold text-[#00738C] hover:underline"
              >
                Đăng ký miễn phí ngay
              </button>
            </p>
          </form>
        )}

        {/* TAB 2: REGISTER BUYER ACCOUNT */}
        {activeTab === 'register' && (
          <form onSubmit={handleRegister} className="mt-5 space-y-3.5">
            <div>
              <h2 className="font-display text-lg font-extrabold text-[#132A2E]">
                Tạo tài khoản Handy
              </h2>
              <p className="mt-0.5 text-xs text-[#496267]">
                Đăng ký nhanh để theo dõi đơn hàng Escrow 48h, lưu tác phẩm yêu thích và đặt làm
                riêng.
              </p>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-[#496267]">Họ và tên</label>
              <input
                required
                type="text"
                value={regName}
                onChange={(e) => {
                  setRegName(e.target.value);
                  setRegError('');
                }}
                placeholder="Nguyễn Minh Anh"
                className="w-full rounded-xl border border-[#81B0B2]/50 bg-[#FAFAF7] px-3.5 py-2.5 text-sm text-[#132A2E] focus:border-[#00738C] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-[#496267]">Email</label>
              <input
                required
                type="email"
                value={regEmail}
                onChange={(e) => {
                  setRegEmail(e.target.value);
                  setRegError('');
                }}
                placeholder="ban@email.com"
                className="w-full rounded-xl border border-[#81B0B2]/50 bg-[#FAFAF7] px-3.5 py-2.5 text-sm text-[#132A2E] focus:border-[#00738C] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#496267]">
                  Mật khẩu (≥ 6 ký tự)
                </label>
                <input
                  required
                  minLength={6}
                  type="password"
                  value={regPassword}
                  onChange={(e) => {
                    setRegPassword(e.target.value);
                    setRegError('');
                  }}
                  placeholder="••••••"
                  className="w-full rounded-xl border border-[#81B0B2]/50 bg-[#FAFAF7] px-3.5 py-2.5 text-sm text-[#132A2E] focus:border-[#00738C] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#496267]">
                  Nhập lại mật khẩu
                </label>
                <input
                  required
                  minLength={6}
                  type="password"
                  value={regConfirm}
                  onChange={(e) => {
                    setRegConfirm(e.target.value);
                    setRegError('');
                  }}
                  placeholder="••••••"
                  className="w-full rounded-xl border border-[#81B0B2]/50 bg-[#FAFAF7] px-3.5 py-2.5 text-sm text-[#132A2E] focus:border-[#00738C] focus:outline-none"
                />
              </div>
            </div>

            {regError && (
              <p className="rounded-xl bg-[#FEE2E2] px-3 py-2 text-xs font-semibold text-[#991B1B]">
                {regError}
              </p>
            )}

            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#00738C] py-3 text-sm font-bold text-white hover:bg-[#005A6E]"
            >
              <UserPlus className="h-4 w-4" />
              Đăng ký &amp; Đăng nhập ngay
            </button>

            <p className="text-center text-xs text-[#496267]">
              Đã có tài khoản?{' '}
              <button
                type="button"
                onClick={() => setActiveTab('login')}
                className="font-bold text-[#00738C] hover:underline"
              >
                Quay lại đăng nhập
              </button>
            </p>
          </form>
        )}

        {/* TAB 3: KYC SELLER REGISTRATION */}
        {activeTab === 'kyc' &&
          (submitted ? (
            <div className="mt-6 space-y-3 text-center">
              <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#D6EAD4] text-[#00738C]">
                <CheckCircle2 className="h-8 w-8" />
              </span>
              <h3 className="font-display text-lg font-extrabold text-[#132A2E]">
                Đã gửi hồ sơ KYC khởi nghiệp
              </h3>
              <p className="text-xs leading-relaxed text-[#496267]">
                Hồ sơ của xưởng <strong>{studioName}</strong> đã được chuyển đến Ban kiểm duyệt KYC
                của Handy.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="mt-2 rounded-full bg-[#00738C] px-6 py-2.5 text-xs font-bold text-white"
              >
                Đóng cửa sổ
              </button>
            </div>
          ) : (
            <form onSubmit={handleKyc} className="mt-5 space-y-3.5">
              <div className="flex items-center gap-2 text-[#00738C]">
                <Store className="h-5 w-5" />
                <h2 className="font-display text-base font-extrabold text-[#132A2E]">
                  Đăng ký mở gian hàng khởi nghiệp 0đ
                </h2>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#496267]">
                  Họ tên người đại diện
                </label>
                <input
                  required
                  value={applicantName}
                  onChange={(e) => setApplicantName(e.target.value)}
                  placeholder="Nguyễn Minh Khuê"
                  className="w-full rounded-xl border border-[#81B0B2]/50 bg-[#FAFAF7] px-3.5 py-2 text-xs"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#496267]">
                  Tên xưởng / Dự án khởi nghiệp
                </label>
                <input
                  required
                  value={studioName}
                  onChange={(e) => setStudioName(e.target.value)}
                  placeholder="Ví dụ: Xưởng Gốm Mộc An"
                  className="w-full rounded-xl border border-[#81B0B2]/50 bg-[#FAFAF7] px-3.5 py-2.5 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#496267]">
                    Ngành nghề
                  </label>
                  <input
                    value={craft}
                    onChange={(e) => setCraft(e.target.value)}
                    className="w-full rounded-xl border border-[#81B0B2]/50 bg-[#FAFAF7] px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#496267]">Khu vực</label>
                  <input
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="w-full rounded-xl border border-[#81B0B2]/50 bg-[#FAFAF7] px-3 py-2 text-xs"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#496267]">
                  Cam kết vật liệu &amp; bao bì xanh (SDG 12)
                </label>
                <textarea
                  rows={2}
                  value={esgPledge}
                  onChange={(e) => setEsgPledge(e.target.value)}
                  className="w-full rounded-xl border border-[#81B0B2]/50 bg-[#FAFAF7] p-2.5 text-xs"
                />
              </div>
              <button
                type="submit"
                className="w-full rounded-full bg-[#00738C] py-3 text-sm font-bold text-white hover:bg-[#005A6E]"
              >
                Gửi hồ sơ xác thực KYC
              </button>
            </form>
          ))}
      </div>
    </div>
  );
};
