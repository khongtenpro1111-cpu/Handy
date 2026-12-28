import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BadgeCheck,
  Calendar,
  ChevronRight,
  Clock,
  ImagePlus,
  Leaf,
  MapPin,
  MessageSquare,
  Paintbrush,
  Pencil,
  Search,
  Send,
  Star,
  Store,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { Artisan, CraftCategoryId, Product } from '../types';
import { CATEGORY_META } from '../data/mockData';
import { ProductCard } from '../components/ProductCard';
import { EditStudioModal } from '../components/EditStudioModal';

interface ArtisanStorefrontPageProps {
  artisan: Artisan;
  allArtisans: Artisan[];
  products: Product[];
  wishlist: string[];
  currentUserName: string;
  ownedArtisanId?: string;
  onToggleWishlist: (id: string) => void;
  onSelectProduct: (p: Product) => void;
  onSelectArtisan: (id: string) => void;
  onOpenCustomStudio: () => void;
  onUpdateArtisan: (updated: Artisan) => void;
  onGoSellerCenter: () => void;
}

interface ChatMessage {
  id: string;
  sender: 'buyer' | 'artisan';
  text: string;
  time: string;
  imageUrl?: string;
}

interface SubmittedReview {
  id: string;
  author: string;
  date: string;
  rating: number;
  comment: string;
  productName: string;
  tags: string[];
  photo?: string;
  verifiedPurchase: boolean;
}

const REVIEW_TAGS = [
  'Đúng hẹn chế tác',
  'Đóng gói 3 lớp chắc chắn',
  'Chất liệu đúng mô tả',
  'Tư vấn nhiệt tình',
];

const STAR_LABELS = ['', 'Chưa hài lòng', 'Cần cải thiện', 'Đạt yêu cầu', 'Rất tốt', 'Xuất sắc'];

const QUICK_PROMPTS = [
  'Cho mình hỏi lịch chế tác tuần này còn trống không?',
  'Mình muốn khắc tên riêng lên sản phẩm làm quà tặng',
  'Đóng gói 3 lớp giao liên tỉnh có đảm bảo chống vỡ không?',
];

