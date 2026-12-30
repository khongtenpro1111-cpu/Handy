import React, { useState } from 'react';
import {
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  ExternalLink,
  ImagePlus,
  Leaf,
  PackageCheck,
  Paintbrush,
  Pencil,
  Plus,
  ShieldCheck,
  Trash2,
  Truck,
  Video,
  Wallet,
  X,
} from 'lucide-react';
import { Artisan, CraftCategoryId, Order, Product, WithdrawalRequest } from '../types';
import { CATEGORY_META, formatVND } from '../data/mockData';
import { BrandLogo } from '../components/BrandLogo';
import { EditStudioModal } from '../components/EditStudioModal';

interface SellerCenterPageProps {
  artisan: Artisan;
  products: Product[];
  orders: Order[];
  withdrawals: WithdrawalRequest[];
  platformFeePercent?: number;
  onRequestWithdrawal: (payload: { amount: number; channel: string }) => void;
  onAddProduct: (product: Product) => void;
  onUpdateProduct: (product: Product) => void;
  onDeleteProduct: (productId: string) => void;
  onUpdateOrderStatus: (orderId: string, status: Order['status']) => void;
  onUpdateOrderDeadline: (orderId: string, deadlineDate: string) => void;
  onVerifyOrderPackaging: (orderId: string, proofName: string) => void;
  onUpdateArtisan: (updated: Artisan) => void;
  onViewPublicStore: () => void;
}

type SellerTab = 'products' | 'orders' | 'calendar' | 'finance' | 'packaging';

