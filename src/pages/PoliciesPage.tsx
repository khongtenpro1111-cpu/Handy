import React, { useEffect, useRef, useState } from 'react';
import {
  ChevronDown,
  Headphones,
  Leaf,
  Mail,
  PackageCheck,
  Phone,
  Send,
  ShieldCheck,
  Store,
  X,
} from 'lucide-react';
import { FAQ_ITEMS } from '../data/mockData';

interface SupportMessage {
  id: string;
  sender: 'user' | 'cskh';
  text: string;
  time: string;
}

const SUPPORT_QUICK_TOPICS = [
  'Hỏi về giải ngân Escrow 48h',
  'Hướng dẫn bảo hiểm vỡ hỏng 100%',
  'Cách mở gian hàng khởi nghiệp 0đ',
  'Cần hỗ trợ đơn hàng gấp',
];

export const PoliciesPage: React.FC = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const [supportOpen, setSupportOpen] = useState(false);
  const [supportInput, setSupportInput] = useState('');
  const [isCskhTyping, setIsCskhTyping] = useState(false);
  const [messages, setMessages] = useState<SupportMessage[]>([
    {
      id: 'cskh-welcome',
      sender: 'cskh',
      text: 'Xin chào! Đội ngũ CSKH & Trọng tài Escrow 24/7 của Handy sẵn sàng hỗ trợ bạn về đơn hàng, đồng kiểm 48h, bảo hiểm vỡ hỏng 100% hoặc đăng ký mở xưởng. Bạn cần hỗ trợ nội dung nào?',
      time: 'Vừa xong',
    },
  ]);
  const chatScrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (supportOpen && chatScrollRef.current) {
      chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
    }
  }, [messages, isCskhTyping, supportOpen]);

  const formatNow = () => {
    const d = new Date();
    return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  };

  const buildCskhReply = (text: string) => {
    const lower = text.toLowerCase();
    if (lower.includes('escrow') || lower.includes('48h') || lower.includes('giải ngân')) {
      return 'Tiền đơn hàng được giữ tại Quỹ Escrow Handy. Sau khi bạn nhận hàng và đồng kiểm nguyên vẹn, bạn có 48 giờ để bấm "Xác nhận đã nhận hàng nguyên vẹn" trong mục Tài khoản → Đơn hàng. Sau 48h không có khiếu nại, hệ thống sẽ tự động giải ngân cho xưởng.';
    }
    if (lower.includes('vỡ') || lower.includes('bảo hiểm') || lower.includes('hỏng')) {
      return 'Nếu sản phẩm nứt vỡ khi vận chuyển, bạn hãy giữ nguyên hộp 3 lớp, quay video mở hộp đồng kiểm và bấm "Gửi yêu cầu bảo hiểm vỡ hỏng" ngay trên đơn hàng. Đội ngũ CSKH sẽ đối chiếu với video đóng gói của xưởng và duyệt đền bù 100% hoặc chế tác mới miễn phí trong vòng 24 giờ.';
    }
    if (lower.includes('mở') || lower.includes('gian hàng') || lower.includes('kyc') || lower.includes('0đ')) {
      return 'Mở gian hàng khởi nghiệp trên Handy hoàn toàn 0đ (chỉ thu phí sàn minh bạch 3–5% khi đơn thành công). Bạn bấm biểu tượng Tài khoản góc phải → "Đăng ký khởi nghiệp (0đ)" để nộp hồ sơ KYC, đội kiểm duyệt sẽ xét duyệt trong 15–30 phút.';
    }
    if (lower.includes('gấp') || lower.includes('đơn hàng') || lower.includes('tranh chấp')) {
      return 'Bạn vui lòng gửi mã đơn hàng (ví dụ HDY-1229-xxxx) ngay tại đây hoặc gọi trực tiếp Hotline 1900 6868 12 để trọng tài viên Escrow kiểm tra và xử lý ưu tiên trong vòng 15 phút nhé.';
    }
    return `CSKH Handy đã tiếp nhận yêu cầu "${text.slice(0, 70)}". Chuyên viên hỗ trợ đang kiểm tra thông tin và sẽ phản hồi chi tiết ngay cho bạn — hoặc bạn có thể gọi nhanh Hotline 1900 6868 12.`;
  };

  const sendSupportMessage = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    setMessages((prev) => [
      ...prev,
      { id: `u-${Date.now()}`, sender: 'user', text: trimmed, time: formatNow() },
    ]);
    setSupportInput('');
    setIsCskhTyping(true);

    window.setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        { id: `c-${Date.now()}`, sender: 'cskh', text: buildCskhReply(trimmed), time: formatNow() },
      ]);
      setIsCskhTyping(false);
    }, 550);
  };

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
          để rủi ro vỡ hỏng khi giao hàng, nỗi lo cọc đơn đặt làm riêng và bài toán chi phí của
          người mới khởi nghiệp.
        </p>
      </div>

      {/* 3 Pillars */}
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
              <strong>Bước 1:</strong> Người mua thanh toán (hoặc cọc 50% với đơn đặt làm riêng) vào
              Quỹ Escrow Handy.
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
      {!supportOpen && (
        <button
          type="button"
          onClick={() => setSupportOpen(true)}
          className="fixed bottom-20 right-4 z-40 inline-flex items-center gap-2 rounded-full bg-[#00738C] px-4 py-3 text-xs font-bold text-white shadow-lg transition-transform hover:scale-[1.03] hover:bg-[#005A6E] lg:bottom-6 lg:right-6"
        >
          <Headphones className="h-4 w-4" />
          Hỗ trợ 24/7
        </button>
      )}

      {/* Interactive CSKH 24/7 Live Support Chatbox */}
      {supportOpen && (
        <div
          role="dialog"
          aria-label="Hỗ trợ trực tuyến Handy 24/7"
          className="fixed bottom-16 right-3 z-50 flex h-[470px] w-[calc(100vw-1.5rem)] max-w-[380px] flex-col overflow-hidden rounded-3xl border border-[#81B0B2]/55 bg-white shadow-2xl lg:bottom-6 lg:right-6"
        >
          {/* Header */}
          <div className="flex items-center justify-between gap-3 bg-[#00738C] px-4 py-3 text-white">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/15">
                <Headphones className="h-4 w-4" />
              </span>
              <div>
                <p className="text-xs font-extrabold">Tổng đài Đồng kiểm &amp; Escrow 24/7</p>
                <p className="text-[11px] text-[#D6EAD4]">Trực tuyến • Phản hồi trong 15 phút</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setSupportOpen(false)}
              aria-label="Đóng hộp hỗ trợ"
              className="rounded-full p-1 text-white/90 hover:bg-white/15"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Direct Hotline & Email Bar */}
          <div className="flex items-center justify-between gap-2 border-b border-[#EFF2D8] bg-[#EFF2D8]/70 px-4 py-2 text-[11px]">
            <a
              href="tel:1900686812"
              className="inline-flex items-center gap-1 font-bold text-[#00738C] hover:underline"
            >
              <Phone className="h-3 w-3" />
              1900 6868 12
            </a>
            <a
              href="mailto:hotro@handy.vn"
              className="inline-flex items-center gap-1 font-semibold text-[#132A2E] hover:text-[#00738C]"
            >
              <Mail className="h-3 w-3 text-[#00738C]" />
              hotro@handy.vn
            </a>
          </div>

          {/* Messages */}
          <div ref={chatScrollRef} className="flex-1 space-y-3 overflow-y-auto bg-[#FAFAF7] p-3.5">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex flex-col ${m.sender === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                    m.sender === 'user'
                      ? 'rounded-br-sm bg-[#00738C] text-white'
                      : 'rounded-bl-sm border border-[#81B0B2]/35 bg-white text-[#132A2E]'
                  }`}
                >
                  {m.text}
                </div>
                <span className="mt-1 px-1 text-[10px] text-[#496267]">{m.time}</span>
              </div>
            ))}
            {isCskhTyping && (
              <span className="inline-block rounded-2xl border border-[#81B0B2]/35 bg-white px-3 py-2 text-[11px] text-[#496267]">
                Chuyên viên CSKH đang trả lời...
              </span>
            )}
          </div>

          {/* Quick Topic Chips */}
          <div className="no-scrollbar flex gap-1.5 overflow-x-auto border-t border-[#EFF2D8] bg-white px-3 py-2">
            {SUPPORT_QUICK_TOPICS.map((topic) => (
              <button
                key={topic}
                type="button"
                onClick={() => sendSupportMessage(topic)}
                className="shrink-0 rounded-full border border-[#81B0B2]/50 bg-[#EFF2D8]/70 px-2.5 py-1 text-[11px] font-medium text-[#132A2E] hover:border-[#00738C] hover:text-[#00738C]"
              >
                {topic}
              </button>
            ))}
          </div>

          {/* Message Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendSupportMessage(supportInput);
            }}
            className="flex items-center gap-2 border-t border-[#EFF2D8] bg-white p-2.5"
          >
            <input
              type="text"
              value={supportInput}
              onChange={(e) => setSupportInput(e.target.value)}
              placeholder="Nhập câu hỏi hoặc mã đơn hàng..."
              className="flex-1 rounded-full border border-[#81B0B2]/50 bg-[#FAFAF7] px-3.5 py-2 text-xs text-[#132A2E] focus:border-[#00738C] focus:bg-white focus:outline-none"
            />
            <button
              type="submit"
              disabled={!supportInput.trim()}
              aria-label="Gửi yêu cầu hỗ trợ"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#00738C] text-white transition-colors hover:bg-[#005A6E] disabled:opacity-45"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
