import React, { useState } from 'react';
import { CheckCircle2, Lock, Store, X } from 'lucide-react';
import { AuthUser, KycApplication } from '../types';
import { authenticateAccount } from '../data/authAccounts';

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
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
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
      setLoginError('Email hoặc mật khẩu chưa chính xác. Vui lòng kiểm tra lại.');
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
              Đăng nhập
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
