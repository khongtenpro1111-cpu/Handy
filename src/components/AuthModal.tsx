import React, { useState } from 'react';
import { CheckCircle2, KeyRound, Lock, ShieldCheck, Store, X } from 'lucide-react';
import { AuthUser, KycApplication } from '../types';
import { authenticateAccount, HANDY_ACCOUNTS } from '../data/authAccounts';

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
  const [activeTab, setActiveTab] = useState<'login' | 'kyc'>(mode);
  const [email, setEmail] = useState('buyer@handy.vn');
  const [password, setPassword] = useState('123456');
  const [loginError, setLoginError] = useState('');

  // KYC registration state
  const [applicantName, setApplicantName] = useState('Nguyễn Thảo Linh');
  const [studioName, setStudioName] = useState('');
  const [craft, setCraft] = useState('Đồ Gốm Thủ Công');
  const [location, setLocation] = useState('Hà Nội');
  const [esgPledge, setEsgPledge] = useState('Bao bì giấy tái chế và vật liệu tự nhiên 100%');
  const [submitted, setSubmitted] = useState(false);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const matched = authenticateAccount(email, password);
    if (!matched) {
      setLoginError('Email hoặc mật khẩu chưa đúng. Vui lòng chọn một tài khoản phân quyền bên dưới.');
      return;
    }
    setLoginError('');
    onLoginSuccess(matched);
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
        className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-3xl bg-white p-6 shadow-xl"
      >
        <div className="flex items-center justify-between">
          <div className="inline-flex rounded-full border border-[#81B0B2]/40 p-1">
            <button
              type="button"
              onClick={() => {
                setActiveTab('login');
                setSubmitted(false);
              }}
              className={`rounded-full px-3.5 py-1.5 text-xs font-bold ${
                activeTab === 'login' ? 'bg-[#00738C] text-white' : 'text-[#496267]'
              }`}
            >
              Đăng nhập phân quyền
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab('kyc');
                setSubmitted(false);
              }}
              className={`rounded-full px-3.5 py-1.5 text-xs font-bold ${
                activeTab === 'kyc' ? 'bg-[#00738C] text-white' : 'text-[#496267]'
              }`}
            >
              Mở gian hàng 0đ (KYC)
            </button>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1 text-[#496267] hover:bg-[#EFF2D8]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {activeTab === 'login' ? (
          <form onSubmit={handleLogin} className="mt-5 space-y-4">
            <div>
              <h2 className="font-display text-lg font-extrabold text-[#132A2E]">
                Đăng nhập hệ thống Handy
              </h2>
              <p className="mt-0.5 text-xs text-[#496267]">
                Hệ thống tự động phân luồng quyền truy cập theo vai trò tài khoản (RBAC).
              </p>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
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
                  className="w-full rounded-xl border border-[#81B0B2]/50 bg-[#FAFAF7] px-3.5 py-2.5 text-xs text-[#132A2E] focus:border-[#00738C] focus:outline-none"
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
                  className="w-full rounded-xl border border-[#81B0B2]/50 bg-[#FAFAF7] px-3.5 py-2.5 text-xs text-[#132A2E] focus:border-[#00738C] focus:outline-none"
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

            {/* Quick Role Account Picker for Demo / Testing */}
            <div className="border-t border-[#EFF2D8] pt-4">
              <p className="mb-2 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#00738C]">
                <KeyRound className="h-3.5 w-3.5" />
                Chọn nhanh tài khoản phân quyền (điền sẵn)
              </p>
              <div className="space-y-1.5">
                {HANDY_ACCOUNTS.map((acc) => {
                  const selected = acc.email === email;
                  return (
                    <button
                      key={acc.id}
                      type="button"
                      onClick={() => {
                        setEmail(acc.email);
                        setPassword(acc.password);
                        setLoginError('');
                      }}
                      className={`flex w-full items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left transition-colors ${
                        selected
                          ? 'border-[#00738C] bg-[#D6EAD4]/45'
                          : 'border-[#81B0B2]/35 bg-[#FAFAF7] hover:bg-[#EFF2D8]'
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="flex items-center gap-1.5 text-xs font-bold text-[#132A2E]">
                          <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#00738C]" />
                          {acc.roleLabel}
                        </p>
                        <p className="truncate text-[11px] text-[#496267]">{acc.description}</p>
                      </div>
                      <div className="shrink-0 text-right font-mono text-[10px] text-[#00738C]">
                        <div>{acc.email}</div>
                        <div className="text-[#496267]">MK: {acc.password}</div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </form>
        ) : submitted ? (
          <div className="mt-6 space-y-3 text-center">
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#D6EAD4] text-[#00738C]">
              <CheckCircle2 className="h-8 w-8" />
            </span>
            <h3 className="font-display text-lg font-extrabold text-[#132A2E]">
              Đã gửi hồ sơ KYC khởi nghiệp
            </h3>
            <p className="text-xs leading-relaxed text-[#496267]">
              Hồ sơ của xưởng <strong>{studioName}</strong> đã chuyển vào hàng đợi duyệt KYC. Đăng
              nhập tài khoản <strong>Kiểm duyệt viên KYC (`kyc@handy.vn`)</strong> hoặc{' '}
              <strong>Quản trị viên cấp cao (`admin@handy.vn`)</strong> để phê duyệt.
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
                <label className="mb-1 block text-xs font-semibold text-[#496267]">Ngành nghề</label>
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
        )}
      </div>
    </div>
  );
};
