import React, { useState } from 'react';
import { Download, Leaf, Mail, Phone, QrCode } from 'lucide-react';
import { BuyerPage } from '../types';
import { BrandLogo } from './BrandLogo';

interface FooterProps {
  onNavigate: (page: BuyerPage) => void;
  onSwitchRole: (role: 'seller' | 'admin') => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate, onSwitchRole }) => {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  return (
    <footer className="border-t border-[#81B0B2]/35 bg-[#EFF2D8]/65 pb-24 pt-12 lg:pb-12">
      <div className="mx-auto grid max-w-[1280px] grid-cols-1 gap-8 px-4 sm:grid-cols-2 lg:grid-cols-4 lg:px-6">
        {/* Col 1: Brand & SDG 8/12 Mission */}
        <div className="space-y-3">
          <BrandLogo subtitle="Khởi nghiệp & Chế tác Thủ công" />
          <p className="text-xs leading-relaxed text-[#496267]">
            Nền tảng kỹ thuật số đồng hành cùng người mới khởi nghiệp và nghệ nhân độc lập tại Việt
            Nam — lan tỏa giá trị thủ công độc bản theo mục tiêu phát triển bền vững SDG 8 &amp; SDG
            12.
          </p>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#D6EAD4] px-3 py-1 text-[11px] font-bold text-[#132A2E]">
            <Leaf className="h-3.5 w-3.5 text-[#97A675]" />
            Cam kết bao bì sinh học &amp; minh bạch
          </span>
        </div>

        {/* Col 2: Quick Policy Links */}
        <div>
          <h3 className="font-display text-sm font-extrabold text-[#132A2E]">
            Chính sách &amp; Bảo vệ
          </h3>
          <ul className="mt-3 space-y-2 text-xs text-[#496267]">
            <li>
              <button
                type="button"
                onClick={() => onNavigate('policies')}
                className="hover:text-[#00738C]"
              >
                Cơ chế Thanh toán trung gian Escrow 48h
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigate('policies')}
                className="hover:text-[#00738C]"
              >
                Bảo hiểm vỡ hỏng 100% hàng dễ vỡ
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigate('policies')}
                className="hover:text-[#00738C]"
              >
                Quy chuẩn đóng gói 3 lớp giấy &amp; rơm
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigate('custom-studio')}
                className="hover:text-[#00738C]"
              >
                Xưởng thử mẫu Đặt làm riêng 3D
              </button>
            </li>
          </ul>
        </div>

        {/* Col 3: Support 24/7 & Portals */}
        <div>
          <h3 className="font-display text-sm font-extrabold text-[#132A2E]">
            Hỗ trợ 24/7 &amp; Phân hệ
          </h3>
          <ul className="mt-3 space-y-2 text-xs text-[#496267]">
            <li className="flex items-center gap-2">
              <Phone className="h-3.5 w-3.5 text-[#00738C]" />
              Hotline: <strong className="text-[#132A2E]">1900 6868 12</strong>
            </li>
            <li className="flex items-center gap-2">
              <Mail className="h-3.5 w-3.5 text-[#00738C]" />
              Email: <strong className="text-[#132A2E]">hotro@handy.vn</strong>
            </li>
            <li className="pt-1">
              <button
                type="button"
                onClick={() => onSwitchRole('seller')}
                className="font-semibold text-[#00738C] hover:underline"
              >
                → Truy cập Kênh Người Bán (Seller Center)
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onSwitchRole('admin')}
                className="font-semibold text-[#00738C] hover:underline"
              >
                → Cổng Quản Trị Hệ Thống (Admin Portal)
              </button>
            </li>
          </ul>
        </div>

        {/* Col 4: Newsletter */}
        <div>
          <h3 className="font-display text-sm font-extrabold text-[#132A2E]">
            Nhận bản tin xưởng mới
          </h3>
          <p className="mt-2 text-xs leading-relaxed text-[#496267]">
            Cập nhật câu chuyện hậu trường và bộ sưu tập thủ công giới hạn mỗi thứ Sáu.
          </p>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (email.trim()) {
                setSubscribed(true);
                setEmail('');
              }
            }}
            className="mt-3 flex gap-2"
          >
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email của bạn..."
              className="flex-1 rounded-full border border-[#81B0B2]/50 bg-white px-3.5 py-2 text-xs focus:border-[#00738C] focus:outline-none"
            />
            <button
              type="submit"
              className="rounded-full bg-[#00738C] px-4 py-2 text-xs font-bold text-white hover:bg-[#005A6E]"
            >
              Đăng ký
            </button>
          </form>
          {subscribed && (
            <p className="mt-2 text-[11px] font-semibold text-[#00738C]">
              Cảm ơn bạn đã đăng ký nhận bản tin Handy.
            </p>
          )}

          {/* Quick QR Code Card */}
          <div className="mt-4 flex items-center gap-3 rounded-2xl border border-[#81B0B2]/40 bg-white p-3">
            <img
              src="/handy-qr.png"
              alt="Mã QR truy cập website Handy"
              className="h-16 w-16 shrink-0 rounded-lg border border-[#EFF2D8] bg-white p-1"
            />
            <div className="min-w-0">
              <p className="flex items-center gap-1 text-xs font-bold text-[#132A2E]">
                <QrCode className="h-3.5 w-3.5 text-[#00738C]" />
                Quét mã mở Handy
              </p>
              <p className="truncate text-[10px] text-[#496267]">handy-studio.onrender.com</p>
              <a
                href="/handy-qr.png"
                download="handy-qr.png"
                className="mt-1 inline-flex items-center gap-1 text-[11px] font-bold text-[#00738C] hover:underline"
              >
                <Download className="h-3 w-3" />
                Tải ảnh QR
              </a>
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto mt-8 max-w-[1280px] border-t border-[#81B0B2]/30 px-4 pt-5 text-center text-[11px] text-[#496267] lg:px-6">
        © 2026 Dự án Khởi nghiệp &amp; Đổi mới Sáng tạo — Nền tảng kỹ thuật số HANDY. Bảo lưu mọi
        quyền.
      </div>
    </footer>
  );
};