export const SellerCenterPage: React.FC<SellerCenterPageProps> = ({
  artisan,
  products,
  orders,
  withdrawals,
  platformFeePercent = 4,
  onRequestWithdrawal,
  onAddProduct,
  onUpdateProduct,
  onDeleteProduct,
  onUpdateOrderStatus,
  onUpdateOrderDeadline,
  onVerifyOrderPackaging,
  onUpdateArtisan,
  onViewPublicStore,
}) => {
  const [tab, setTab] = useState<SellerTab>('products');
  const [orderStatusFilter, setOrderStatusFilter] = useState<'all' | Order['status']>('all');
  const [editingDeadlineId, setEditingDeadlineId] = useState<string | null>(null);
  const [editingDeadlineVal, setEditingDeadlineVal] = useState('');

  const toInputDate = (ddmmyyyy: string): string => {
    const match = ddmmyyyy.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
    if (!match) return '';
    return `${match[3]}-${match[2]}-${match[1]}`;
  };

  const fromInputDate = (yyyymmdd: string): string => {
    const match = yyyymmdd.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (!match) return yyyymmdd;
    return `${match[3]}/${match[2]}/${match[1]}`;
  };
  const [customPaused, setCustomPaused] = useState(false);
  const [showNewModal, setShowNewModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [showEditProfileModal, setShowEditProfileModal] = useState(false);

  // New / Edit Product Form with Craft Story Template Builder (Zero AI wording)
  const [pName, setPName] = useState('');
  const [pCategory, setPCategory] = useState<CraftCategoryId>('ceramic');
  const [pPrice, setPPrice] = useState('520000');
  const [pStock, setPStock] = useState('4');
  const [pMaterial, setPMaterial] = useState('đất sét phù sa lọc mịn và men tro thực vật');
  const [pHours, setPHours] = useState('14');
  const [pStory, setPStory] = useState('');
  const [pCustom, setPCustom] = useState(true);
  const [pEsg, setPEsg] = useState(true);
  const [pImages, setPImages] = useState<string[]>([]);
  const [isDraggingImages, setIsDraggingImages] = useState(false);

  const openCreateModal = () => {
    setEditingProduct(null);
    setPName('');
    setPCategory('ceramic');
    setPPrice('520000');
    setPStock('4');
    setPMaterial('đất sét phù sa lọc mịn và men tro thực vật');
    setPHours('14');
    setPStory('');
    setPCustom(true);
    setPEsg(true);
    setPImages([]);
    setShowNewModal(true);
  };

  const openEditModal = (prod: Product) => {
    setEditingProduct(prod);
    setPName(prod.name);
    setPCategory(prod.category);
    setPPrice(String(prod.price));
    setPStock(String(prod.readyStock));
    setPMaterial(prod.materials);
    setPHours(String(prod.leadTimeDays * 3));
    setPStory(prod.story);
    setPCustom(prod.acceptsCustom);
    setPEsg(prod.esgLabels.length > 0);
    setPImages(prod.images);
    setShowNewModal(true);
  };

  const readImageFiles = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const remainingSlots = Math.max(0, 5 - pImages.length);
    const selected = Array.from(files)
      .filter((f) => f.type.startsWith('image/'))
      .slice(0, remainingSlots);

    selected.forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setPImages((prev) => (prev.length < 5 ? [...prev, reader.result as string] : prev));
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const handleRemoveImage = (idx: number) => {
    setPImages((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSetCoverImage = (idx: number) => {
    setPImages((prev) => {
      if (idx === 0 || idx >= prev.length) return prev;
      const target = prev[idx];
      return [target, ...prev.filter((_, i) => i !== idx)];
    });
  };

  // Packaging Checklist (isolated per craft category)
  type PackCat = 'ceramic' | 'painting' | 'knitwear' | 'wood-diy';
  const [packCategory, setPackCategory] = useState<PackCat>('ceramic');
  const [checksByCat, setChecksByCat] = useState<Record<PackCat, boolean[]>>({
    ceramic: [false, false, false],
    painting: [false, false, false],
    knitwear: [false, false, false],
    'wood-diy': [false, false, false],
  });
  const [selectedPackOrderByCat, setSelectedPackOrderByCat] = useState<Record<PackCat, string>>({
    ceramic: '',
    painting: '',
    knitwear: '',
    'wood-diy': '',
  });
  const [proofByCat, setProofByCat] = useState<
    Record<PackCat, { name: string; url: string; isVideo: boolean } | null>
  >({
    ceramic: null,
    painting: null,
    knitwear: null,
    'wood-diy': null,
  });
  const [activatedByCat, setActivatedByCat] = useState<Record<PackCat, string | null>>({
    ceramic: null,
    painting: null,
    knitwear: null,
    'wood-diy': null,
  });

  // Finance withdraw state
  const [withdrawnMsg, setWithdrawnMsg] = useState('');
  const [withdrawChannel, setWithdrawChannel] = useState('Vietcombank •••• 8842');

  const sellerProducts = products.filter((p) => p.artisanId === artisan.id);
  const studioOrders = orders.filter((o) => o.artisanId === artisan.id);
  const statusWeight: Record<Order['status'], number> = {
    pending: 0,
    crafting: 1,
    shipping: 2,
    inspecting_48h: 3,
    disputed: 4,
    completed: 5,
  };
  const scopedOrders = studioOrders
    .filter((o) => orderStatusFilter === 'all' || o.status === orderStatusFilter)
    .sort((a, b) => statusWeight[a.status] - statusWeight[b.status] || b.id.localeCompare(a.id));
  const sellerOrders = studioOrders;
  const pendingCount = studioOrders.filter((o) => o.status === 'pending').length;
  const customOrders = sellerOrders.filter((o) => o.orderType === 'custom');
  const escrowTotal = sellerOrders.reduce((s, o) => s + o.escrowHeldAmount, 0);
  const completedRevenue = sellerOrders
    .filter((o) => o.status === 'completed')
    .reduce((s, o) => s + o.totalAmount, 0);
  const withdrawnOrPendingTotal = withdrawals
    .filter((w) => w.status === 'pending' || w.status === 'approved')
    .reduce((s, w) => s + w.amount, 0);
  const availableBalance = Math.max(
    0,
    Math.round(completedRevenue * (1 - platformFeePercent / 100)) + 14850000 - withdrawnOrPendingTotal
  );

  const generateCraftStoryDraft = () => {
    const title = pName.trim() || 'Tác phẩm thủ công độc bản';
    const draft = `${title} được chế tác hoàn toàn bằng tay tại ${artisan.studioName} (${artisan.location}) từ ${pMaterial}. Qua hơn ${pHours} giờ hoàn thiện tỉ mỉ từng chi tiết, mỗi sản phẩm đều mang dấu ấn riêng không trùng lặp, đi kèm quy chuẩn đóng gói 3 lớp sinh học chống vỡ và bảo vệ giao dịch Escrow 48 giờ.`;
    setPStory(draft);
  };

  const handlePublishProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pName.trim()) return;
    const categoryLabel =
      pCategory === 'ceramic'
        ? 'Đồ Gốm & Chế Tác Thủ Công'
        : pCategory === 'painting'
          ? 'Tranh Vẽ & Thiết Kế Độc Bản'
          : pCategory === 'knitwear'
            ? 'Đồ Đan Len & Thời Trang Bền Vững'
            : 'Đồ Gỗ, DIY & Quà Tặng Doanh Nghiệp';
    const resolvedImages =
      pImages.length > 0
        ? pImages
        : [
            CATEGORY_META.find((c) => c.id === pCategory)?.image ??
              'https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?auto=format&fit=crop&w=900&q=80',
          ];

    if (editingProduct) {
      const updatedProd: Product = {
        ...editingProduct,
        name: pName.trim(),
        category: pCategory,
        categoryLabel,
        price: Number(pPrice) || editingProduct.price,
        readyStock: Math.max(0, Number(pStock) || 0),
        acceptsCustom: pCustom,
        esgLabels: pEsg ? ['Vật liệu tự nhiên', 'Bao bì giấy/rơm SDG 12'] : [],
        isFragile: pCategory === 'ceramic' || pCategory === 'painting',
        shortDesc: pStory.slice(0, 115) || `Chế tác thủ công từ ${pMaterial}.`,
        story: pStory || editingProduct.story,
        materials: pMaterial,
        images: resolvedImages,
      };
      onUpdateProduct(updatedProd);
    } else {
      const newProd: Product = {
        id: `prd-${Date.now().toString().slice(-4)}`,
        slug: pName.toLowerCase().replace(/\s+/g, '-'),
        name: pName.trim(),
        category: pCategory,
        categoryLabel,
        artisanId: artisan.id,
        price: Number(pPrice) || 500000,
        rating: 5.0,
        reviewCount: 0,
        leadTimeDays: 5,
        leadTimeRange: '3-7',
        leadTimeLabel: 'Chế tác 4–6 ngày',
        acceptsCustom: pCustom,
        readyStock: Math.max(0, Number(pStock) || 4),
        esgLabels: pEsg ? ['Vật liệu tự nhiên', 'Bao bì giấy/rơm SDG 12'] : [],
        isFragile: pCategory === 'ceramic' || pCategory === 'painting',
        shortDesc: pStory.slice(0, 115) || `Chế tác thủ công từ ${pMaterial}.`,
        story:
          pStory ||
          `Tác phẩm chế tác thủ công tại ${artisan.studioName} với chất liệu ${pMaterial}.`,
        dimensions: 'Tiêu chuẩn thủ công • Tùy chỉnh theo yêu cầu',
        materials: pMaterial,
        origin: artisan.location,
        packagingNote: 'Đóng gói 3 lớp giấy tổ ong + rơm ép + Tem Bảo Hiểm Vỡ Hỏng 100%.',
        images: resolvedImages,
        shape3D:
          pCategory === 'painting'
            ? 'frame'
            : pCategory === 'wood-diy'
              ? 'lamp'
              : pCategory === 'knitwear'
                ? 'bag'
                : 'vase',
        defaultColor3D: '#00738C',
        defaultFinish3D: 'gloss',
        reviews: [],
      };
      onAddProduct(newProd);
    }
    setShowNewModal(false);
    setEditingProduct(null);
    setPName('');
    setPStory('');
    setPImages([]);
  };

  const inferOrderPackCategory = (o: Order): PackCat => {
    const matchedProd = products.find((p) => o.productName.includes(p.name));
    if (matchedProd) return matchedProd.category;
    const lower = o.productName.toLowerCase();
    if (lower.includes('tranh')) return 'painting';
    if (lower.includes('len') || lower.includes('khăn') || lower.includes('túi')) return 'knitwear';
    if (lower.includes('gỗ') || lower.includes('đèn') || lower.includes('hộp')) return 'wood-diy';
    return 'ceramic';
  };

  const categoryOrders = studioOrders.filter((o) => inferOrderPackCategory(o) === packCategory);
  const checks = checksByCat[packCategory];
  const activeProof = proofByCat[packCategory];
  const activePackOrderId = selectedPackOrderByCat[packCategory] || categoryOrders[0]?.id || '';
  const activeActivatedOrderId = activatedByCat[packCategory];

  const checklistSteps =
    packCategory === 'ceramic'
      ? [
          'Lớp 1: Quấn 2 vòng giấy tổ ong sinh học ôm sát cổ và miệng gốm',
          'Lớp 2: Chèn đệm rơm khô ép dày tối thiểu 3cm ở cả 6 mặt hộp',
          'Lớp 3: Đóng thùng carton tái chế 5 lớp & dán Tem Bảo Hiểm Vỡ Hỏng 100%',
        ]
      : packCategory === 'painting'
        ? [
            'Lớp 1: Bọc 4 góc khung bằng nẹp giấy ép định hình chống va đập',
            'Lớp 2: Ép 2 tấm ván bìa cứng hai mặt bảo vệ lớp kính và giấy dó',
            'Lớp 3: Niêm phong hộp giấy kraft chống ẩm & dán Tem Bảo Hiểm 100%',
          ]
        : packCategory === 'knitwear'
          ? [
              'Lớp 1: Gói sản phẩm bằng giấy nến chống ẩm kèm gói hương thảo mộc',
              'Lớp 2: Đặt trong túi vải dây rút tái sử dụng thắt dây đay',
              'Lớp 3: Đóng hộp giấy tái chế không băng keo nhựa đạt chuẩn SDG 12',
            ]
          : [
              'Lớp 1: Bọc lớp giấy kraft mềm chống trầy vân gỗ & phụ kiện đi kèm',
              'Lớp 2: Chèn cố định 4 cạnh bằng thanh giấy ép tổ ong chống xô lệch',
              'Lớp 3: Đóng thùng carton 5 lớp & dán Tem Bảo Hiểm Vỡ Hỏng 100%',
            ];

  const allChecked = checks.every(Boolean) && Boolean(activeProof);

  return (
    <div className="min-h-screen bg-[#FAFAF7] pb-16">
      {/* Seller Top Header */}
      <header className="border-b border-[#81B0B2]/35 bg-white">
        <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-4 px-4 py-4 lg:px-6">
          <div className="flex items-center gap-4">
            <BrandLogo subtitle="Kênh Người Bán" />
            <div className="hidden h-8 w-px bg-[#EFF2D8] sm:block" />
            <div className="hidden sm:block">
              <p className="text-sm font-bold text-[#132A2E]">{artisan.studioName}</p>
              <p className="text-xs text-[#496267]">
                {artisan.name} • Xác thực KYC • Phí sàn ưu đãi {platformFeePercent}%
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowEditProfileModal(true)}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#00738C] bg-[#EFF2D8] px-3.5 py-2 text-xs font-bold text-[#00738C] hover:bg-[#D6EAD4]"
            >
              <Pencil className="h-3.5 w-3.5" />
              Chỉnh sửa hồ sơ
            </button>
            <button
              type="button"
              onClick={onViewPublicStore}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#81B0B2] bg-white px-3.5 py-2 text-xs font-bold text-[#132A2E] hover:bg-[#EFF2D8]"
            >
              <ExternalLink className="h-3.5 w-3.5 text-[#00738C]" />
              Xem gian hàng công khai
            </button>
            <button
              type="button"
              onClick={openCreateModal}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#00738C] px-4 py-2 text-xs font-bold text-white hover:bg-[#005A6E]"
            >
              <Plus className="h-4 w-4" />
              Đăng tác phẩm mới
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-[1280px] px-4 py-6 lg:px-6">
        {/* 4 KPI Cards (2x2 on mobile, 4-col on desktop) */}
        <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4 lg:gap-5">
          <div className="rounded-2xl border border-[#81B0B2]/35 bg-white p-4">
            <p className="text-xs font-medium text-[#496267]">Doanh thu tháng 12</p>
            <p className="tabular-nums mt-1 font-display text-xl font-extrabold text-[#00738C] sm:text-2xl">
              {formatVND(28450000 + completedRevenue)}
            </p>
            <p className="mt-1 text-[11px] font-semibold text-[#97A675]">+18,4% so với tháng trước</p>
          </div>

          <div className="rounded-2xl border border-[#81B0B2]/35 bg-[#EFF2D8]/75 p-4">
            <p className="text-xs font-medium text-[#496267]">Tiền đang giữ Escrow</p>
            <p className="tabular-nums mt-1 font-display text-xl font-extrabold text-[#132A2E] sm:text-2xl">
              {formatVND(escrowTotal)}
            </p>
            <p className="mt-1 text-[11px] text-[#496267]">Giải ngân tự động sau 48h đồng kiểm</p>
          </div>

          <div className="rounded-2xl border border-[#81B0B2]/35 bg-white p-4">
            <p className="text-xs font-medium text-[#496267]">Đơn hàng mới</p>
            <p className="tabular-nums mt-1 font-display text-xl font-extrabold text-[#00738C] sm:text-2xl">
              {sellerOrders.length} đơn
            </p>
            <p className="mt-1 text-[11px] font-semibold text-[#00738C]">
              Trong đó {customOrders.length} đơn đặt Custom
            </p>
          </div>

          <div className="rounded-2xl border border-[#81B0B2]/35 bg-white p-4">
            <p className="text-xs font-medium text-[#496267]">Thời gian chế tác TB</p>
            <p className="tabular-nums mt-1 font-display text-xl font-extrabold text-[#132A2E] sm:text-2xl">
              {artisan.avgLeadDays}
            </p>
            <p className="mt-1 text-[11px] font-semibold text-[#97A675]">
              Đúng hạn {artisan.onTimeRate}% • Hạng Ưu tú
            </p>
          </div>
        </div>

        {/* 5 Tabs Navigation */}
        <div className="no-scrollbar mt-6 flex gap-2 overflow-x-auto border-b border-[#81B0B2]/30 pb-3">
          {(
            [
              { id: 'products', label: 'Quản lý tác phẩm', icon: Paintbrush },
              { id: 'orders', label: 'Đơn hàng & Custom', icon: Truck },
              { id: 'calendar', label: 'Lịch chế tác (Pre-order)', icon: Calendar },
              { id: 'finance', label: 'Doanh thu & Quỹ Escrow', icon: Wallet },
              { id: 'packaging', label: 'Quy chuẩn đóng gói 3 lớp', icon: PackageCheck },
            ] as const
          ).map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold transition-colors ${
                  tab === t.id
                    ? 'bg-[#00738C] text-white'
                    : 'bg-white text-[#496267] hover:bg-[#EFF2D8]'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {t.label}
              </button>
            );
          })}
        </div>

        {/* TAB 1: Products */}
        {tab === 'products' && (
          <div className="mt-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-lg font-extrabold text-[#132A2E]">
                Danh sách tác phẩm tại xưởng ({sellerProducts.length})
              </h2>
              <button
                type="button"
                onClick={openCreateModal}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#00738C] px-4 py-2 text-xs font-bold text-white"
              >
                <Plus className="h-4 w-4" />
                ĐĂNG TÁC PHẨM MỚI (Kèm khung kể chuyện xưởng)
              </button>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {sellerProducts.map((p) => (
                <div
                  key={p.id}
                  className="flex flex-col overflow-hidden rounded-2xl border border-[#81B0B2]/35 bg-white"
                >
                  <img src={p.images[0]} alt={p.name} className="h-44 w-full object-cover" />
                  <div className="flex flex-1 flex-col p-4">
                    <div className="flex flex-wrap gap-1.5">
                      {p.acceptsCustom && (
                        <span className="rounded-full bg-[#00738C] px-2.5 py-0.5 text-[10px] font-bold text-white">
                          Đang nhận Custom
                        </span>
                      )}
                      {p.esgLabels.length > 0 && (
                        <span className="rounded-full bg-[#D6EAD4] px-2.5 py-0.5 text-[10px] font-bold text-[#132A2E]">
                          Nhãn Xanh ESG
                        </span>
                      )}
                    </div>
                    <h3 className="mt-2 text-sm font-bold text-[#132A2E]">{p.name}</h3>
                    <div className="mt-auto flex items-center justify-between pt-3 text-xs">
                      <span className="tabular-nums font-extrabold text-[#00738C]">
                        {formatVND(p.price)}
                      </span>
                      <span className="text-[#496267]">Tồn kho sẵn: {p.readyStock}</span>
                    </div>
                    <div className="mt-3 flex items-center gap-2 border-t border-[#EFF2D8] pt-3">
                      <button
                        type="button"
                        onClick={() => openEditModal(p)}
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border border-[#00738C] bg-[#EFF2D8]/70 py-1.5 text-xs font-bold text-[#00738C] transition-colors hover:bg-[#00738C] hover:text-white"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        Chỉnh sửa
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteProduct(p.id)}
                        aria-label={`Xóa ${p.name}`}
                        className="inline-flex items-center justify-center gap-1 rounded-full border border-[#81B0B2]/50 px-3 py-1.5 text-xs font-semibold text-[#C2410C] transition-colors hover:bg-[#FFF7ED]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Xóa
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 2: Orders & Custom */}
        {tab === 'orders' && (
          <div className="mt-6 space-y-4">
            {/* Studio Orders Header & Status Filters (strictly isolated to own studio) */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#81B0B2]/35 bg-white p-3.5">
              <div className="flex items-center gap-2 text-xs font-bold text-[#132A2E]">
                <span>Đơn hàng của {artisan.studioName} ({studioOrders.length})</span>
                {pendingCount > 0 && (
                  <span className="rounded-full bg-[#D6EAD4] px-2 py-0.5 text-[10px] font-extrabold text-[#00738C]">
                    {pendingCount} đơn mới chờ duyệt
                  </span>
                )}
              </div>

              <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto">
                {(
                  [
                    { id: 'all', label: 'Tất cả' },
                    { id: 'pending', label: 'Chờ duyệt' },
                    { id: 'crafting', label: 'Đang chế tác' },
                    { id: 'shipping', label: 'Đang giao' },
                    { id: 'inspecting_48h', label: 'Chờ đồng kiểm 48h' },
                    { id: 'completed', label: 'Hoàn thành' },
                  ] as const
                ).map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => setOrderStatusFilter(st.id)}
                    className={`shrink-0 rounded-full px-3 py-1 text-[11px] font-semibold transition-colors ${
                      orderStatusFilter === st.id
                        ? 'bg-[#D6EAD4] text-[#00738C]'
                        : 'bg-[#FAFAF7] text-[#496267] hover:bg-[#EFF2D8]'
                    }`}
                  >
                    {st.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="overflow-hidden rounded-2xl border border-[#81B0B2]/35 bg-white">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#EFF2D8] text-[#132A2E]">
                    <tr>
                      <th className="px-4 py-3 font-bold">Mã đơn &amp; Khách</th>
                      <th className="px-4 py-3 font-bold">Tác phẩm &amp; Xưởng</th>
                      <th className="px-4 py-3 font-bold">Giá trị / Escrow</th>
                      <th className="px-4 py-3 font-bold">Hạn giao</th>
                      <th className="px-4 py-3 font-bold">Thao tác nhận &amp; duyệt đơn</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EFF2D8]">
                    {scopedOrders.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="px-4 py-8 text-center text-xs text-[#496267]">
                          Chưa có đơn hàng nào ở trạng thái này.
                        </td>
                      </tr>
                    ) : (
                      scopedOrders.map((o) => (
                        <tr key={o.id} className="hover:bg-[#FAFAF7]">
                          <td className="px-4 py-3.5">
                            <p className="font-bold text-[#00738C]">{o.id}</p>
                            <p className="text-[#496267]">{o.buyerName}</p>
                            <p className="mt-0.5 inline-flex items-center gap-1 text-[11px] font-medium text-[#496267]">
                              <Clock className="h-3 w-3 text-[#81B0B2]" />
                              Đặt lúc: {o.createdAt}
                            </p>
                          </td>
                          <td className="max-w-xs px-4 py-3.5">
                            <p className="font-semibold text-[#132A2E]">{o.productName}</p>
                            <p className="text-[11px] text-[#496267]">Xưởng: {o.artisanName}</p>
                            {o.customNote && (
                              <p className="mt-0.5 text-[11px] text-[#00738C]">
                                Tùy chỉnh: {o.customNote}
                              </p>
                            )}
                          </td>
                          <td className="tabular-nums px-4 py-3.5">
                            <p className="font-bold text-[#132A2E]">{formatVND(o.totalAmount)}</p>
                            <p className="text-[11px] text-[#496267]">
                              {o.escrowHeldAmount > 0
                                ? `Escrow: ${formatVND(o.escrowHeldAmount)}`
                                : 'Thanh toán COD / Đã giải ngân'}
                            </p>
                          </td>
                          <td className="px-4 py-3.5 font-semibold text-[#132A2E]">
                            {editingDeadlineId === o.id ? (
                              <div className="flex flex-wrap items-center gap-1.5">
                                <input
                                  type="date"
                                  value={editingDeadlineVal}
                                  onChange={(e) => setEditingDeadlineVal(e.target.value)}
                                  className="rounded-lg border border-[#00738C] bg-white px-2 py-1 text-[11px] font-semibold text-[#132A2E] outline-none"
                                />
                                <button
                                  type="button"
                                  onClick={() => {
                                    if (editingDeadlineVal) {
                                      onUpdateOrderDeadline(o.id, fromInputDate(editingDeadlineVal));
                                    }
                                    setEditingDeadlineId(null);
                                  }}
                                  className="rounded-lg bg-[#00738C] px-2 py-1 text-[10px] font-bold text-white hover:bg-[#005A6E]"
                                >
                                  Lưu
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setEditingDeadlineId(null)}
                                  className="rounded-lg border border-[#81B0B2]/50 px-1.5 py-1 text-[10px] font-semibold text-[#496267] hover:bg-[#EFF2D8]"
                                  title="Hủy"
                                >
                                  <X className="h-3 w-3" />
                                </button>
                              </div>
                            ) : (
                              <div className="flex items-center gap-1.5">
                                <span>{o.deadlineDate}</span>
                                {o.status !== 'completed' && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setEditingDeadlineId(o.id);
                                      setEditingDeadlineVal(toInputDate(o.deadlineDate));
                                    }}
                                    title="Tùy chỉnh hạn giao"
                                    className="inline-flex items-center gap-1 rounded-full border border-[#81B0B2]/50 bg-[#FAFAF7] px-2 py-0.5 text-[10px] font-semibold text-[#00738C] hover:bg-[#EFF2D8]"
                                  >
                                    <Pencil className="h-2.5 w-2.5" />
                                    Sửa
                                  </button>
                                )}
                              </div>
                            )}
                            {o.trackingCode && (
                              <p className="mt-0.5 font-mono text-[10px] text-[#00738C]">
                                {o.trackingCode}
                              </p>
                            )}
                          </td>
                          <td className="px-4 py-3.5">
                            {o.status === 'pending' && (
                              <button
                                type="button"
                                onClick={() => onUpdateOrderStatus(o.id, 'crafting')}
                                className="rounded-full bg-[#00738C] px-3.5 py-1.5 text-[11px] font-bold text-white hover:bg-[#005A6E]"
                              >
                                Nhận đơn &amp; Bắt đầu chế tác
                              </button>
                            )}
                            {o.status === 'crafting' && (
                              <button
                                type="button"
                                onClick={() => onUpdateOrderStatus(o.id, 'shipping')}
                                className="rounded-full bg-[#97A675] px-3.5 py-1.5 text-[11px] font-bold text-white hover:opacity-90"
                              >
                                Đóng gói 3 lớp &amp; Giao {o.carrier}
                              </button>
                            )}
                            {o.status === 'shipping' && (
                              <button
                                type="button"
                                onClick={() => onUpdateOrderStatus(o.id, 'inspecting_48h')}
                                className="rounded-full border border-[#00738C] bg-[#EFF2D8] px-3.5 py-1.5 text-[11px] font-bold text-[#00738C] hover:bg-[#00738C] hover:text-white"
                              >
                                Xác nhận đã giao (Mở đồng kiểm 48h)
                              </button>
                            )}
                            {o.status === 'inspecting_48h' && (
                              <span className="inline-flex items-center gap-1 rounded-full bg-[#EFF2D8] px-3 py-1 text-[11px] font-semibold text-[#00738C]">
                                <Clock className="h-3 w-3" />
                                Chờ khách đồng kiểm 48h
                              </span>
                            )}
                            {o.status === 'completed' && (
                              <span className="inline-flex items-center gap-1 rounded-full bg-[#D6EAD4] px-3 py-1 text-[11px] font-bold text-[#132A2E]">
                                <CheckCircle2 className="h-3 w-3 text-[#00738C]" />
                                Hoàn thành • Đã giải ngân
                              </span>
                            )}
                            {o.status === 'disputed' && (
                              <span className="inline-flex items-center gap-1 rounded-full bg-[#FEE2E2] px-3 py-1 text-[11px] font-bold text-[#991B1B]">
                                Đang giám định bảo hiểm
                              </span>
                            )}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: Pre-order Crafting Calendar */}
        {tab === 'calendar' && (
          <div className="mt-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#81B0B2]/40 bg-[#EFF2D8] p-4">
              <div>
                <h2 className="font-display text-base font-extrabold text-[#132A2E]">
                  Lịch chế tác tuần 52 (27/12 – 02/01)
                </h2>
                <p className="text-xs text-[#496267]">
                  Hệ thống tự động cảnh báo khi số đơn Custom vượt công suất lò nung để tránh trễ hẹn.
                </p>
              </div>
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-white px-4 py-2 text-xs font-bold text-[#132A2E] shadow-xs">
                <input
                  type="checkbox"
                  checked={customPaused}
                  onChange={(e) => setCustomPaused(e.target.checked)}
                  className="h-4 w-4 accent-[#00738C]"
                />
                {customPaused ? 'Đã tạm khóa nhận đơn Custom mới' : 'Tạm khóa nhận đơn Custom khi quá tải'}
              </label>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {(() => {
                const grouped = new Map<string, Order[]>();
                studioOrders.forEach((o) => {
                  const key = o.deadlineDate || 'Chưa hẹn ngày';
                  grouped.set(key, [...(grouped.get(key) ?? []), o]);
                });
                const entries = Array.from(grouped.entries());
                if (entries.length === 0) {
                  return (
                    <div className="col-span-full rounded-2xl border border-[#81B0B2]/35 bg-white p-6 text-center text-xs text-[#496267]">
                      Chưa có đơn hàng nào trong lịch chế tác.
                    </div>
                  );
                }
                return entries.map(([dateLabel, dayOrders]) => {
                  const hasPending = dayOrders.some(
                    (o) => o.status === 'pending' || o.status === 'crafting'
                  );
                  return (
                    <div
                      key={dateLabel}
                      className="rounded-2xl border border-[#81B0B2]/35 bg-white p-4"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-extrabold text-[#00738C]">
                          Hạn giao • {dateLabel}
                        </span>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                            hasPending
                              ? 'bg-[#EFF2D8] text-[#9A3412]'
                              : 'bg-[#D6EAD4] text-[#132A2E]'
                          }`}
                        >
                          {dayOrders.length} đơn
                        </span>
                      </div>
                      <ul className="mt-3 space-y-2 text-xs text-[#132A2E]">
                        {dayOrders.map((o) => (
                          <li key={o.id} className="rounded-xl bg-[#FAFAF7] p-2.5 font-medium">
                            <p className="font-bold text-[#00738C]">{o.id}</p>
                            <p className="mt-0.5 text-[#132A2E]">{o.productName}</p>
                            {o.customNote && (
                              <p className="mt-0.5 text-[11px] text-[#496267]">{o.customNote}</p>
                            )}
                          </li>
                        ))}
                      </ul>
                    </div>
                  );
                });
              })()}
            </div>
          </div>
        )}

        {/* TAB 4: Revenue & Escrow Withdraw */}
        {tab === 'finance' && (
          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="rounded-2xl border border-[#81B0B2]/35 bg-white p-5 lg:col-span-7">
              <h2 className="font-display text-base font-extrabold text-[#132A2E]">
                Biểu đồ doanh thu giải ngân 6 tháng (triệu đồng)
              </h2>
              <div className="mt-6 flex h-48 items-end justify-between gap-3 px-2">
                {[
                  { m: 'T7', v: 12.4 },
                  { m: 'T8', v: 15.8 },
                  { m: 'T9', v: 18.2 },
                  { m: 'T10', v: 21.5 },
                  { m: 'T11', v: 24.0 },
                  { m: 'T12', v: 28.4 },
                ].map((bar) => (
                  <div key={bar.m} className="flex flex-1 flex-col items-center gap-1.5">
                    <span className="tabular-nums text-[11px] font-bold text-[#00738C]">
                      {bar.v}tr
                    </span>
                    <div
                      className="w-full max-w-[44px] rounded-t-xl bg-[#00738C] transition-all"
                      style={{ height: `${(bar.v / 30) * 140}px` }}
                    />
                    <span className="text-xs font-semibold text-[#496267]">{bar.m}</span>
                  </div>
                ))}
              </div>
              <p className="mt-4 text-xs text-[#496267]">
                Phí sàn Handy minh bạch chỉ <strong>{platformFeePercent}%</strong> trên đơn hàng hoàn tất đồng kiểm
                (không phí ẩn, không phí duy trì gian hàng).
              </p>
            </div>

            <div className="space-y-4 rounded-2xl border border-[#81B0B2]/35 bg-white p-5 lg:col-span-5">
              <h2 className="font-display text-base font-extrabold text-[#132A2E]">
                Ví đối soát &amp; Rút tiền Escrow
              </h2>
              <div className="rounded-xl bg-[#D6EAD4]/55 p-4">
                <p className="text-xs text-[#496267]">Số dư khả dụng (đã qua 48h đồng kiểm)</p>
                <p className="tabular-nums mt-1 font-display text-2xl font-extrabold text-[#00738C]">
                  {formatVND(availableBalance)}
                </p>
              </div>
              <div className="rounded-xl bg-[#EFF2D8] p-4">
                <p className="text-xs text-[#496267]">Đang tạm giữ tại Quỹ Escrow</p>
                <p className="tabular-nums mt-1 font-display text-lg font-extrabold text-[#132A2E]">
                  {formatVND(escrowTotal)}
                </p>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#496267]">
                  Tài khoản nhận giải ngân
                </label>
                <select
                  value={withdrawChannel}
                  onChange={(e) => setWithdrawChannel(e.target.value)}
                  className="w-full rounded-xl border border-[#81B0B2]/50 bg-[#FAFAF7] px-3 py-2 text-xs font-semibold text-[#132A2E] outline-none focus:border-[#00738C]"
                >
                  <option value="Vietcombank •••• 8842">Vietcombank •••• 8842</option>
                  <option value="Ví MoMo •••• 5678">Ví MoMo •••• 5678</option>
                  <option value="Techcombank •••• 2901">Techcombank •••• 2901</option>
                </select>
              </div>
              <button
                type="button"
                disabled={availableBalance <= 0}
                onClick={() => {
                  const amountToWithdraw = availableBalance;
                  onRequestWithdrawal({ amount: amountToWithdraw, channel: withdrawChannel });
                  setWithdrawnMsg(
                    `Đã gửi lệnh rút ${formatVND(amountToWithdraw)} về ${withdrawChannel}. Yêu cầu đã chuyển sang Admin Quỹ Escrow để duyệt chi.`
                  );
                }}
                className="w-full rounded-full bg-[#00738C] py-3 text-xs font-bold text-white hover:bg-[#005A6E] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {availableBalance > 0
                  ? `Rút ngay ${formatVND(availableBalance)}`
                  : 'Chưa có số dư khả dụng để rút'}
              </button>
              {withdrawnMsg && (
                <p className="rounded-xl bg-[#D6EAD4] p-3 text-xs font-semibold text-[#132A2E]">
                  {withdrawnMsg}
                </p>
              )}

              {withdrawals.length > 0 && (
                <div className="space-y-2 border-t border-[#EFF2D8] pt-3">
                  <p className="text-xs font-bold text-[#132A2E]">Lịch sử lệnh rút tiền</p>
                  <div className="max-h-48 space-y-2 overflow-y-auto">
                    {withdrawals.map((w) => (
                      <div
                        key={w.id}
                        className="flex items-center justify-between gap-2 rounded-xl bg-[#FAFAF7] px-3 py-2 text-[11px]"
                      >
                        <div>
                          <p className="font-bold text-[#00738C]">
                            {w.id} • {formatVND(w.amount)}
                          </p>
                          <p className="text-[#496267]">
                            {w.channel} • {w.createdAt}
                          </p>
                        </div>
                        <span
                          className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                            w.status === 'approved'
                              ? 'bg-[#D6EAD4] text-[#00738C]'
                              : w.status === 'rejected'
                                ? 'bg-[#FEE2E2] text-[#991B1B]'
                                : 'bg-[#EFF2D8] text-[#9A3412]'
                          }`}
                        >
                          {w.status === 'approved'
                            ? 'Đã chuyển khoản'
                            : w.status === 'rejected'
                              ? 'Đã từ chối'
                              : 'Chờ Admin duyệt'}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 5: 3-Layer Packaging Checklist */}
        {tab === 'packaging' && (
          <div className="mt-6 space-y-5">
            <div className="rounded-2xl border border-[#81B0B2]/35 bg-white p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-lg font-extrabold text-[#132A2E]">
                    Quy chuẩn đóng gói 3 lớp &amp; Kích hoạt Tem Bảo Hiểm 100%
                  </h2>
                  <p className="mt-1 text-xs text-[#496267]">
                    Chọn đơn hàng, hoàn tất 3 bước kiểm tra và tải video/ảnh niêm phong hộp từ thiết
                    bị để kích hoạt Tem Bảo Hiểm vỡ hỏng 100%.
                  </p>
                </div>
                <div className="inline-flex flex-wrap rounded-full border border-[#81B0B2]/45 p-1">
                  {(
                    [
                      { id: 'ceramic', label: 'Gốm sứ' },
                      { id: 'painting', label: 'Tranh kính' },
                      { id: 'knitwear', label: 'Đan len' },
                      { id: 'wood-diy', label: 'Đồ gỗ & DIY' },
                    ] as const
                  ).map((c) => {
                    const catCount = studioOrders.filter(
                      (o) => inferOrderPackCategory(o) === c.id
                    ).length;
                    return (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => setPackCategory(c.id)}
                        className={`rounded-full px-3.5 py-1.5 text-xs font-bold ${
                          packCategory === c.id ? 'bg-[#00738C] text-white' : 'text-[#496267]'
                        }`}
                      >
                        {c.label}
                        {catCount > 0 && (
                          <span
                            className={`ml-1 rounded-full px-1.5 py-0.5 text-[10px] ${
                              packCategory === c.id
                                ? 'bg-white/20 text-white'
                                : 'bg-[#EFF2D8] text-[#00738C]'
                            }`}
                          >
                            {catCount}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Select order to verify packaging (filtered by selected craft category) */}
              <div className="mt-4 rounded-xl border border-[#81B0B2]/35 bg-[#FAFAF7] p-4">
                <label className="mb-1.5 block text-xs font-bold text-[#132A2E]">
                  Chọn đơn hàng thuộc nhóm{' '}
                  <span className="text-[#00738C]">
                    {packCategory === 'ceramic'
                      ? 'Gốm sứ'
                      : packCategory === 'painting'
                        ? 'Tranh kính'
                        : packCategory === 'knitwear'
                          ? 'Đan len'
                          : 'Đồ gỗ & DIY'}
                  </span>
                </label>
                {categoryOrders.length === 0 ? (
                  <p className="text-xs text-[#496267]">
                    Xưởng hiện chưa có đơn hàng nào thuộc nhóm này. Bạn vẫn có thể xem trước và tích
                    thử quy chuẩn đóng gói 3 lớp riêng cho nhóm này.
                  </p>
                ) : (
                  <select
                    value={activePackOrderId}
                    onChange={(e) => {
                      const val = e.target.value;
                      setSelectedPackOrderByCat((prev) => ({ ...prev, [packCategory]: val }));
                      setActivatedByCat((prev) => ({ ...prev, [packCategory]: null }));
                    }}
                    className="w-full rounded-xl border border-[#81B0B2]/50 bg-white px-3.5 py-2.5 text-xs font-semibold text-[#132A2E] outline-none focus:border-[#00738C]"
                  >
                    {categoryOrders.map((o) => (
                      <option key={o.id} value={o.id}>
                        {o.id} — {o.productName} ({o.buyerName}){' '}
                        {o.packagingVerified ? '✓ Đã có Tem Bảo Hiểm' : '• Chưa kích hoạt'}
                      </option>
                    ))}
                  </select>
                )}
              </div>

              <div className="mt-4 space-y-3">
                {checklistSteps.map((stepText, idx) => (
                  <label
                    key={`${packCategory}-${idx}`}
                    className="flex cursor-pointer items-center gap-3 rounded-xl border border-[#EFF2D8] bg-[#FAFAF7] p-3.5 text-sm text-[#132A2E]"
                  >
                    <input
                      type="checkbox"
                      checked={checks[idx]}
                      onChange={(e) => {
                        const checked = e.target.checked;
                        setChecksByCat((prev) => {
                          const next = [...prev[packCategory]];
                          next[idx] = checked;
                          return { ...prev, [packCategory]: next };
                        });
                      }}
                      className="h-5 w-5 rounded accent-[#00738C]"
                    />
                    <span className="font-medium">{stepText}</span>
                  </label>
                ))}
              </div>

              {/* Upload real video or photo proof (separate per category) */}
              <div className="mt-5 space-y-3 rounded-2xl bg-[#EFF2D8] p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <label className="inline-flex max-w-full cursor-pointer items-center gap-2 rounded-full border-2 border-[#00738C] bg-white px-4 py-2.5 text-xs font-bold text-[#00738C] hover:bg-[#FAFAF7]">
                    <Video className="h-4 w-4 shrink-0" />
                    <span className={activeProof ? 'max-w-[260px] truncate' : ''}>
                      {activeProof
                        ? `Đổi tệp (${activeProof.name})`
                        : 'Tải video / ảnh niêm phong hộp 3 lớp từ thiết bị'}
                    </span>
                    <input
                      type="file"
                      accept="video/*,image/*"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        if (activeProof?.url) URL.revokeObjectURL(activeProof.url);
                        const nextProof = {
                          name: file.name,
                          url: URL.createObjectURL(file),
                          isVideo: file.type.startsWith('video/'),
                        };
                        setProofByCat((prev) => ({ ...prev, [packCategory]: nextProof }));
                        setActivatedByCat((prev) => ({ ...prev, [packCategory]: null }));
                        e.target.value = '';
                      }}
                    />
                  </label>

                  <button
                    type="button"
                    disabled={!allChecked || categoryOrders.length === 0}
                    onClick={() => {
                      if (!activePackOrderId) return;
                      onVerifyOrderPackaging(
                        activePackOrderId,
                        activeProof?.name || 'packing_3layer.mp4'
                      );
                      setActivatedByCat((prev) => ({
                        ...prev,
                        [packCategory]: activePackOrderId,
                      }));
                    }}
                    className={`inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-xs font-bold transition ${
                      allChecked && categoryOrders.length > 0
                        ? 'bg-[#00738C] text-white hover:bg-[#005A6E]'
                        : 'cursor-not-allowed bg-white text-[#496267] opacity-75'
                    }`}
                  >
                    <ShieldCheck className="h-4 w-4" />
                    {categoryOrders.length === 0
                      ? 'Chưa có đơn thuộc nhóm này để kích hoạt'
                      : allChecked
                        ? 'Kích hoạt Tem Bảo Hiểm 100% cho đơn này'
                        : 'Tích đủ 3 bước & tải video/ảnh để kích hoạt'}
                  </button>
                </div>

                {activeProof && (
                  <div className="flex flex-wrap items-center gap-3 rounded-xl border border-[#81B0B2]/40 bg-white p-3">
                    {activeProof.isVideo ? (
                      <video
                        src={activeProof.url}
                        controls
                        className="h-28 w-48 rounded-lg bg-black object-cover"
                      />
                    ) : (
                      <img
                        src={activeProof.url}
                        alt="Ảnh bằng chứng đóng gói 3 lớp"
                        className="h-28 w-48 rounded-lg object-cover"
                      />
                    )}
                    <div className="min-w-0 flex-1 text-xs">
                      <p className="font-bold text-[#132A2E]">Bằng chứng đã tải lên:</p>
                      <p className="truncate text-[#00738C]">{activeProof.name}</p>
                      <button
                        type="button"
                        onClick={() => {
                          if (activeProof.url) URL.revokeObjectURL(activeProof.url);
                          setProofByCat((prev) => ({ ...prev, [packCategory]: null }));
                        }}
                        className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-[#991B1B] hover:underline"
                      >
                        <Trash2 className="h-3 w-3" /> Xóa tệp này
                      </button>
                    </div>
                  </div>
                )}

                {activeActivatedOrderId && (
                  <div className="flex items-center gap-2 rounded-xl bg-[#D6EAD4] px-4 py-2.5 text-xs font-bold text-[#132A2E]">
                    <CheckCircle2 className="h-4 w-4 text-[#00738C]" />
                    Đã kích hoạt Tem Bảo Hiểm Vỡ Hỏng 100% (Mã BH3L-{activeActivatedOrderId}) cho đơn{' '}
                    <span className="text-[#00738C]">{activeActivatedOrderId}</span>!
                  </div>
                )}
              </div>
            </div>

            {/* Verified orders summary */}
            <div className="rounded-2xl border border-[#81B0B2]/35 bg-white p-5">
              <h3 className="font-display text-sm font-extrabold text-[#132A2E]">
                Trạng thái Tem Bảo Hiểm 3 lớp theo đơn hàng
              </h3>
              <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {studioOrders.map((o) => (
                  <div
                    key={o.id}
                    className="flex items-center justify-between gap-2 rounded-xl border border-[#EFF2D8] bg-[#FAFAF7] px-3.5 py-2.5 text-xs"
                  >
                    <div className="min-w-0">
                      <p className="font-bold text-[#00738C]">{o.id}</p>
                      <p className="truncate text-[#132A2E]">{o.productName}</p>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-bold ${
                        o.packagingVerified
                          ? 'bg-[#D6EAD4] text-[#00738C]'
                          : 'bg-[#EFF2D8] text-[#496267]'
                      }`}
                    >
                      {o.packagingVerified ? '✓ Đã kích hoạt 100%' : 'Chưa kích hoạt'}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Edit Studio Profile Modal */}
      {showEditProfileModal && (
        <EditStudioModal
          artisan={artisan}
          onClose={() => setShowEditProfileModal(false)}
          onSave={onUpdateArtisan}
        />
      )}

      {/* New Product Modal — with Craft Story Template Builder (Zero AI wording) */}
      {showNewModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => setShowNewModal(false)}
        >
          <form
            onSubmit={handlePublishProduct}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] w-full max-w-lg space-y-4 overflow-y-auto rounded-3xl bg-white p-6 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-extrabold text-[#132A2E]">
                {editingProduct ? 'Chỉnh sửa tác phẩm' : 'Đăng tác phẩm thủ công mới'}
              </h3>
              <button
                type="button"
                onClick={() => setShowNewModal(false)}
                className="rounded-full p-1 text-[#496267] hover:bg-[#EFF2D8]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {/* Product Image Upload (Up to 5 images, drag & drop or click) */}
              <div className="sm:col-span-2">
                <div className="mb-1.5 flex items-center justify-between">
                  <label className="text-xs font-semibold text-[#496267]">
                    Hình ảnh sản phẩm ({pImages.length}/5)
                  </label>
                  <span className="text-[11px] text-[#496267]">
                    Ảnh đầu tiên làm ảnh đại diện
                  </span>
                </div>

                <label
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDraggingImages(true);
                  }}
                  onDragLeave={() => setIsDraggingImages(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setIsDraggingImages(false);
                    readImageFiles(e.dataTransfer.files);
                  }}
                  className={`flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-2xl border-2 border-dashed p-4 text-center transition-colors ${
                    isDraggingImages
                      ? 'border-[#00738C] bg-[#D6EAD4]/45'
                      : 'border-[#81B0B2]/60 bg-[#EFF2D8]/45 hover:border-[#00738C] hover:bg-[#EFF2D8]/80'
                  } ${pImages.length >= 5 ? 'pointer-events-none opacity-60' : ''}`}
                >
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#00738C] shadow-xs">
                    <ImagePlus className="h-4 w-4" />
                  </span>
                  <span className="text-xs font-bold text-[#00738C]">
                    {pImages.length >= 5
                      ? 'Đã đủ tối đa 5 hình ảnh'
                      : 'Chọn ảnh từ thiết bị hoặc kéo thả vào đây'}
                  </span>
                  <span className="text-[11px] text-[#496267]">
                    Hỗ trợ JPG, PNG, WebP • Nên có ảnh cận cảnh chất liệu &amp; ảnh đóng gói 3 lớp
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    disabled={pImages.length >= 5}
                    className="hidden"
                    onChange={(e) => {
                      readImageFiles(e.target.files);
                      e.target.value = '';
                    }}
                  />
                </label>

                {pImages.length > 0 && (
                  <div className="mt-2.5 grid grid-cols-5 gap-2">
                    {pImages.map((src, idx) => (
                      <div
                        key={src.slice(0, 32) + idx}
                        className={`group relative aspect-square overflow-hidden rounded-xl border-2 ${
                          idx === 0 ? 'border-[#00738C]' : 'border-[#81B0B2]/40'
                        }`}
                      >
                        <img
                          src={src}
                          alt={`Ảnh sản phẩm ${idx + 1}`}
                          className="h-full w-full object-cover"
                        />
                        {idx === 0 ? (
                          <span className="absolute bottom-1 left-1 rounded-full bg-[#00738C] px-1.5 py-0.5 text-[9px] font-bold text-white">
                            Ảnh chính
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleSetCoverImage(idx)}
                            className="absolute bottom-1 left-1 rounded-full bg-white/90 px-1.5 py-0.5 text-[9px] font-bold text-[#00738C] opacity-0 transition-opacity group-hover:opacity-100"
                          >
                            Đặt chính
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => handleRemoveImage(idx)}
                          aria-label={`Xóa ảnh ${idx + 1}`}
                          className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-[#132A2E]/80 text-white hover:bg-[#C2410C]"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-[#496267]">
                  Tên tác phẩm
                </label>
                <input
                  required
                  value={pName}
                  onChange={(e) => setPName(e.target.value)}
                  placeholder="Ví dụ: Lọ hoa gốm vuốt tay men lam sương"
                  className="w-full rounded-xl border border-[#81B0B2]/50 bg-[#FAFAF7] px-3.5 py-2.5 text-sm focus:border-[#00738C] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-[#496267]">Danh mục</label>
                <select
                  value={pCategory}
                  onChange={(e) => setPCategory(e.target.value as CraftCategoryId)}
                  className="w-full rounded-xl border border-[#81B0B2]/50 bg-[#FAFAF7] px-3 py-2.5 text-xs font-semibold"
                >
                  <option value="ceramic">Đồ Gốm &amp; Chế Tác</option>
                  <option value="painting">Tranh Vẽ Độc Bản</option>
                  <option value="knitwear">Đồ Đan Len Bền Vững</option>
                  <option value="wood-diy">Đồ Gỗ &amp; Quà Tặng</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-[#496267]">
                  Giá bán (VNĐ)
                </label>
                <input
                  type="number"
                  value={pPrice}
                  onChange={(e) => setPPrice(e.target.value)}
                  className="tabular-nums w-full rounded-xl border border-[#81B0B2]/50 bg-[#FAFAF7] px-3 py-2.5 text-sm"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-[#496267]">
                  Tồn kho sẵn có
                </label>
                <input
                  type="number"
                  min={0}
                  value={pStock}
                  onChange={(e) => setPStock(e.target.value)}
                  className="tabular-nums w-full rounded-xl border border-[#81B0B2]/50 bg-[#FAFAF7] px-3 py-2 text-xs"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-[#496267]">
                  Số giờ chế tác
                </label>
                <input
                  type="number"
                  value={pHours}
                  onChange={(e) => setPHours(e.target.value)}
                  className="tabular-nums w-full rounded-xl border border-[#81B0B2]/50 bg-[#FAFAF7] px-3 py-2 text-xs"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-[#496267]">
                  Chất liệu chính
                </label>
                <input
                  value={pMaterial}
                  onChange={(e) => setPMaterial(e.target.value)}
                  className="w-full rounded-xl border border-[#81B0B2]/50 bg-[#FAFAF7] px-3 py-2 text-xs"
                />
              </div>
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label className="text-xs font-semibold text-[#496267]">
                  Mô tả &amp; Câu chuyện hậu trường xưởng
                </label>
                <button
                  type="button"
                  onClick={generateCraftStoryDraft}
                  className="inline-flex items-center gap-1 rounded-full bg-[#EFF2D8] px-3 py-1 text-[11px] font-bold text-[#00738C] hover:bg-[#D6EAD4]"
                >
                  <BookOpen className="h-3 w-3" />
                  Điền khung câu chuyện mẫu
                </button>
              </div>
              <textarea
                rows={4}
                value={pStory}
                onChange={(e) => setPStory(e.target.value)}
                placeholder="Chia sẻ nguồn gốc nguyên liệu, quá trình làm tay và ý nghĩa tác phẩm..."
                className="w-full rounded-xl border border-[#81B0B2]/50 bg-[#FAFAF7] p-3 text-xs focus:border-[#00738C] focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap gap-4 text-xs font-semibold text-[#132A2E]">
              <label className="inline-flex cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  checked={pCustom}
                  onChange={(e) => setPCustom(e.target.checked)}
                  className="accent-[#00738C]"
                />
                Bật chế độ nhận đặt Custom
              </label>
              <label className="inline-flex cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  checked={pEsg}
                  onChange={(e) => setPEsg(e.target.checked)}
                  className="accent-[#00738C]"
                />
                <Leaf className="h-3.5 w-3.5 text-[#97A675]" />
                Đăng ký kiểm duyệt Nhãn Xanh ESG
              </label>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowNewModal(false)}
                className="rounded-full border border-[#81B0B2] px-4 py-2 text-xs font-semibold text-[#132A2E]"
              >
                Hủy
              </button>
              <button
                type="submit"
                className="rounded-full bg-[#00738C] px-5 py-2 text-xs font-bold text-white"
              >
                {editingProduct ? 'Lưu thay đổi tác phẩm' : 'Xuất bản lên sàn Handy'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