export const ArtisanStorefrontPage: React.FC<ArtisanStorefrontPageProps> = ({
  artisan,
  allArtisans,
  products,
  wishlist,
  currentUserName,
  ownedArtisanId,
  onToggleWishlist,
  onSelectProduct,
  onSelectArtisan,
  onOpenCustomStudio,
  onUpdateArtisan,
  onGoSellerCenter,
}) => {
  const isOwnShop = ownedArtisanId === artisan.id;
  const [editStudioOpen, setEditStudioOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'all' | 'custom' | 'stories' | 'reviews'>('all');
  const [followingIds, setFollowingIds] = useState<string[]>([]);
  const [chatOpen, setChatOpen] = useState(false);
  const [chatInput, setChatInput] = useState('');
  const [chatByArtisan, setChatByArtisan] = useState<Record<string, ChatMessage[]>>({});
  const [isArtisanTyping, setIsArtisanTyping] = useState(false);
  const [artisanSearch, setArtisanSearch] = useState('');
  const [specialtyFilter, setSpecialtyFilter] = useState<CraftCategoryId | 'all'>('all');
  const chatScrollRef = useRef<HTMLDivElement>(null);

  // Buyer Artisan Review state
  const [customReviewsByArtisan, setCustomReviewsByArtisan] = useState<
    Record<string, SubmittedReview[]>
  >({});
  const [reviewRating, setReviewRating] = useState<number>(5);
  const [hoverRating, setHoverRating] = useState<number>(0);
  const [reviewProduct, setReviewProduct] = useState<string>('Trải nghiệm chung với xưởng');
  const [reviewSelectedTags, setReviewSelectedTags] = useState<string[]>(['Đóng gói 3 lớp chắc chắn']);
  const [reviewText, setReviewText] = useState<string>('');
  const [reviewPhoto, setReviewPhoto] = useState<string>('');
  const [reviewSuccess, setReviewSuccess] = useState<boolean>(false);

  const following = followingIds.includes(artisan.id);

  const currentMessages: ChatMessage[] = useMemo(() => {
    if (chatByArtisan[artisan.id]) return chatByArtisan[artisan.id];
    return [
      {
        id: `welcome-${artisan.id}`,
        sender: 'artisan',
        text: `Chào bạn, mình là ${artisan.name} từ ${artisan.studioName}. Bạn đang tìm mẫu có sẵn hay muốn đặt làm riêng theo ý tưởng cá nhân? Nhắn cho xưởng nhé!`,
        time: 'Vừa xong',
      },
    ];
  }, [chatByArtisan, artisan]);

  useEffect(() => {
    if (chatOpen && chatScrollRef.current) {
      chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
    }
  }, [currentMessages, chatOpen, isArtisanTyping]);

  const formatNow = () => {
    const d = new Date();
    return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  };

  const buildWorkshopReply = (msg: string, target: Artisan) => {
    const lower = msg.toLowerCase();
    if (lower.includes('lịch') || lower.includes('tuần') || lower.includes('bao lâu')) {
      return `Tuần này xưởng vẫn nhận thêm đơn mới bạn nhé. Thời gian chế tác trung bình của ${target.studioName} là ${target.avgLeadDays}, trước khi gói hàng mình sẽ chụp ảnh thực tế gửi bạn duyệt.`;
    }
    if (lower.includes('khắc') || lower.includes('tên') || lower.includes('quà')) {
      return `Xưởng có nhận khắc tên và viết thiệp tặng riêng bạn nhé! Bạn gửi giúp mình nội dung muốn khắc hoặc chọn mẫu ở mục "Đặt làm riêng" để chốt nhanh qua cọc Escrow 50%.`;
    }
    if (lower.includes('vỡ') || lower.includes('đóng gói') || lower.includes('ship')) {
      return `Mọi đơn gửi tỉnh xưởng đều đóng đủ 3 lớp (giấy tổ ong + đệm rơm ép + thùng carton tái chế) và quay video niêm phong để kích hoạt Tem Bảo Hiểm Vỡ Hỏng 100% của Handy nên bạn hoàn toàn yên tâm nhé.`;
    }
    return `Cảm ơn bạn đã nhắn cho ${target.studioName}! Mình đã nhận được thông tin "${msg.slice(0, 60)}" và sẽ kiểm tra nguyên liệu tại xưởng rồi báo giá chi tiết cho bạn ngay nhé.`;
  };

  const sendMessage = (text: string, imageUrl?: string) => {
    const trimmed = text.trim();
    if (!trimmed && !imageUrl) return;
    const targetArtisan = artisan;
    const userMsg: ChatMessage = {
      id: `m-${Date.now()}`,
      sender: 'buyer',
      text: trimmed || 'Đã gửi ảnh mẫu tham khảo',
      time: formatNow(),
      imageUrl,
    };

    setChatByArtisan((prev) => {
      const existing = prev[targetArtisan.id] ?? currentMessages;
      return { ...prev, [targetArtisan.id]: [...existing, userMsg] };
    });
    setChatInput('');
    setIsArtisanTyping(true);

    window.setTimeout(() => {
      const reply: ChatMessage = {
        id: `r-${Date.now()}`,
        sender: 'artisan',
        text: buildWorkshopReply(trimmed || 'ảnh mẫu tham khảo', targetArtisan),
        time: formatNow(),
      };
      setChatByArtisan((prev) => {
        const existing = prev[targetArtisan.id] ?? [];
        return { ...prev, [targetArtisan.id]: [...existing, reply] };
      });
      setIsArtisanTyping(false);
    }, 650);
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

  const filteredArtisans = useMemo(() => {
    const q = artisanSearch.trim().toLowerCase();
    return allArtisans.filter((a) => {
      if (specialtyFilter !== 'all' && a.specialty !== specialtyFilter) return false;
      if (q) {
        const hay = `${a.studioName} ${a.name} ${a.location}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [allArtisans, artisanSearch, specialtyFilter]);

  const artisanProducts = products.filter((p) => p.artisanId === artisan.id);
  const customProducts = artisanProducts.filter((p) => p.acceptsCustom);
  const addedReviews = customReviewsByArtisan[artisan.id] ?? [];
  const allReviews: SubmittedReview[] = [
    ...addedReviews,
    ...artisanProducts.flatMap((p) =>
      p.reviews.map((r) => ({
        id: r.id,
        author: r.author,
        date: r.date,
        rating: r.rating,
        comment: r.comment,
        productName: p.name,
        tags: r.isCustomOrder ? ['Đơn đặt làm riêng'] : [],
        photo: r.photo,
        verifiedPurchase: r.verifiedPurchase,
      }))
    ),
  ];

  const liveReviewCount = artisan.reviewCount + addedReviews.length;
  const liveAvgRating =
    addedReviews.length === 0
      ? artisan.rating
      : Number(
          (
            (artisan.rating * artisan.reviewCount +
              addedReviews.reduce((s, r) => s + r.rating, 0)) /
            liveReviewCount
          ).toFixed(1)
        );

  const toggleReviewTag = (tag: string) => {
    setReviewSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const handleReviewPhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setReviewPhoto(reader.result);
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewText.trim()) return;
    const now = new Date();
    const dateStr = `${String(now.getDate()).padStart(2, '0')}/${String(now.getMonth() + 1).padStart(2, '0')}/${now.getFullYear()}`;
    const nextReview: SubmittedReview = {
      id: `user-rev-${Date.now()}`,
      author: currentUserName,
      date: dateStr,
      rating: reviewRating,
      comment: reviewText.trim(),
      productName: reviewProduct,
      tags: reviewSelectedTags,
      photo: reviewPhoto || undefined,
      verifiedPurchase: true,
    };

    setCustomReviewsByArtisan((prev) => ({
      ...prev,
      [artisan.id]: [nextReview, ...(prev[artisan.id] ?? [])],
    }));
    setReviewText('');
    setReviewPhoto('');
    setReviewRating(5);
    setReviewSuccess(true);
    window.setTimeout(() => setReviewSuccess(false), 3000);
  };

  const toggleFollow = () => {
    setFollowingIds((prev) =>
      prev.includes(artisan.id) ? prev.filter((id) => id !== artisan.id) : [...prev, artisan.id]
    );
  };

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-6 pb-16 lg:px-6 lg:py-8">
      {/* Breadcrumb matching ExplorePage */}
      <nav className="mb-4 flex items-center gap-1.5 text-xs text-[#496267]" aria-label="Breadcrumb">
        <span>Trang chủ</span>
        <ChevronRight className="h-3.5 w-3.5" />
        <span>Nghệ nhân</span>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="font-semibold text-[#132A2E]">{artisan.studioName}</span>
      </nav>

      {/* Mobile Artisan Quick Switcher */}
      <div className="no-scrollbar mb-4 flex items-center gap-2 overflow-x-auto pb-1 lg:hidden">
        {allArtisans.map((a) => (
          <button
            key={a.id}
            type="button"
            onClick={() => onSelectArtisan(a.id)}
            className={`inline-flex shrink-0 items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors ${
              a.id === artisan.id
                ? 'border-[#00738C] bg-[#00738C] text-white'
                : 'border-[#81B0B2]/45 bg-white text-[#132A2E]'
            }`}
          >
            <img
              src={a.avatar}
              alt={a.name}
              className="h-5 w-5 rounded-full object-cover"
            />
            {a.studioName}
          </button>
        ))}
      </div>

      {/* Main 2-Column Asymmetric Layout (matching ExplorePage) */}
      <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
        {/* LEFT SIDEBAR: Artisan Directory */}
        <aside className="hidden w-[280px] shrink-0 rounded-2xl border border-[#81B0B2]/35 bg-white p-4 lg:sticky lg:top-24 lg:block">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-display text-base font-bold text-[#132A2E]">
              Danh sách nghệ nhân
            </h2>
            <span className="tabular-nums rounded-full bg-[#EFF2D8] px-2 py-0.5 text-[11px] font-bold text-[#00738C]">
              {filteredArtisans.length}
            </span>
          </div>

          {/* Search inside artisan list */}
          <div className="relative mb-3">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#81B0B2]" />
            <input
              type="search"
              value={artisanSearch}
              onChange={(e) => setArtisanSearch(e.target.value)}
              placeholder="Tìm tên xưởng, nghệ nhân..."
              className="w-full rounded-xl border border-[#81B0B2]/45 bg-[#FAFAF7] py-2 pl-8 pr-3 text-xs text-[#132A2E] placeholder:text-[#496267]/75 focus:border-[#00738C] focus:bg-white focus:outline-none"
            />
          </div>

          {/* Specialty filter pills */}
          <div className="mb-3.5 flex flex-wrap gap-1.5 border-b border-[#EFF2D8] pb-3.5">
            <button
              type="button"
              onClick={() => setSpecialtyFilter('all')}
              className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                specialtyFilter === 'all'
                  ? 'bg-[#00738C] text-white'
                  : 'bg-[#FAFAF7] text-[#496267] hover:bg-[#EFF2D8]'
              }`}
            >
              Tất cả
            </button>
            {CATEGORY_META.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSpecialtyFilter(cat.id)}
                className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                  specialtyFilter === cat.id
                    ? 'bg-[#00738C] text-white'
                    : 'bg-[#FAFAF7] text-[#496267] hover:bg-[#EFF2D8]'
                }`}
              >
                {cat.shortTitle}
              </button>
            ))}
          </div>

          {/* Vertical Artisan Cards */}
          <div className="space-y-2">
            {filteredArtisans.length === 0 ? (
              <p className="py-4 text-center text-xs text-[#496267]">
                Không tìm thấy nghệ nhân phù hợp.
              </p>
            ) : (
              filteredArtisans.map((item) => {
                const selected = item.id === artisan.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onSelectArtisan(item.id)}
                    className={`flex w-full items-start gap-3 rounded-xl border p-3 text-left transition-all ${
                      selected
                        ? 'border-[#00738C] bg-[#D6EAD4]/40 shadow-xs'
                        : 'border-transparent bg-[#FAFAF7] hover:border-[#81B0B2]/45 hover:bg-[#EFF2D8]/50'
                    }`}
                  >
                    <img
                      src={item.avatar}
                      alt={item.name}
                      className="h-11 w-11 shrink-0 rounded-xl object-cover ring-2 ring-white"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1">
                        <p
                          className={`truncate text-xs font-bold ${
                            selected ? 'text-[#00738C]' : 'text-[#132A2E]'
                          }`}
                        >
                          {item.studioName}
                        </p>
                        {item.verified && (
                          <BadgeCheck className="h-3.5 w-3.5 shrink-0 text-[#00738C]" />
                        )}
                      </div>
                      <p className="truncate text-[11px] text-[#496267]">{item.name}</p>
                      <div className="mt-1 flex items-center justify-between gap-2 text-[11px] text-[#496267]">
                        <span className="inline-flex items-center gap-0.5 truncate">
                          <MapPin className="h-3 w-3 shrink-0 text-[#81B0B2]" />
                          {item.location.split(',')[0]}
                        </span>
                        <span className="tabular-nums inline-flex shrink-0 items-center gap-0.5 font-semibold text-[#132A2E]">
                          <Star className="h-3 w-3 fill-[#97A675] text-[#97A675]" />
                          {item.rating.toFixed(1)}
                        </span>
                      </div>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </aside>

        {/* RIGHT MAIN CONTENT: Artisan Profile & Storefront */}
        <div className="min-w-0 flex-1">
          {/* Cover Banner & Profile Card */}
          <div className="overflow-hidden rounded-3xl border border-[#81B0B2]/40 bg-white">
            <div className="relative h-40 w-full sm:h-52">
              <img
                src={artisan.coverImage}
                alt={artisan.studioName}
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#132A2E]/60 via-[#132A2E]/15 to-transparent" />
            </div>

            <div className="relative px-5 pb-6 sm:px-7">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
                  <img
                    src={artisan.avatar}
                    alt={artisan.name}
                    className="-mt-12 h-22 w-22 rounded-2xl border-4 border-white object-cover shadow-md"
                  />
                  <div className="pt-1 sm:pt-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <h1 className="font-display text-xl font-extrabold text-[#132A2E] sm:text-2xl">
                        {artisan.studioName}
                      </h1>
                      {artisan.verified && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#D6EAD4] px-2.5 py-0.5 text-[11px] font-bold text-[#132A2E]">
                          <BadgeCheck className="h-3.5 w-3.5 text-[#00738C]" />
                          Nghệ nhân ưu tú • Xác thực 100%
                        </span>
                      )}
                    </div>
                    <p className="mt-1 flex flex-wrap items-center gap-3 text-xs text-[#496267]">
                      <span className="font-semibold text-[#132A2E]">{artisan.name}</span>
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5 text-[#81B0B2]" />
                        {artisan.location}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5 text-[#81B0B2]" />
                        Tham gia {artisan.joinedDate}
                      </span>
                    </p>
                  </div>
                </div>

                {/* Action Buttons: Owner controls vs Buyer controls */}
                <div className="flex flex-wrap items-center gap-2">
                  {isOwnShop ? (
                    <>
                      <button
                        type="button"
                        onClick={() => setEditStudioOpen(true)}
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#00738C] px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-[#005A6E]"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        Chỉnh sửa gian hàng
                      </button>
                      <button
                        type="button"
                        onClick={onGoSellerCenter}
                        className="inline-flex items-center gap-1.5 rounded-full border border-[#00738C] bg-[#EFF2D8] px-4 py-2 text-xs font-bold text-[#00738C] transition-colors hover:bg-[#D6EAD4]"
                      >
                        <Store className="h-3.5 w-3.5" />
                        Quản lý Kênh Người bán
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={toggleFollow}
                        className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold transition-colors ${
                          following
                            ? 'bg-[#D6EAD4] text-[#00738C]'
                            : 'bg-[#00738C] text-white hover:bg-[#005A6E]'
                        }`}
                      >
                        <UserPlus className="h-3.5 w-3.5" />
                        {following ? 'Đang theo dõi' : '+ Theo dõi'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setChatOpen(true)}
                        className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-bold transition-colors ${
                          chatOpen
                            ? 'border-[#00738C] bg-[#D6EAD4]/65 text-[#00738C]'
                            : 'border-[#81B0B2] bg-white text-[#132A2E] hover:bg-[#EFF2D8]'
                        }`}
                      >
                        <MessageSquare className="h-3.5 w-3.5 text-[#00738C]" />
                        Gửi tin nhắn
                      </button>
                      <button
                        type="button"
                        onClick={onOpenCustomStudio}
                        className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#00738C] bg-[#EFF2D8] px-4 py-1.5 text-xs font-bold text-[#00738C] hover:bg-[#00738C] hover:text-white"
                      >
                        <Paintbrush className="h-3.5 w-3.5" />
                        Đặt làm riêng
                      </button>
                    </>
                  )}
                </div>
              </div>

              {/* Bio & Green Pledge */}
              <div className="mt-5 grid grid-cols-1 gap-4 xl:grid-cols-12">
                <p className="text-sm leading-relaxed text-[#496267] xl:col-span-7">
                  {artisan.bio}
                </p>
                <div className="rounded-2xl border border-[#D6EAD4] bg-[#EFF2D8]/85 p-3.5 text-xs xl:col-span-5">
                  <p className="flex items-center gap-1.5 font-bold text-[#00738C]">
                    <Leaf className="h-4 w-4 text-[#97A675]" />
                    Cam kết Xanh (SDG 12)
                  </p>
                  <p className="mt-1 leading-relaxed text-[#132A2E]">{artisan.greenCommitment}</p>
                </div>
              </div>

              {/* 5-Column Trust Metrics Bar */}
              <div className="mt-5 grid grid-cols-2 gap-3 border-t border-[#EFF2D8] pt-5 sm:grid-cols-5">
                {[
                  {
                    label: 'Người theo dõi',
                    value: (artisan.followers + (following ? 1 : 0)).toLocaleString('vi-VN'),
                    icon: Users,
                  },
                  { label: 'Số tác phẩm', value: `${artisan.productCount} mẫu`, icon: Paintbrush },
                  {
                    label: 'Điểm đánh giá',
                    value: `${liveAvgRating.toFixed(1)} ★ (${liveReviewCount})`,
                    icon: Star,
                  },
                  { label: 'Tỷ lệ đúng hạn', value: `${artisan.onTimeRate}%`, icon: BadgeCheck },
                  { label: 'Chế tác trung bình', value: artisan.avgLeadDays, icon: Clock },
                ].map((m) => (
                  <div key={m.label} className="rounded-xl bg-[#FAFAF7] p-3">
                    <p className="text-[11px] text-[#496267]">{m.label}</p>
                    <p className="tabular-nums mt-0.5 text-sm font-extrabold text-[#00738C]">
                      {m.value}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* 4 Content Tabs */}
          <div className="no-scrollbar mt-6 flex gap-2 overflow-x-auto border-b border-[#81B0B2]/30 pb-3">
            {(
              [
                { id: 'all', label: `Tác phẩm đang bán (${artisanProducts.length})` },
                { id: 'custom', label: `Nhận đặt làm riêng (${customProducts.length})` },
                { id: 'stories', label: `Câu chuyện hậu trường (${artisan.storyPosts.length})` },
                { id: 'reviews', label: `Đánh giá khách hàng (${allReviews.length})` },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`shrink-0 rounded-full px-4 py-2 text-xs font-bold transition-colors ${
                  activeTab === t.id
                    ? 'bg-[#00738C] text-white'
                    : 'bg-white text-[#496267] hover:bg-[#EFF2D8]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {/* Tab Body */}
          <div className="mt-6">
            {(activeTab === 'all' || activeTab === 'custom') && (
              <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
                {(activeTab === 'all' ? artisanProducts : customProducts).map((p) => (
                  <ProductCard
                    key={p.id}
                    product={p}
                    artisan={artisan}
                    isWishlisted={wishlist.includes(p.id)}
                    onToggleWishlist={onToggleWishlist}
                    onSelect={onSelectProduct}
                  />
                ))}
              </div>
            )}

            {activeTab === 'stories' && (
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                {artisan.storyPosts.map((post) => (
                  <article
                    key={post.id}
                    className="overflow-hidden rounded-2xl border border-[#81B0B2]/35 bg-white"
                  >
                    <img
                      src={post.image}
                      alt={post.title}
                      className="h-48 w-full object-cover"
                    />
                    <div className="p-5">
                      <p className="text-xs text-[#496267]">
                        {post.date} • Đọc {post.readMinutes} phút
                      </p>
                      <h3 className="mt-1.5 font-display text-base font-bold text-[#132A2E]">
                        {post.title}
                      </h3>
                      <p className="mt-2 text-xs leading-relaxed text-[#496267]">{post.excerpt}</p>
                    </div>
                  </article>
                ))}
              </div>
            )}

            {activeTab === 'reviews' && (
              <div className="space-y-6">
                {/* Buyer Write Review Form (hidden when artisan views their own shop) */}
                {isOwnShop ? (
                  <div className="rounded-2xl border border-[#81B0B2]/35 bg-[#EFF2D8]/70 px-5 py-4 text-xs text-[#132A2E]">
                    Đây là gian hàng của bạn — các đánh giá thực tế từ khách hàng sau khi đồng kiểm
                    Escrow sẽ hiển thị công khai bên dưới.
                  </div>
                ) : (
                <form
                  onSubmit={handleSubmitReview}
                  className="rounded-2xl border border-[#81B0B2]/45 bg-white p-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-display text-base font-extrabold text-[#132A2E]">
                      Đánh giá {artisan.studioName}
                    </h3>
                    <span className="text-xs text-[#496267]">
                      Đăng dưới tên <strong className="text-[#132A2E]">{currentUserName}</strong>
                    </span>
                  </div>

                  {/* Interactive 5-Star Selector */}
                  <div className="mt-3 flex flex-wrap items-center gap-3">
                    <div className="flex items-center gap-1" role="radiogroup" aria-label="Chọn số sao">
                      {[1, 2, 3, 4, 5].map((star) => {
                        const active = star <= (hoverRating || reviewRating);
                        return (
                          <button
                            key={star}
                            type="button"
                            onMouseEnter={() => setHoverRating(star)}
                            onMouseLeave={() => setHoverRating(0)}
                            onClick={() => setReviewRating(star)}
                            aria-label={`${star} sao`}
                            className="p-0.5 transition-transform hover:scale-110"
                          >
                            <Star
                              className={`h-6 w-6 ${
                                active
                                  ? 'fill-[#97A675] text-[#97A675]'
                                  : 'text-[#81B0B2]/45'
                              }`}
                            />
                          </button>
                        );
                      })}
                    </div>
                    <span className="rounded-full bg-[#EFF2D8] px-3 py-1 text-xs font-bold text-[#00738C]">
                      {hoverRating || reviewRating}/5 — {STAR_LABELS[hoverRating || reviewRating]}
                    </span>
                  </div>

                  {/* Product Selector + Quick Tags */}
                  <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-[#496267]">
                        Tác phẩm đã trải nghiệm
                      </label>
                      <select
                        value={reviewProduct}
                        onChange={(e) => setReviewProduct(e.target.value)}
                        className="w-full rounded-xl border border-[#81B0B2]/50 bg-[#FAFAF7] px-3 py-2 text-xs font-semibold text-[#132A2E] focus:border-[#00738C] focus:outline-none"
                      >
                        <option value="Trải nghiệm chung với xưởng">
                          Trải nghiệm chung với xưởng
                        </option>
                        {artisanProducts.map((p) => (
                          <option key={p.id} value={p.name}>
                            {p.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <p className="mb-1 text-xs font-semibold text-[#496267]">
                        Điểm hài lòng nổi bật
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {REVIEW_TAGS.map((tag) => {
                          const selected = reviewSelectedTags.includes(tag);
                          return (
                            <button
                              key={tag}
                              type="button"
                              onClick={() => toggleReviewTag(tag)}
                              className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                                selected
                                  ? 'border-[#00738C] bg-[#D6EAD4]/65 text-[#00738C]'
                                  : 'border-[#81B0B2]/45 bg-[#FAFAF7] text-[#496267]'
                              }`}
                            >
                              {tag}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* Comment Textarea */}
                  <div className="mt-3">
                    <textarea
                      required
                      rows={3}
                      value={reviewText}
                      onChange={(e) => setReviewText(e.target.value)}
                      placeholder="Chia sẻ trải nghiệm thực tế về chất lượng thủ công, thái độ tư vấn và đóng gói 3 lớp của nghệ nhân..."
                      className="w-full rounded-xl border border-[#81B0B2]/50 bg-[#FAFAF7] p-3 text-xs text-[#132A2E] focus:border-[#00738C] focus:bg-white focus:outline-none"
                    />
                  </div>

                  {/* Photo Upload + Submit */}
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#81B0B2]/60 bg-[#EFF2D8]/60 px-3.5 py-2 text-xs font-semibold text-[#00738C] hover:bg-[#EFF2D8]">
                        <ImagePlus className="h-3.5 w-3.5" />
                        Đính kèm ảnh thực tế
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={handleReviewPhotoUpload}
                        />
                      </label>
                      {reviewPhoto && (
                        <div className="relative h-10 w-10 overflow-hidden rounded-lg border border-[#00738C]">
                          <img
                            src={reviewPhoto}
                            alt="Ảnh đánh giá"
                            className="h-full w-full object-cover"
                          />
                          <button
                            type="button"
                            onClick={() => setReviewPhoto('')}
                            aria-label="Xóa ảnh đính kèm"
                            className="absolute right-0 top-0 bg-[#132A2E]/80 p-0.5 text-white"
                          >
                            <X className="h-2.5 w-2.5" />
                          </button>
                        </div>
                      )}
                    </div>

                    <button
                      type="submit"
                      className="rounded-full bg-[#00738C] px-5 py-2.5 text-xs font-bold text-white transition-colors hover:bg-[#005A6E]"
                    >
                      Gửi đánh giá
                    </button>
                  </div>

                  {reviewSuccess && (
                    <p className="mt-3 rounded-xl bg-[#D6EAD4] px-3.5 py-2 text-xs font-semibold text-[#132A2E]">
                      Cảm ơn bạn! Đánh giá của bạn đã được hiển thị công khai trên gian hàng nghệ
                      nhân.
                    </p>
                  )}
                </form>
                )}

                {/* Reviews List */}
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  {allReviews.length === 0 ? (
                    <p className="text-sm text-[#496267]">
                      Chưa có đánh giá nào. Hãy là người đầu tiên chia sẻ trải nghiệm với xưởng!
                    </p>
                  ) : (
                    allReviews.map((rev) => (
                      <div
                        key={rev.id}
                        className="rounded-2xl border border-[#81B0B2]/35 bg-white p-5"
                      >
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-bold text-[#132A2E]">{rev.author}</span>
                          <span className="text-[#496267]">{rev.date}</span>
                        </div>
                        <div className="mt-1 flex items-center gap-2">
                          <span className="flex text-[#97A675]">
                            {Array.from({ length: rev.rating }).map((_, idx) => (
                              <Star key={idx} className="h-3.5 w-3.5 fill-current" />
                            ))}
                          </span>
                          <span className="text-xs font-semibold text-[#00738C]">
                            {rev.productName}
                          </span>
                        </div>
                        {rev.tags.length > 0 && (
                          <div className="mt-2 flex flex-wrap gap-1">
                            {rev.tags.map((t) => (
                              <span
                                key={t}
                                className="rounded-full bg-[#EFF2D8] px-2 py-0.5 text-[10px] font-semibold text-[#132A2E]"
                              >
                                {t}
                              </span>
                            ))}
                          </div>
                        )}
                        <p className="mt-2.5 text-sm leading-relaxed text-[#132A2E]">
                          {rev.comment}
                        </p>
                        {rev.photo && (
                          <img
                            src={rev.photo}
                            alt="Ảnh đánh giá từ người mua"
                            className="mt-3 h-20 w-20 rounded-xl object-cover"
                          />
                        )}
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Edit Own Studio Modal */}
      {editStudioOpen && (
        <EditStudioModal
          artisan={artisan}
          onClose={() => setEditStudioOpen(false)}
          onSave={onUpdateArtisan}
        />
      )}

      {/* Live Artisan Chat Window */}
      {chatOpen && (
        <div
          role="dialog"
          aria-label={`Trò chuyện với ${artisan.studioName}`}
          className="fixed bottom-16 right-3 z-50 flex h-[480px] w-[calc(100vw-1.5rem)] max-w-[380px] flex-col overflow-hidden rounded-3xl border border-[#81B0B2]/55 bg-white shadow-2xl lg:bottom-5 lg:right-6"
        >
          {/* Chat Header */}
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
              onClick={() => setChatOpen(false)}
              aria-label="Đóng hộp thoại"
              className="rounded-full p-1 text-white/90 hover:bg-white/15"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Messages List */}
          <div
            ref={chatScrollRef}
            className="flex-1 space-y-3 overflow-y-auto bg-[#FAFAF7] p-3.5"
          >
            {currentMessages.map((m) => (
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

            {isArtisanTyping && (
              <div className="flex items-start">
                <span className="rounded-2xl border border-[#81B0B2]/35 bg-white px-3 py-2 text-[11px] text-[#496267]">
                  {artisan.name} đang soạn tin...
                </span>
              </div>
            )}
          </div>

          {/* Quick Inquiry Suggestions */}
          <div className="no-scrollbar flex gap-1.5 overflow-x-auto border-t border-[#EFF2D8] bg-white px-3 py-2">
            {QUICK_PROMPTS.map((prompt) => (
              <button
                key={prompt}
                type="button"
                onClick={() => sendMessage(prompt)}
                className="shrink-0 rounded-full border border-[#81B0B2]/50 bg-[#EFF2D8]/70 px-2.5 py-1 text-[11px] font-medium text-[#132A2E] hover:border-[#00738C] hover:text-[#00738C]"
              >
                {prompt}
              </button>
            ))}
          </div>

          {/* Input Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(chatInput);
            }}
            className="flex items-center gap-2 border-t border-[#EFF2D8] bg-white p-2.5"
          >
            <label
              title="Gửi ảnh mẫu tham khảo"
              className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full text-[#496267] hover:bg-[#EFF2D8] hover:text-[#00738C]"
            >
              <ImagePlus className="h-4 w-4" />
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleAttachPhoto}
              />
            </label>
            <input
              type="text"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder={`Nhắn cho ${artisan.studioName}...`}
              className="flex-1 rounded-full border border-[#81B0B2]/50 bg-[#FAFAF7] px-3.5 py-2 text-xs text-[#132A2E] focus:border-[#00738C] focus:bg-white focus:outline-none"
            />
            <button
              type="submit"
              disabled={!chatInput.trim()}
              aria-label="Gửi tin nhắn"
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
