import React, { useState } from 'react';
import { CheckCircle2, Store, X } from 'lucide-react';
import { KycApplication } from '../types';

interface AuthModalProps {
  mode: 'login' | 'kyc';
  onClose: () => void;
  onLoginSuccess: (name: string) => void;
  onSubmitKyc: (app: KycApplication) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  mode,
  onClose,
  onLoginSuccess,
  onSubmitKyc,
}) => {
  const [activeTab, setActiveTab] = useState<'login' | 'kyc'>(mode);
  const [name, setName] = useState('Nguyễn Thảo Linh');
  const [email, setEmail] = useState('thaolinh.craft@handy.vn');
  const [studioName, setStudioName] = useState('');
  const [craft, setCraft] = useState('Đồ Gốm Thủ Công');
  const [location, setLocation] = useState('Hà Nội');
  const [esgPledge, setEsgPledge] = useState('Bao bì giấy tái chế và vật liệu tự nhiên 100%');
  const [submitted, setSubmitted] = useState(false);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    onLoginSuccess(name.trim() || 'Thành viên Handy');
    onClose();
  };

  const handleKyc = (e: React.FormEvent) => {
    e.preventDefault();
    if (!studioName.trim()) return;
    onSubmitKyc({
      id: `KYC-${Math.floor(110 + Math.random() * 880)}`,
      applicantName: name.trim() || 'Nghệ nhân mới',
      studioName: studioName.trim(),
      craft,
      location,
      sampleCount: 5,
      esgPledge,
      submittedAt: '27/12/2026',
      status: 'pending',
      documentNote: 'Đã nộp CCCD & ảnh xưởng chế tác thực tế qua cổng KYC Handy.',
    });
    setSubmitted(true);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-3xl bg-white p-6 shadow-xl"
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
            <h2 className="font-display text-lg font-extrabold text-[#132A2E]">
              Chào mừng đến với Handy
            </h2>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#496267]">Họ và tên</label>
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-xl border border-[#81B0B2]/50 bg-[#FAFAF7] px-3.5 py-2.5 text-sm focus:border-[#00738C] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#496267]">Email</label>
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border border-[#81B0B2]/50 bg-[#FAFAF7] px-3.5 py-2.5 text-sm focus:border-[#00738C] focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="w-full rounded-full bg-[#00738C] py-3 text-sm font-bold text-white hover:bg-[#005A6E]"
            >
              Tiếp tục với tài khoản Handy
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
              Hồ sơ của xưởng <strong>{studioName}</strong> đã chuyển vào hàng đợi duyệt KYC tại
              Cổng Quản trị Admin. Bạn có thể chuyển sang tab <strong>Quản trị Admin</strong> trên
              thanh trên cùng để xem và phê duyệt trực tiếp.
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
