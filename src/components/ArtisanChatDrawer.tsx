import React, { useEffect, useRef, useState } from 'react';
import { ImagePlus, Send, X } from 'lucide-react';
import { Artisan } from '../types';

export interface ChatMessage {
  id: string;
  sender: 'buyer' | 'artisan';
  text: string;
  time: string;
  imageUrl?: string;
}

interface ArtisanChatDrawerProps {
  artisan: Artisan;
  productName?: string;
  customSummary?: string;
  customImageUrl?: string;
  onClose: () => void;
}

export const ArtisanChatDrawer: React.FC<ArtisanChatDrawerProps> = ({
  artisan,
  productName,
  customSummary,
  customImageUrl,
  onClose,
}) => {
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    {
      id: `welcome-${artisan.id}`,
      sender: 'artisan',
      text: productName
        ? `Chào bạn, mình là ${artisan.name} từ ${artisan.studioName}. Bạn cần tư vấn thêm về "${productName}" hay muốn tùy chỉnh kích thước, màu sắc theo yêu cầu? Nhắn trực tiếp cho xưởng nhé!`
        : `Chào bạn, mình là ${artisan.name} từ ${artisan.studioName}. Bạn đang tìm mẫu có sẵn hay muốn đặt làm riêng? Nhắn cho xưởng nhé!`,
      time: 'Vừa xong',
    },
  ]);

  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  const formatNow = () => {
    const d = new Date();
    return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  };

  const buildReply = (msg: string) => {
    const lower = msg.toLowerCase();
    if (lower.includes('cấu hình') || lower.includes('báo giá') || lower.includes('khắc')) {
      return `Xưởng đã nhận mẫu tùy chỉnh của bạn! Với yêu cầu này, thời gian hoàn thiện là ${artisan.avgLeadDays}. Xưởng sẽ gửi ảnh phác thảo/thành phẩm cho bạn duyệt trước khi đóng hộp 3 lớp và giao qua cọc Escrow 50%.`;
    }
    if (lower.includes('vỡ') || lower.includes('đóng gói') || lower.includes('ship')) {
      return `Mọi đơn gửi tỉnh xưởng đều đóng đủ 3 lớp (giấy tổ ong + đệm rơm ép + thùng carton tái chế) kèm video niêm phong để kích hoạt Tem Bảo Hiểm Vỡ Hỏng 100% của Handy nên bạn hoàn toàn yên tâm nhé.`;
    }
    if (lower.includes('lịch') || lower.includes('bao lâu') || lower.includes('ngày')) {
      return `Tuần này xưởng vẫn nhận đơn mới bạn nhé. Thời gian chế tác trung bình của ${artisan.studioName} là ${artisan.avgLeadDays} và tỷ lệ đúng hạn đạt ${artisan.onTimeRate}%.`;
    }
    return `Cảm ơn bạn đã nhắn cho ${artisan.studioName}! Mình đã ghi nhận tin nhắn và sẽ kiểm tra chi tiết tại xưởng rồi phản hồi ngay cho bạn nhé.`;
  };

  const sendMessage = (text: string, imageUrl?: string) => {
    const trimmed = text.trim();
    if (!trimmed && !imageUrl) return;
    const userMsg: ChatMessage = {
      id: `m-${Date.now()}`,
      sender: 'buyer',
      text: trimmed || 'Đã gửi ảnh mẫu tham khảo',
      time: formatNow(),
      imageUrl,
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    window.setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        {
          id: `r-${Date.now()}`,
          sender: 'artisan',
          text: buildReply(trimmed || 'ảnh mẫu tham khảo'),
          time: formatNow(),
        },
      ]);
      setIsTyping(false);
    }, 600);
  };

  const handleAttachPhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        sendMessage('Mình gửi ảnh mẫu tham khảo cho xưởng xem nhé:', reader.result);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const quickPrompts = [
    ...(customSummary
      ? [
          {
            label: 'Gửi cấu hình Custom vừa chọn để báo giá',
            text: `Mình muốn hỏi báo giá mẫu đặt làm riêng: ${customSummary}`,
            image: customImageUrl,
          },
        ]
      : []),
    {
      label: 'Hỏi lịch chế tác tuần này',
      text: 'Cho mình hỏi lịch chế tác tuần này còn trống không?',
    },
    {
      label: 'Hỏi đóng gói 3 lớp chống vỡ',
      text: 'Đóng gói 3 lớp giao liên tỉnh có đảm bảo chống vỡ không?',
    },
  ];

  return (
    <div
      role="dialog"
      aria-label={`Chat trực tiếp với ${artisan.studioName}`}
      className="fixed bottom-16 right-3 z-50 flex h-[480px] w-[calc(100vw-1.5rem)] max-w-[380px] flex-col overflow-hidden rounded-3xl border border-[#81B0B2]/55 bg-white shadow-2xl lg:bottom-5 lg:right-6"
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-3 bg-[#00738C] px-4 py-3 text-white">
        <div className="flex min-w-0 items-center gap-2.5">
          <img
            src={artisan.avatar}
            alt={artisan.name}
            className="h-9 w-9 shrink-0 rounded-full border-2 border-white/70 object-cover"
          />
          <div className="min-w-0">
            <p className="truncate text-xs font-extrabold">{artisan.studioName}</p>
            <p className="truncate text-[11px] text-[#D6EAD4]">
              {artisan.name} • Phản hồi trong 15 phút
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Đóng khung chat"
          className="rounded-full p-1 text-white/90 hover:bg-white/15"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto bg-[#FAFAF7] p-3.5">
        {messages.map((m) => (
          <div
            key={m.id}
            className={`flex flex-col ${m.sender === 'buyer' ? 'items-end' : 'items-start'}`}
          >
            <div
              className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                m.sender === 'buyer'
                  ? 'rounded-br-sm bg-[#00738C] text-white'
                  : 'rounded-bl-sm border border-[#81B0B2]/35 bg-white text-[#132A2E]'
              }`}
            >
              {m.imageUrl && (
                <img
                  src={m.imageUrl}
                  alt="Ảnh đính kèm"
                  className="mb-2 max-h-36 w-full rounded-xl object-cover"
                />
              )}
              <p>{m.text}</p>
            </div>
            <span className="mt-1 px-1 text-[10px] text-[#496267]">{m.time}</span>
          </div>
        ))}

        {isTyping && (
          <div className="flex items-start">
            <span className="rounded-2xl border border-[#81B0B2]/35 bg-white px-3 py-2 text-[11px] text-[#496267]">
              {artisan.name} đang soạn tin...
            </span>
          </div>
        )}
      </div>

      {/* Quick Prompts */}
      <div className="no-scrollbar flex gap-1.5 overflow-x-auto border-t border-[#EFF2D8] bg-white px-3 py-2">
        {quickPrompts.map((item) => (
          <button
            key={item.label}
            type="button"
            onClick={() => sendMessage(item.text, item.image)}
            className="shrink-0 rounded-full border border-[#81B0B2]/50 bg-[#EFF2D8]/70 px-2.5 py-1 text-[11px] font-medium text-[#132A2E] hover:border-[#00738C] hover:text-[#00738C]"
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Input */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendMessage(input);
        }}
        className="flex items-center gap-2 border-t border-[#EFF2D8] bg-white p-2.5"
      >
        <label
          title="Gửi ảnh mẫu tham khảo"
          className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full text-[#496267] hover:bg-[#EFF2D8] hover:text-[#00738C]"
        >
          <ImagePlus className="h-4 w-4" />
          <input type="file" accept="image/*" className="hidden" onChange={handleAttachPhoto} />
        </label>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={`Nhắn cho ${artisan.studioName}...`}
          className="flex-1 rounded-full border border-[#81B0B2]/50 bg-[#FAFAF7] px-3.5 py-2 text-xs text-[#132A2E] focus:border-[#00738C] focus:bg-white focus:outline-none"
        />
        <button
          type="submit"
          disabled={!input.trim()}
          aria-label="Gửi tin nhắn"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#00738C] text-white transition-colors hover:bg-[#005A6E] disabled:opacity-45"
        >
          <Send className="h-4 w-4" />
        </button>
      </form>
    </div>
  );
};
