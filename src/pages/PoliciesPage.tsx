import React, { useState } from 'react';
import {
  ChevronDown,
  Headphones,
  Leaf,
  PackageCheck,
  ShieldCheck,
  Store,
} from 'lucide-react';
import { FAQ_ITEMS } from '../data/mockData';

export const PoliciesPage: React.FC = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const [supportOpen, setSupportOpen] = useState(false);

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-8 pb-20 lg:px-6">
      <div className="max-w-3xl">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#D6EAD4] px-3 py-1 text-xs font-bold text-[#132A2E]">
          <ShieldCheck className="h-3.5 w-3.5 text-[#00738C]" />
          Minh bạch &amp; An toàn cho cả hai phía
        </span>
        <h1 className="mt-2 font-display text-3xl font-extrabold text-[#132A2E]">
          Chính sách Đồng hành, Vận chuyển &amp; Bảo hiểm Escrow
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-[#496267]">
          Handy xây dựng bộ quy chuẩn vận hành riêng cho hàng thủ công độc bản nhằm giải quyết triệt
          để rủi ro vỡ hỏng khi giao hàng, nỗi lo cọc đơn Custom và bài toán chi phí của người mới
          khởi nghiệp.
        </p>
      </div>

      {/* 3 Pillars (per Desktop & Mobile spec) */}
      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-3">
        <section className="rounded-3xl border border-[#81B0B2]/40 bg-white p-6">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#D6EAD4] text-[#00738C]">
            <PackageCheck className="h-6 w-6" />
          </span>
          <h2 className="mt-4 font-display text-lg font-extrabold text-[#132A2E]">
            1. Quy chuẩn Vận chuyển &amp; Bảo hiểm hàng dễ vỡ
          </h2>
          <ul className="mt-3 space-y-2.5 text-sm leading-relaxed text-[#496267]">
            <li>• Đóng gói 3 lớp sinh học: giấy tổ ong, đệm rơm ép &amp; thùng carton tái chế.</li>
            <li>• Bắt buộc quay video niêm phong hộp tại xưởng để kích hoạt Tem Bảo Hiểm 100%.</li>
            <li>• Đồng kiểm khi nhận hàng; bồi hoàn 100% hoặc chế tác mới miễn phí nếu nứt vỡ.</li>
            <li>• Giảm thiểu xốp nhựa, đáp ứng tiêu chuẩn tiêu dùng bền vững SDG 12.</li>
          </ul>
        </section>

        <section className="rounded-3xl border-2 border-[#00738C] bg-[#EFF2D8] p-6">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#00738C] text-white">
            <ShieldCheck className="h-6 w-6" />
          </span>
          <h2 className="mt-4 font-display text-lg font-extrabold text-[#132A2E]">
            2. Cơ chế Thanh toán trung gian Escrow (4 bước)
          </h2>
          <ol className="mt-3 space-y-2.5 text-sm leading-relaxed text-[#132A2E]">
            <li>
              <strong>Bước 1:</strong> Người mua thanh toán (hoặc cọc 50% với đơn Custom) vào Quỹ
              Escrow Handy.
            </li>
            <li>
              <strong>Bước 2:</strong> Nghệ nhân chế tác, gửi ảnh duyệt và quay video đóng gói 3
              lớp.
            </li>
            <li>
              <strong>Bước 3:</strong> Người mua đồng kiểm khi nhận và có <strong>48 giờ</strong>{' '}
              xác nhận nguyên vẹn.
            </li>
            <li>
              <strong>Bước 4:</strong> Hệ thống giải ngân tự động cho nghệ nhân; hỗ trợ phân xử
              tranh chấp 24/7.
            </li>
          </ol>
        </section>

        <section className="rounded-3xl border border-[#81B0B2]/40 bg-white p-6">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#D6EAD4] text-[#97A675]">
            <Store className="h-6 w-6 text-[#00738C]" />
          </span>
          <h2 className="mt-4 font-display text-lg font-extrabold text-[#132A2E]">
            3. Bảo hộ Nghệ nhân &amp; Phát triển bền vững
          </h2>
          <ul className="mt-3 space-y-2.5 text-sm leading-relaxed text-[#496267]">
            <li>• Mở gian hàng 0đ, phí sàn thấp minh bạch chỉ 3%–5% trên đơn hoàn tất.</li>
            <li>• Bảo vệ bản quyền thiết kế độc bản, kiểm duyệt KYC ngăn hàng công nghiệp trà trộn.</li>
            <li>• Bộ khung biên tập câu chuyện xưởng giúp nghệ nhân đăng bán trong dưới 2 phút.</li>
            <li>• Kiểm duyệt Nhãn Xanh ESG thúc đẩy việc làm bền vững (SDG 8 &amp; SDG 12).</li>
          </ul>
        </section>
      </div>

      {/* FAQ Accordion */}
      <section className="mt-10 rounded-3xl border border-[#81B0B2]/35 bg-white p-6 sm:p-8">
        <div className="mb-5 flex items-center justify-between gap-4">
          <h2 className="font-display text-2xl font-extrabold text-[#132A2E]">
            Câu hỏi thường gặp (FAQ)
          </h2>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#97A675]">
            <Leaf className="h-4 w-4" />
            Cập nhật quy chuẩn 2026
          </span>
        </div>

        <div className="divide-y divide-[#EFF2D8]">
          {FAQ_ITEMS.map((item, idx) => {
            const open = openIndex === idx;
            return (
              <div key={item.q} className="py-3.5">
                <button
                  type="button"
                  onClick={() => setOpenIndex(open ? null : idx)}
                  aria-expanded={open}
                  className="flex w-full items-center justify-between gap-4 text-left text-sm font-bold text-[#132A2E] hover:text-[#00738C]"
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-[#00738C] transition-transform ${
                      open ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {open && (
                  <p className="mt-2.5 pr-6 text-sm leading-relaxed text-[#496267]">{item.a}</p>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Floating 24/7 Support Button */}
      <button
        type="button"
        onClick={() => setSupportOpen((v) => !v)}
        className="fixed bottom-20 right-4 z-40 inline-flex items-center gap-2 rounded-full bg-[#00738C] px-4 py-3 text-xs font-bold text-white shadow-lg hover:bg-[#005A6E] lg:bottom-6 lg:right-6"
      >
        <Headphones className="h-4 w-4" />
        Hỗ trợ 24/7
      </button>

      {supportOpen && (
        <div className="fixed bottom-36 right-4 z-50 w-80 rounded-2xl border border-[#81B0B2]/50 bg-white p-4 shadow-xl lg:bottom-20 lg:right-6">
          <p className="font-display text-sm font-extrabold text-[#00738C]">
            Tổng đài Đồng kiểm &amp; Escrow 24/7
          </p>
          <p className="mt-1 text-xs text-[#496267]">
            Hotline: <strong className="text-[#132A2E]">1900 6868 12</strong> • Email:{' '}
            <strong className="text-[#132A2E]">hotro@handy.vn</strong>
          </p>
          <p className="mt-2 rounded-xl bg-[#EFF2D8] p-2.5 text-xs text-[#132A2E]">
            Đội ngũ CSKH luôn sẵn sàng hỗ trợ đối chiếu video mở hộp và giải ngân Escrow trong vòng
            15 phút.
          </p>
        </div>
      )}
    </div>
  );
};
