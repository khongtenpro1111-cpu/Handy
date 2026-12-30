import React, { useEffect, useState } from 'react';
import writeXlsxFile, { type Row } from 'write-excel-file/browser';
import {
  AlertOctagon,
  BadgeCheck,
  BarChart3,
  Camera,
  CheckCircle2,
  Download,
  LayoutDashboard,
  Leaf,
  Lock,
  Menu,
  Package,
  Pencil,
  Save,
  Scale,
  Settings,
  ShieldAlert,
  Trash2,
  Wallet,
  X,
} from 'lucide-react';
import {
  AdminSectionId,
  AuditLogEntry,
  AuthUser,
  DisputeTicket,
  EsgAuditItem,
  FragileClaim,
  KycApplication,
  Order,
  Product,
  WithdrawalRequest,
} from '../types';
import { formatVND } from '../data/mockData';
import {
  ALL_ADMIN_SECTIONS,
  DEFAULT_STAFF_PERMISSIONS,
  EditableStaffRole,
} from '../data/authAccounts';
import { BrandLogo } from '../components/BrandLogo';

interface AdminPortalPageProps {
  currentUser: AuthUser;
  products: Product[];
  orders: Order[];
  kycList: KycApplication[];
  claims: FragileClaim[];
  esgAudits: EsgAuditItem[];
  disputes: DisputeTicket[];
  auditLogs: AuditLogEntry[];
  withdrawals: WithdrawalRequest[];
  onProcessWithdrawal: (id: string, status: 'approved' | 'rejected') => void;
  platformFeePercent: number;
  fragileInsuranceFee: number;
  staffPermissions: Record<EditableStaffRole, AdminSectionId[]>;
  onSaveStaffPermissions: (perms: Record<EditableStaffRole, AdminSectionId[]>) => void;
  onSavePlatformConfig: (config: { platformFeePercent: number; fragileInsuranceFee: number }) => void;
  onUpdateKyc: (id: string, status: KycApplication['status']) => void;
  onUpdateClaim: (id: string, status: FragileClaim['status']) => void;
  onUpdateEsg: (id: string, status: EsgAuditItem['status']) => void;
  onResolveDispute: (id: string, status: DisputeTicket['status']) => void;
  onReleaseEscrow: (orderId: string) => void;
  onDeleteProduct: (productId: string, productName: string) => void;
  onUpdateAdminProfile: (profile: { name: string; email: string; avatar?: string }) => void;
}

export const AdminPortalPage: React.FC<AdminPortalPageProps> = ({
  currentUser,
  products,
  orders,
  kycList,
  claims,
  esgAudits,
  disputes,
  auditLogs,
  withdrawals,
  onProcessWithdrawal,
  platformFeePercent,
  fragileInsuranceFee,
  staffPermissions,
  onSaveStaffPermissions,
  onSavePlatformConfig,
  onUpdateKyc,
  onUpdateClaim,
  onUpdateEsg,
  onResolveDispute,
  onReleaseEscrow,
  onDeleteProduct,
  onUpdateAdminProfile,
}) => {
  const [section, setSection] = useState<AdminSectionId>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [platformFee, setPlatformFee] = useState(platformFeePercent);
  const [insuranceFee, setInsuranceFee] = useState(fragileInsuranceFee);
  const [configSavedMsg, setConfigSavedMsg] = useState('');
  const [rbacDraft, setRbacDraft] =
    useState<Record<EditableStaffRole, AdminSectionId[]>>(staffPermissions);
  const [rbacSavedMsg, setRbacSavedMsg] = useState('');
  const [exportMsg, setExportMsg] = useState('');
  const [deniedMsg, setDeniedMsg] = useState('');

  useEffect(() => {
    setRbacDraft(staffPermissions);
  }, [staffPermissions]);

  useEffect(() => {
    setPlatformFee(platformFeePercent);
    setInsuranceFee(fragileInsuranceFee);
  }, [platformFeePercent, fragileInsuranceFee]);

  // Admin personal profile editor modal
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [adminName, setAdminName] = useState(currentUser.name);
  const [adminEmail, setAdminEmail] = useState(currentUser.email);
  const [adminAvatar, setAdminAvatar] = useState<string | undefined>(currentUser.avatar);

  useEffect(() => {
    setAdminName(currentUser.name);
    setAdminEmail(currentUser.email);
    setAdminAvatar(currentUser.avatar);
  }, [currentUser.id, currentUser.name, currentUser.email, currentUser.avatar]);

  const handleAdminAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== 'string') return;
      const img = new Image();
      img.onload = () => {
        const size = 256;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          const minSide = Math.min(img.width, img.height);
          ctx.drawImage(
            img,
            (img.width - minSide) / 2,
            (img.height - minSide) / 2,
            minSide,
            minSide,
            0,
            0,
            size,
            size
          );
          setAdminAvatar(canvas.toDataURL('image/jpeg', 0.85));
        } else {
          setAdminAvatar(reader.result as string);
        }
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleSaveAdminProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminName.trim() || !adminEmail.trim()) return;
    onUpdateAdminProfile({
      name: adminName.trim(),
      email: adminEmail.trim(),
      avatar: adminAvatar,
    });
    setProfileModalOpen(false);
  };

  const allowedSections = currentUser.allowedAdminSections;
  const canExport = allowedSections.includes('reports');

  useEffect(() => {
    if (!allowedSections.includes(section)) {
      setSection(allowedSections[0] ?? 'dashboard');
    }
  }, [allowedSections, section]);

  const pendingKyc = kycList.filter((k) => k.status === 'pending').length;
  const pendingClaims = claims.filter((c) => c.status === 'pending').length;
  const pendingWithdrawals = withdrawals.filter((w) => w.status === 'pending').length;
  const pendingEsg = esgAudits.filter((e) => e.status === 'pending').length;
  const openDisputes = disputes.filter((d) => d.status === 'open').length;
  const totalEscrow = orders.reduce((s, o) => s + o.escrowHeldAmount, 0) + 186400000;
  const totalGmv = orders.reduce((s, o) => s + o.totalAmount, 0) + 842500000;

  const MENU_ITEMS: { id: AdminSectionId; label: string; icon: React.ElementType; badge?: number }[] =
    [
      { id: 'dashboard', label: '1. Tổng quan hệ thống', icon: LayoutDashboard },
      { id: 'kyc', label: '2. Duyệt Nghệ nhân (KYC)', icon: BadgeCheck, badge: pendingKyc },
      { id: 'products', label: '3. Quản lý Sản phẩm & Custom', icon: Package },
      { id: 'escrow', label: '4. Quản lý Quỹ Escrow', icon: Wallet, badge: pendingWithdrawals },
      { id: 'claims', label: '5. Bảo hiểm Vỡ hỏng', icon: ShieldAlert, badge: pendingClaims },
      { id: 'esg', label: '6. Kiểm duyệt Nhãn Xanh', icon: Leaf, badge: pendingEsg },
      { id: 'disputes', label: '7. Xử lý Tranh chấp', icon: Scale, badge: openDisputes },
      { id: 'reports', label: '8. Báo cáo & Doanh thu', icon: BarChart3 },
      { id: 'settings', label: '9. Cấu hình & Phân quyền', icon: Settings },
    ];

  const handleExportExcel = async () => {
    const statusVi: Record<Order['status'], string> = {
      pending: 'Chờ xác nhận',
      crafting: 'Đang chế tác',
      shipping: 'Đang giao hàng',
      inspecting_48h: 'Chờ đồng kiểm 48h',
      completed: 'Hoàn thành - Đã giải ngân',
      disputed: 'Đang giám định bảo hiểm',
    };

    const withdrawStatusVi: Record<WithdrawalRequest['status'], string> = {
      pending: 'Chờ Admin duyệt chi',
      approved: 'Đã chuyển khoản',
      rejected: 'Đã từ chối - Hoàn số dư',
    };

    const now = new Date();
    const pad = (n: number) => String(n).padStart(2, '0');
    const exportedAt = `${pad(now.getHours())}:${pad(now.getMinutes())} • ${pad(now.getDate())}/${pad(now.getMonth() + 1)}/${now.getFullYear()}`;

    const totalOrdersAmount = orders.reduce((s, o) => s + o.totalAmount, 0);
    const totalDepositAmount = orders.reduce((s, o) => s + o.depositPaid, 0);
    const totalEscrowHeld = orders.reduce((s, o) => s + o.escrowHeldAmount, 0);
    const totalPlatformFee = orders
      .filter((o) => o.status === 'completed')
      .reduce((s, o) => s + Math.round(o.totalAmount * (platformFeePercent / 100)), 0);

    const headerStyle = {
      fontWeight: 'bold' as const,
      textColor: '#FFFFFF',
      backgroundColor: '#00738C',
      align: 'center' as const,
      alignVertical: 'center' as const,
      borderColor: '#005A6E',
      borderStyle: 'thin' as const,
      wrap: true,
      height: 30,
    };

    const ordersSheetData: Row[] = [
      [
        {
          value: 'BÁO CÁO ĐỐI SOÁT ĐƠN HÀNG & QUỸ ESCROW — HANDY',
          fontWeight: 'bold',
          fontSize: 14,
          textColor: '#00738C',
          columnSpan: 14,
          height: 28,
          alignVertical: 'center',
        },
      ],
      [
        {
          value: `Xuất lúc: ${exportedAt}   |   Phí sàn áp dụng: ${platformFeePercent}%   |   Tổng số đơn: ${orders.length}`,
          textColor: '#496267',
          fontSize: 10,
          columnSpan: 14,
          height: 20,
          alignVertical: 'center',
        },
      ],
      [],
      [
        'Mã đơn',
        'Thời gian đặt',
        'Khách hàng',
        'Xưởng / Nghệ nhân',
        'Tác phẩm',
        'Loại đơn',
        'Tổng giá trị',
        'Đã thanh toán / Cọc',
        'Đang giữ Escrow',
        `Phí sàn (${platformFeePercent}%)`,
        'Bảo hiểm 3 lớp',
        'Vận chuyển & Mã vận đơn',
        'Hạn giao',
        'Trạng thái',
      ].map((label) => ({ value: label, ...headerStyle })),
      ...orders.map((o, idx): Row => {
        const bg = idx % 2 === 1 ? '#FAFAF7' : '#FFFFFF';
        const baseCell = {
          backgroundColor: bg,
          textColor: '#132A2E',
          borderColor: '#CBD5E1',
          borderStyle: 'thin' as const,
          alignVertical: 'center' as const,
          wrap: true,
        };
        const moneyCell = {
          ...baseCell,
          type: Number,
          format: '#,##0 "₫"',
          align: 'right' as const,
        };
        const feeVal =
          o.status === 'completed' ? Math.round(o.totalAmount * (platformFeePercent / 100)) : 0;
        return [
          { ...baseCell, value: o.id, fontWeight: 'bold', textColor: '#00738C' },
          { ...baseCell, value: o.createdAt, align: 'center' },
          { ...baseCell, value: o.buyerName },
          { ...baseCell, value: o.artisanName },
          { ...baseCell, value: o.productName },
          {
            ...baseCell,
            value: o.orderType === 'custom' ? 'Đặt làm Custom' : 'Hàng có sẵn',
            align: 'center',
          },
          { ...moneyCell, value: o.totalAmount, fontWeight: 'bold' },
          { ...moneyCell, value: o.depositPaid },
          { ...moneyCell, value: o.escrowHeldAmount },
          { ...moneyCell, value: feeVal },
          {
            ...baseCell,
            value: o.fragileInsurance ? 'Có (100%)' : 'Tiêu chuẩn',
            align: 'center',
          },
          {
            ...baseCell,
            value: o.trackingCode ? `${o.carrier} (${o.trackingCode})` : o.carrier,
          },
          { ...baseCell, value: o.deadlineDate, align: 'center' },
          {
            ...baseCell,
            value: statusVi[o.status] ?? o.status,
            fontWeight: o.status === 'completed' ? 'bold' : undefined,
            textColor:
              o.status === 'completed'
                ? '#00738C'
                : o.status === 'disputed'
                  ? '#991B1B'
                  : '#132A2E',
          },
        ];
      }),
      ((): Row => {
        const sumCell = {
          backgroundColor: '#EFF2D8',
          textColor: '#132A2E',
          fontWeight: 'bold' as const,
          borderColor: '#81B0B2',
          borderStyle: 'thin' as const,
          alignVertical: 'center' as const,
          height: 26,
        };
        const sumMoney = {
          ...sumCell,
          type: Number,
          format: '#,##0 "₫"',
          align: 'right' as const,
          textColor: '#00738C',
        };
        return [
          { ...sumCell, value: 'TỔNG CỘNG' },
          { ...sumCell, value: `${orders.length} đơn`, align: 'center' as const },
          { ...sumCell, value: '' },
          { ...sumCell, value: '' },
          { ...sumCell, value: '' },
          { ...sumCell, value: '' },
          { ...sumMoney, value: totalOrdersAmount },
          { ...sumMoney, value: totalDepositAmount },
          { ...sumMoney, value: totalEscrowHeld },
          { ...sumMoney, value: totalPlatformFee },
          { ...sumCell, value: '' },
          { ...sumCell, value: '' },
          { ...sumCell, value: '' },
          { ...sumCell, value: '' },
        ];
      })(),
    ];

    const totalWithdrawAmount = withdrawals.reduce((s, w) => s + w.amount, 0);
    const withdrawalsSheetData: Row[] = [
      [
        {
          value: 'DANH SÁCH YÊU CẦU RÚT TIỀN ESCROW TỪ NGHỆ NHÂN — HANDY',
          fontWeight: 'bold',
          fontSize: 14,
          textColor: '#00738C',
          columnSpan: 8,
          height: 28,
          alignVertical: 'center',
        },
      ],
      [
        {
          value: `Xuất lúc: ${exportedAt}   |   Tổng số lệnh rút: ${withdrawals.length}`,
          textColor: '#496267',
          fontSize: 10,
          columnSpan: 8,
          height: 20,
          alignVertical: 'center',
        },
      ],
      [],
      [
        'Mã lệnh rút',
        'Thời gian gửi',
        'Xưởng thủ công',
        'Nghệ nhân',
        'Số tiền rút',
        'Tài khoản nhận',
        'Trạng thái',
        'Thời gian xử lý',
      ].map((label) => ({ value: label, ...headerStyle })),
      ...(withdrawals.length === 0
        ? [
            [
              {
                value: 'Chưa có yêu cầu rút tiền nào từ nghệ nhân.',
                textColor: '#496267',
                columnSpan: 8,
                align: 'center' as const,
                height: 24,
                alignVertical: 'center' as const,
              },
            ],
          ]
        : [
            ...withdrawals.map((w, idx): Row => {
              const bg = idx % 2 === 1 ? '#FAFAF7' : '#FFFFFF';
              const baseCell = {
                backgroundColor: bg,
                textColor: '#132A2E',
                borderColor: '#CBD5E1',
                borderStyle: 'thin' as const,
                alignVertical: 'center' as const,
                wrap: true,
              };
              return [
                { ...baseCell, value: w.id, fontWeight: 'bold', textColor: '#00738C' },
                { ...baseCell, value: w.createdAt, align: 'center' as const },
                { ...baseCell, value: w.studioName },
                { ...baseCell, value: w.artisanName },
                {
                  ...baseCell,
                  value: w.amount,
                  type: Number,
                  format: '#,##0 "₫"',
                  align: 'right' as const,
                  fontWeight: 'bold',
                  textColor: '#00738C',
                },
                { ...baseCell, value: w.channel },
                {
                  ...baseCell,
                  value: withdrawStatusVi[w.status] ?? w.status,
                  fontWeight: 'bold',
                  textColor:
                    w.status === 'approved'
                      ? '#00738C'
                      : w.status === 'rejected'
                        ? '#991B1B'
                        : '#9A3412',
                },
                { ...baseCell, value: w.processedAt ?? 'Chưa xử lý', align: 'center' as const },
              ];
            }),
            ((): Row => {
              const sumCell = {
                backgroundColor: '#EFF2D8',
                textColor: '#132A2E',
                fontWeight: 'bold' as const,
                borderColor: '#81B0B2',
                borderStyle: 'thin' as const,
                alignVertical: 'center' as const,
                height: 26,
              };
              return [
                { ...sumCell, value: 'TỔNG CỘNG' },
                { ...sumCell, value: `${withdrawals.length} lệnh`, align: 'center' as const },
                { ...sumCell, value: '' },
                { ...sumCell, value: '' },
                {
                  ...sumCell,
                  value: totalWithdrawAmount,
                  type: Number,
                  format: '#,##0 "₫"',
                  align: 'right' as const,
                  textColor: '#00738C',
                },
                { ...sumCell, value: '' },
                { ...sumCell, value: '' },
                { ...sumCell, value: '' },
              ];
            })(),
          ]),
    ];

    await writeXlsxFile(
      [
        {
          sheet: 'Đơn hàng & Escrow',
          data: ordersSheetData,
          orientation: 'landscape',
          columns: [
            { width: 18 },
            { width: 22 },
            { width: 22 },
            { width: 24 },
            { width: 42 },
            { width: 18 },
            { width: 18 },
            { width: 20 },
            { width: 18 },
            { width: 16 },
            { width: 16 },
            { width: 26 },
            { width: 15 },
            { width: 28 },
          ],
        },
        {
          sheet: 'Lệnh rút tiền Escrow',
          data: withdrawalsSheetData,
          orientation: 'landscape',
          columns: [
            { width: 18 },
            { width: 22 },
            { width: 24 },
            { width: 22 },
            { width: 20 },
            { width: 26 },
            { width: 26 },
            { width: 22 },
          ],
        },
      ],
      { fontFamily: 'Calibri', fontSize: 11 }
    ).toFile('handy-admin-report.xlsx');

    setExportMsg(
      `Đã xuất file Excel chuẩn định dạng (${orders.length} đơn hàng & ${withdrawals.length} lệnh rút tiền) — handy-admin-report.xlsx.`
    );
  };

  const SidebarContent = () => (
    <div className="flex h-full flex-col bg-[#1E293B] text-slate-200">
      <div className="flex items-center justify-between border-b border-slate-700/80 px-5 py-4">
        <BrandLogo subtitle="Cổng Quản Trị Admin" inverted />
        <button
          type="button"
          onClick={() => setMobileMenuOpen(false)}
          className="rounded-lg p-1 text-slate-300 lg:hidden"
        >
          <X className="h-5 w-5" />
        </button>
      </div>
      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {MENU_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = section === item.id;
          const allowed = allowedSections.includes(item.id);
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                if (!allowed) {
                  setDeniedMsg(
                    `Vai trò "${currentUser.roleLabel}" không được cấp quyền truy cập mục "${item.label}".`
                  );
                  return;
                }
                setDeniedMsg('');
                setSection(item.id);
                setMobileMenuOpen(false);
              }}
              className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-xs font-semibold transition-colors ${
                !allowed
                  ? 'cursor-not-allowed text-slate-500 opacity-60 hover:bg-slate-800/40'
                  : active
                    ? 'bg-[#00738C] text-white'
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <Icon className="h-4 w-4 shrink-0" />
                {item.label}
              </span>
              {!allowed ? (
                <Lock className="h-3.5 w-3.5 shrink-0 text-slate-500" />
              ) : (
                item.badge !== undefined &&
                item.badge > 0 && (
                  <span className="tabular-nums rounded-full bg-[#D6EAD4] px-2 py-0.5 text-[10px] font-extrabold text-[#132A2E]">
                    {item.badge}
                  </span>
                )
              )}
            </button>
          );
        })}
      </nav>
      <div className="border-t border-slate-700/80 p-3.5 text-[11px] text-slate-300">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#00738C] text-xs font-extrabold text-white">
            {currentUser.avatar ? (
              <img
                src={currentUser.avatar}
                alt={currentUser.name}
                className="h-full w-full object-cover"
              />
            ) : (
              currentUser.name.charAt(0).toUpperCase()
            )}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-bold text-white">{currentUser.name}</p>
            <p className="truncate text-[10px] text-[#D6EAD4]">{currentUser.roleLabel}</p>
          </div>
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              setProfileModalOpen(true);
            }}
            title="Chỉnh sửa thông tin cá nhân"
            aria-label="Chỉnh sửa thông tin cá nhân"
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-slate-800 text-slate-200 transition-colors hover:bg-[#00738C] hover:text-white"
          >
            <Pencil className="h-3.5 w-3.5" />
          </button>
        </div>
        <p className="mt-2 text-[10px] text-slate-400">
          Quyền mở: {allowedSections.length}/9 phân hệ RBAC
        </p>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#FAFAF7]">
      {/* Desktop Fixed Sidebar 250px (#1E293B per PDF page 6) */}
      <aside className="hidden w-[250px] shrink-0 lg:block">
        <div className="sticky top-[45px] h-[calc(100vh-45px)]">
          <SidebarContent />
        </div>
      </aside>

      {/* Mobile Hamburger Drawer */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 flex bg-black/50 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        >
          <div className="w-[260px]" onClick={(e) => e.stopPropagation()}>
            <SidebarContent />
          </div>
        </div>
      )}

      {/* Main Right Workspace */}
      <div className="min-w-0 flex-1 overflow-x-clip">
        <header className="flex items-center justify-between gap-2 border-b border-[#81B0B2]/35 bg-white px-3 py-3 sm:px-4 lg:sticky lg:top-[45px] lg:z-30 lg:px-6">
          <div className="flex min-w-0 flex-1 items-center gap-2.5">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="shrink-0 rounded-lg border border-[#81B0B2]/50 p-2 text-[#132A2E] lg:hidden"
              aria-label="Mở menu quản trị"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0 flex-1">
              <h1 className="truncate font-display text-sm font-extrabold text-[#132A2E] sm:text-lg">
                {MENU_ITEMS.find((m) => m.id === section)?.label}
              </h1>
              <p className="truncate text-[11px] text-[#496267]">
                Trạng thái: <span className="font-bold text-[#00738C]">Bình thường</span>
                <span className="hidden sm:inline"> • Đối soát Escrow tự động</span>
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => setProfileModalOpen(true)}
              title="Hồ sơ cá nhân"
              aria-label="Hồ sơ cá nhân"
              className="inline-flex h-8 w-8 items-center justify-center gap-1.5 whitespace-nowrap rounded-full border border-[#81B0B2]/60 bg-[#EFF2D8] text-xs font-bold text-[#132A2E] hover:border-[#00738C] hover:text-[#00738C] sm:h-auto sm:w-auto sm:px-3.5 sm:py-2"
            >
              <Pencil className="h-3.5 w-3.5 shrink-0 text-[#00738C]" />
              <span className="hidden sm:inline">Hồ sơ cá nhân</span>
            </button>
            {canExport && (
              <button
                type="button"
                onClick={() => void handleExportExcel()}
                title="Xuất báo cáo Excel (.xlsx)"
                aria-label="Xuất báo cáo Excel (.xlsx)"
                className="inline-flex h-8 w-8 items-center justify-center gap-1.5 whitespace-nowrap rounded-full border border-[#00738C] text-xs font-bold text-[#00738C] hover:bg-[#EFF2D8] sm:h-auto sm:w-auto sm:px-3.5 sm:py-2"
              >
                <Download className="h-3.5 w-3.5 shrink-0" />
                <span className="hidden sm:inline">Xuất Excel</span>
              </button>
            )}
          </div>
        </header>

        <main className="space-y-6 p-4 lg:p-6">
          {deniedMsg && (
            <div className="flex items-center justify-between gap-2 rounded-xl border border-[#FCA5A5] bg-[#FEE2E2] px-4 py-2.5 text-xs font-semibold text-[#991B1B]">
              <span>{deniedMsg}</span>
              <button type="button" onClick={() => setDeniedMsg('')}>
                <X className="h-4 w-4" />
              </button>
            </div>
          )}
          {exportMsg && (
            <div className="rounded-xl bg-[#D6EAD4] px-4 py-2.5 text-xs font-semibold text-[#132A2E]">
              {exportMsg}
            </div>
          )}

          {/* 1. DASHBOARD */}
          {section === 'dashboard' && (
            <>
              <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
                <div className="min-w-0 rounded-2xl border border-[#81B0B2]/35 bg-white p-3.5 sm:p-4">
                  <p className="text-[11px] text-[#496267] sm:text-xs">Tổng doanh số (GMV)</p>
                  <p className="tabular-nums mt-1 break-words font-display text-sm font-extrabold text-[#00738C] sm:text-xl">
                    {formatVND(totalGmv)}
                  </p>
                  <p className="mt-1 text-[11px] font-semibold text-[#97A675]">
                    +24,2% tăng trưởng quý
                  </p>
                </div>
                <div className="min-w-0 rounded-2xl border border-[#81B0B2]/35 bg-white p-3.5 sm:p-4">
                  <p className="text-[11px] text-[#496267] sm:text-xs">Tổng nghệ nhân</p>
                  <p className="tabular-nums mt-1 font-display text-base font-extrabold text-[#132A2E] sm:text-xl">
                    677 xưởng
                  </p>
                  <p className="mt-1 text-[11px] font-semibold text-[#00738C]">
                    {pendingKyc} hồ sơ chờ duyệt KYC
                  </p>
                </div>
                <div className="min-w-0 rounded-2xl border border-[#81B0B2]/35 bg-[#EFF2D8] p-3.5 sm:p-4">
                  <p className="text-[11px] text-[#496267] sm:text-xs">Tổng quỹ Escrow</p>
                  <p className="tabular-nums mt-1 break-words font-display text-sm font-extrabold text-[#00738C] sm:text-xl">
                    {formatVND(totalEscrow)}
                  </p>
                  <p className="mt-1 text-[11px] text-[#496267]">An toàn 100% tách biệt dòng tiền</p>
                </div>
                <div className="min-w-0 rounded-2xl border border-[#81B0B2]/35 bg-white p-3.5 sm:p-4">
                  <p className="text-[11px] text-[#496267] sm:text-xs">Bảo hiểm vỡ hỏng</p>
                  <p className="tabular-nums mt-1 font-display text-base font-extrabold text-[#C2410C] sm:text-xl">
                    {pendingClaims} ca
                  </p>
                  <p className="mt-1 text-[11px] text-[#496267]">Tỷ lệ vỡ hỏng: 0,42%</p>
                </div>
              </div>

              {/* Charts + Impact KPIs */}
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                <div className="rounded-2xl border border-[#81B0B2]/35 bg-white p-5 lg:col-span-7">
                  <h2 className="font-display text-sm font-extrabold text-[#132A2E]">
                    Tăng trưởng Giao dịch &amp; Đơn Custom theo tháng
                  </h2>
                  <div className="mt-5 flex h-44 items-end justify-between gap-3">
                    {[
                      { m: 'T7', total: 420, custom: 185 },
                      { m: 'T8', total: 560, custom: 260 },
                      { m: 'T9', total: 690, custom: 340 },
                      { m: 'T10', total: 840, custom: 430 },
                      { m: 'T11', total: 980, custom: 520 },
                      { m: 'T12', total: 1140, custom: 640 },
                    ].map((b) => (
                      <div key={b.m} className="flex flex-1 flex-col items-center gap-1">
                        <span className="tabular-nums text-[10px] font-bold text-[#00738C]">
                          {b.total}
                        </span>
                        <div className="flex w-full max-w-[38px] flex-col justify-end overflow-hidden rounded-t-lg bg-[#D6EAD4]">
                          <div
                            className="w-full bg-[#81B0B2]"
                            style={{ height: `${((b.total - b.custom) / 1200) * 130}px` }}
                          />
                          <div
                            className="w-full bg-[#00738C]"
                            style={{ height: `${(b.custom / 1200) * 130}px` }}
                          />
                        </div>
                        <span className="text-[11px] font-semibold text-[#496267]">{b.m}</span>
                      </div>
                    ))}
                  </div>
                  <div className="mt-3 flex items-center gap-4 text-[11px] text-[#496267]">
                    <span className="flex items-center gap-1.5">
                      <span className="h-2.5 w-2.5 rounded-xs bg-[#00738C]" /> Đơn đặt làm Custom
                    </span>
                    <span className="flex items-center gap-1.5">
                      <span className="h-2.5 w-2.5 rounded-xs bg-[#81B0B2]" /> Hàng thủ công có sẵn
                    </span>
                  </div>
                </div>

                <div className="space-y-4 rounded-2xl border border-[#81B0B2]/35 bg-[#EFF2D8] p-5 lg:col-span-5">
                  <h2 className="flex items-center gap-1.5 font-display text-sm font-extrabold text-[#132A2E]">
                    <Leaf className="h-4 w-4 text-[#97A675]" />
                    Impact KPI — ESG / SDGs
                  </h2>
                  <div className="space-y-3 text-xs">
                    <div className="rounded-xl bg-white p-3.5">
                      <div className="flex justify-between font-bold text-[#132A2E]">
                        <span>SDG 12 — Bao bì sinh học (giấy/rơm)</span>
                        <span className="tabular-nums text-[#00738C]">92,6%</span>
                      </div>
                      <div className="mt-2 h-2 overflow-hidden rounded-full bg-[#EFF2D8]">
                        <div className="h-full w-[92.6%] rounded-full bg-[#97A675]" />
                      </div>
                    </div>
                    <div className="rounded-xl bg-white p-3.5">
                      <div className="flex justify-between font-bold text-[#132A2E]">
                        <span>SDG 8 — Việc làm nghệ nhân &amp; khởi nghiệp mới</span>
                        <span className="tabular-nums text-[#00738C]">1.280+ cá nhân</span>
                      </div>
                      <div className="mt-2 h-2 overflow-hidden rounded-full bg-[#EFF2D8]">
                        <div className="h-full w-[85%] rounded-full bg-[#00738C]" />
                      </div>
                    </div>
                    <div className="rounded-xl bg-white p-3.5">
                      <div className="flex justify-between font-bold text-[#132A2E]">
                        <span>Tiến độ điểm hòa vốn (1.200 đơn/tháng)</span>
                        <span className="tabular-nums text-[#00738C]">1.140 / 1.200 (95%)</span>
                      </div>
                      <div className="mt-2 h-2 overflow-hidden rounded-full bg-[#EFF2D8]">
                        <div className="h-full w-[95%] rounded-full bg-[#00738C]" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}

          {/* 2. KYC ARTISAN APPROVAL */}
          {section === 'kyc' && (
            <div className="space-y-3">
              {kycList.map((k) => (
                <div
                  key={k.id}
                  className="flex flex-col justify-between gap-4 rounded-2xl border border-[#81B0B2]/35 bg-white p-5 sm:flex-row sm:items-center"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-extrabold text-[#00738C]">{k.id}</span>
                      <h3 className="text-sm font-bold text-[#132A2E]">
                        {k.studioName} — {k.applicantName}
                      </h3>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                          k.status === 'approved'
                            ? 'bg-[#D6EAD4] text-[#132A2E]'
                            : k.status === 'rejected'
                              ? 'bg-[#FEE2E2] text-[#991B1B]'
                              : 'bg-[#EFF2D8] text-[#00738C]'
                        }`}
                      >
                        {k.status === 'approved'
                          ? 'Đã xác thực'
                          : k.status === 'rejected'
                            ? 'Từ chối'
                            : 'Chờ duyệt KYC'}
                      </span>
                    </div>
                    <p className="text-xs text-[#496267]">
                      {k.craft} • {k.location} • {k.sampleCount} tác phẩm mẫu • {k.documentNote}
                    </p>
                    <p className="text-xs font-medium text-[#00738C]">Cam kết Xanh: {k.esgPledge}</p>
                  </div>

                  {k.status === 'pending' && (
                    <div className="flex shrink-0 gap-2">
                      <button
                        type="button"
                        onClick={() => onUpdateKyc(k.id, 'approved')}
                        className="rounded-full bg-[#00738C] px-4 py-2 text-xs font-bold text-white"
                      >
                        Duyệt Verified Artisan
                      </button>
                      <button
                        type="button"
                        onClick={() => onUpdateKyc(k.id, 'rejected')}
                        className="rounded-full border border-[#81B0B2] px-4 py-2 text-xs font-bold text-[#496267]"
                      >
                        Từ chối
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* 3. PRODUCTS MODERATION */}
          {section === 'products' && (
            <div className="overflow-hidden rounded-2xl border border-[#81B0B2]/35 bg-white">
              {/* Mobile Cards */}
              <div className="divide-y divide-[#EFF2D8] md:hidden">
                {products.map((p) => (
                  <div key={p.id} className="space-y-2 p-4 text-xs">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="font-bold text-[#132A2E]">{p.name}</p>
                        <p className="mt-0.5 text-[11px] text-[#496267]">{p.categoryLabel}</p>
                      </div>
                      <span className="tabular-nums shrink-0 font-extrabold text-[#00738C]">
                        {formatVND(p.price)}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#D6EAD4] px-2.5 py-0.5 text-[10px] font-bold text-[#132A2E]">
                          <CheckCircle2 className="h-3 w-3 text-[#00738C]" />
                          Đạt chuẩn
                        </span>
                        {p.acceptsCustom && (
                          <span className="rounded-full bg-[#EFF2D8] px-2 py-0.5 text-[10px] font-semibold text-[#00738C]">
                            Custom
                          </span>
                        )}
                        {p.esgLabels.length > 0 && (
                          <span className="rounded-full bg-[#D6EAD4]/70 px-2 py-0.5 text-[10px] font-semibold text-[#132A2E]">
                            Nhãn Xanh
                          </span>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => onDeleteProduct(p.id, p.name)}
                        className="inline-flex items-center gap-1 rounded-full border border-[#FCA5A5] bg-white px-2.5 py-1 text-[10px] font-bold text-[#991B1B] hover:bg-[#FEE2E2]"
                      >
                        <Trash2 className="h-3 w-3" />
                        Gỡ
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Desktop Table */}
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#EFF2D8] text-[#132A2E]">
                    <tr>
                      <th className="px-4 py-3 font-bold">Tác phẩm</th>
                      <th className="px-4 py-3 font-bold">Danh mục</th>
                      <th className="px-4 py-3 font-bold">Giá bán</th>
                      <th className="px-4 py-3 font-bold">Custom / ESG</th>
                      <th className="px-4 py-3 font-bold">Kiểm duyệt bản quyền</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EFF2D8]">
                    {products.map((p) => (
                      <tr key={p.id}>
                        <td className="px-4 py-3 font-bold text-[#132A2E]">{p.name}</td>
                        <td className="px-4 py-3 text-[#496267]">{p.categoryLabel}</td>
                        <td className="tabular-nums whitespace-nowrap px-4 py-3 font-bold text-[#00738C]">
                          {formatVND(p.price)}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3">
                          {p.acceptsCustom ? 'Custom • ' : ''}
                          {p.esgLabels.length > 0 ? 'Nhãn Xanh' : 'Tiêu chuẩn'}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3">
                          <div className="flex items-center gap-2">
                            <span className="inline-flex items-center gap-1 rounded-full bg-[#D6EAD4] px-2.5 py-0.5 text-[10px] font-bold text-[#132A2E]">
                              <CheckCircle2 className="h-3 w-3 text-[#00738C]" />
                              Đạt chuẩn thủ công
                            </span>
                            <button
                              type="button"
                              onClick={() => onDeleteProduct(p.id, p.name)}
                              title="Gỡ tác phẩm khỏi sàn"
                              className="inline-flex items-center gap-1 rounded-full border border-[#FCA5A5] bg-white px-2.5 py-0.5 text-[10px] font-bold text-[#991B1B] hover:bg-[#FEE2E2]"
                            >
                              <Trash2 className="h-3 w-3" />
                              Gỡ
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 4. ESCROW FUND MANAGEMENT */}
          {section === 'escrow' && (
            <div className="space-y-6">
              {/* Seller Withdrawal Requests Queue */}
              <div className="overflow-hidden rounded-2xl border border-[#81B0B2]/35 bg-white">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EFF2D8] px-4 py-3.5">
                  <div>
                    <h2 className="font-display text-sm font-extrabold text-[#132A2E]">
                      Yêu cầu rút tiền từ Nghệ nhân ({withdrawals.length})
                    </h2>
                    <p className="text-[11px] text-[#496267]">
                      Các lệnh rút số dư khả dụng (đã qua 48h đồng kiểm) từ Kênh Người bán gửi về.
                    </p>
                  </div>
                  {pendingWithdrawals > 0 && (
                    <span className="rounded-full bg-[#EFF2D8] px-3 py-1 text-[11px] font-bold text-[#00738C]">
                      {pendingWithdrawals} lệnh chờ duyệt chi
                    </span>
                  )}
                </div>
                {withdrawals.length === 0 ? (
                  <p className="px-4 py-6 text-center text-xs text-[#496267]">
                    Chưa có yêu cầu rút tiền nào từ nghệ nhân.
                  </p>
                ) : (
                  <>
                    {/* Mobile Card View (no squished columns, zero horizontal scroll) */}
                    <div className="divide-y divide-[#EFF2D8] md:hidden">
                      {withdrawals.map((w) => (
                        <div key={w.id} className="space-y-3 p-4 text-xs">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <p className="font-bold text-[#00738C]">{w.id}</p>
                              <p className="text-[11px] text-[#496267]">{w.createdAt}</p>
                            </div>
                            <p className="tabular-nums text-base font-extrabold text-[#00738C]">
                              {formatVND(w.amount)}
                            </p>
                          </div>

                          <div className="grid grid-cols-2 gap-2 rounded-xl bg-[#FAFAF7] p-3">
                            <div>
                              <p className="text-[10px] font-semibold uppercase tracking-wide text-[#496267]">
                                Xưởng / Nghệ nhân
                              </p>
                              <p className="mt-0.5 font-bold text-[#132A2E]">{w.studioName}</p>
                              <p className="text-[11px] text-[#496267]">{w.artisanName}</p>
                            </div>
                            <div>
                              <p className="text-[10px] font-semibold uppercase tracking-wide text-[#496267]">
                                Tài khoản nhận
                              </p>
                              <p className="mt-0.5 font-semibold text-[#132A2E]">{w.channel}</p>
                            </div>
                          </div>

                          <div className="pt-0.5">
                            {w.status === 'pending' ? (
                              <div className="flex gap-2">
                                <button
                                  type="button"
                                  onClick={() => onProcessWithdrawal(w.id, 'approved')}
                                  className="flex-1 rounded-full bg-[#00738C] px-3 py-2 text-[11px] font-bold text-white hover:bg-[#005A6E]"
                                >
                                  Duyệt &amp; Chuyển khoản
                                </button>
                                <button
                                  type="button"
                                  onClick={() => onProcessWithdrawal(w.id, 'rejected')}
                                  className="rounded-full border border-[#81B0B2] px-4 py-2 text-[11px] font-bold text-[#496267] hover:bg-[#FAFAF7]"
                                >
                                  Từ chối
                                </button>
                              </div>
                            ) : w.status === 'approved' ? (
                              <span className="inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-[#D6EAD4] px-3 py-2 text-[11px] font-bold text-[#00738C]">
                                <CheckCircle2 className="h-3.5 w-3.5" />
                                Đã chuyển khoản {w.processedAt ? `(${w.processedAt})` : ''}
                              </span>
                            ) : (
                              <span className="inline-flex w-full items-center justify-center rounded-full bg-[#FEE2E2] px-3 py-2 text-[11px] font-bold text-[#991B1B]">
                                Đã từ chối • Hoàn số dư
                              </span>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Desktop Table View */}
                    <div className="hidden overflow-x-auto md:block">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-[#EFF2D8] text-[#132A2E]">
                          <tr>
                            <th className="whitespace-nowrap px-4 py-3 font-bold">
                              Mã lệnh &amp; Thời gian
                            </th>
                            <th className="px-4 py-3 font-bold">Xưởng / Nghệ nhân</th>
                            <th className="whitespace-nowrap px-4 py-3 font-bold">Số tiền rút</th>
                            <th className="px-4 py-3 font-bold">Tài khoản nhận</th>
                            <th className="px-4 py-3 font-bold">Xử lý chi trả</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#EFF2D8]">
                          {withdrawals.map((w) => (
                            <tr key={w.id}>
                              <td className="whitespace-nowrap px-4 py-3">
                                <p className="font-bold text-[#00738C]">{w.id}</p>
                                <p className="text-[11px] text-[#496267]">{w.createdAt}</p>
                              </td>
                              <td className="px-4 py-3">
                                <p className="font-bold text-[#132A2E]">{w.studioName}</p>
                                <p className="text-[11px] text-[#496267]">{w.artisanName}</p>
                              </td>
                              <td className="tabular-nums whitespace-nowrap px-4 py-3 font-extrabold text-[#00738C]">
                                {formatVND(w.amount)}
                              </td>
                              <td className="whitespace-nowrap px-4 py-3 text-[#132A2E]">
                                {w.channel}
                              </td>
                              <td className="px-4 py-3">
                                {w.status === 'pending' ? (
                                  <div className="flex flex-wrap gap-1.5">
                                    <button
                                      type="button"
                                      onClick={() => onProcessWithdrawal(w.id, 'approved')}
                                      className="rounded-full bg-[#00738C] px-3 py-1.5 text-[11px] font-bold text-white hover:bg-[#005A6E]"
                                    >
                                      Duyệt &amp; Chuyển khoản
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => onProcessWithdrawal(w.id, 'rejected')}
                                      className="rounded-full border border-[#81B0B2] px-3 py-1.5 text-[11px] font-bold text-[#496267] hover:bg-[#FAFAF7]"
                                    >
                                      Từ chối
                                    </button>
                                  </div>
                                ) : w.status === 'approved' ? (
                                  <span className="inline-flex items-center gap-1 rounded-full bg-[#D6EAD4] px-2.5 py-1 text-[11px] font-bold text-[#00738C]">
                                    <CheckCircle2 className="h-3 w-3" />
                                    Đã chuyển khoản {w.processedAt ? `(${w.processedAt})` : ''}
                                  </span>
                                ) : (
                                  <span className="rounded-full bg-[#FEE2E2] px-2.5 py-1 text-[11px] font-bold text-[#991B1B]">
                                    Đã từ chối • Hoàn số dư
                                  </span>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </>
                )}
              </div>

              {/* Per-order Escrow Ledger */}
              <div className="overflow-hidden rounded-2xl border border-[#81B0B2]/35 bg-white">
                <div className="border-b border-[#EFF2D8] px-4 py-3.5">
                  <h2 className="font-display text-sm font-extrabold text-[#132A2E]">
                    Đối soát Quỹ Escrow theo đơn hàng
                  </h2>
                </div>

                {/* Mobile Card View */}
                <div className="divide-y divide-[#EFF2D8] md:hidden">
                  {orders.map((o) => (
                    <div key={o.id} className="space-y-2.5 p-4 text-xs">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="font-bold text-[#00738C]">{o.id}</p>
                          <p className="text-[11px] text-[#496267]">{o.artisanName}</p>
                        </div>
                        <div className="text-right">
                          <p className="tabular-nums font-extrabold text-[#132A2E]">
                            {formatVND(o.escrowHeldAmount)}
                          </p>
                          <p className="text-[10px] text-[#496267]">
                            {o.escrowHeldAmount > 0 && o.escrowCountdownHours
                              ? `Đồng kiểm: còn ${o.escrowCountdownHours}h`
                              : 'Escrow đã hoàn tất'}
                          </p>
                        </div>
                      </div>
                      <div>
                        {o.escrowHeldAmount > 0 ? (
                          <button
                            type="button"
                            onClick={() => onReleaseEscrow(o.id)}
                            className="w-full rounded-full bg-[#00738C] px-3 py-2 text-[11px] font-bold text-white hover:bg-[#005A6E]"
                          >
                            Giải ngân thủ công
                          </button>
                        ) : (
                          <span className="inline-flex w-full items-center justify-center rounded-full bg-[#D6EAD4]/65 px-3 py-1.5 text-[11px] font-bold text-[#00738C]">
                            Đã giải ngân
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Desktop Table View */}
                <div className="hidden overflow-x-auto md:block">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-[#EFF2D8] text-[#132A2E]">
                      <tr>
                        <th className="whitespace-nowrap px-4 py-3 font-bold">Mã đơn</th>
                        <th className="px-4 py-3 font-bold">Nghệ nhân</th>
                        <th className="whitespace-nowrap px-4 py-3 font-bold">
                          Tiền đang giữ Escrow
                        </th>
                        <th className="whitespace-nowrap px-4 py-3 font-bold">Đếm ngược 48h</th>
                        <th className="px-4 py-3 font-bold">Hành động</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#EFF2D8]">
                      {orders.map((o) => (
                        <tr key={o.id}>
                          <td className="whitespace-nowrap px-4 py-3 font-bold text-[#00738C]">
                            {o.id}
                          </td>
                          <td className="px-4 py-3 text-[#132A2E]">{o.artisanName}</td>
                          <td className="tabular-nums whitespace-nowrap px-4 py-3 font-extrabold text-[#132A2E]">
                            {formatVND(o.escrowHeldAmount)}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3 text-[#496267]">
                            {o.escrowHeldAmount > 0 && o.escrowCountdownHours
                              ? `Còn ${o.escrowCountdownHours} giờ`
                              : '—'}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3">
                            {o.escrowHeldAmount > 0 ? (
                              <button
                                type="button"
                                onClick={() => onReleaseEscrow(o.id)}
                                className="rounded-full bg-[#00738C] px-3 py-1.5 text-[11px] font-bold text-white"
                              >
                                Giải ngân thủ công
                              </button>
                            ) : (
                              <span className="font-semibold text-[#97A675]">Đã giải ngân</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* 5. FRAGILE CLAIMS */}
          {section === 'claims' && (
            <div className="space-y-4">
              {claims.map((c) => (
                <div
                  key={c.id}
                  className="rounded-2xl border border-[#81B0B2]/35 bg-white p-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="text-xs font-extrabold text-[#00738C]">
                        {c.id} • Đơn {c.orderId}
                      </span>
                      <h3 className="text-sm font-bold text-[#132A2E]">
                        {c.productName} ({c.artisanName} → {c.buyerName})
                      </h3>
                    </div>
                    <span className="tabular-nums rounded-full bg-[#EFF2D8] px-3 py-1 text-xs font-extrabold text-[#00738C]">
                      Đền bù 100%: {formatVND(c.claimAmount)}
                    </span>
                  </div>
                  <p className="mt-2 text-xs text-[#132A2E]">Lý do: {c.reason}</p>
                  <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    <div className="rounded-xl bg-[#FAFAF7] p-3 text-xs">
                      <p className="font-bold text-[#132A2E]">Bằng chứng khách hàng</p>
                      <p className="mt-0.5 text-[#496267]">{c.buyerEvidence}</p>
                    </div>
                    <div className="rounded-xl bg-[#FAFAF7] p-3 text-xs">
                      <p className="font-bold text-[#132A2E]">Video đóng gói 3 lớp của xưởng</p>
                      <p className="mt-0.5 text-[#496267]">{c.sellerPackingVideo}</p>
                    </div>
                  </div>
                  <div className="mt-4 flex flex-wrap items-center justify-end gap-2">
                    {c.status === 'pending' ? (
                      <>
                        <button
                          type="button"
                          onClick={() => onUpdateClaim(c.id, 'approved_refund')}
                          className="rounded-full bg-[#00738C] px-4 py-2 text-xs font-bold text-white"
                        >
                          Duyệt chi trả bảo hiểm 100%
                        </button>
                        <button
                          type="button"
                          onClick={() => onUpdateClaim(c.id, 'remake_assigned')}
                          className="rounded-full border border-[#00738C] px-4 py-2 text-xs font-bold text-[#00738C]"
                        >
                          Điều phối làm lại sản phẩm mới
                        </button>
                      </>
                    ) : (
                      <span className="rounded-full bg-[#D6EAD4] px-3 py-1 text-xs font-bold text-[#132A2E]">
                        {c.status === 'approved_refund'
                          ? 'Đã duyệt đền bù 100%'
                          : 'Đã điều phối chế tác mới'}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* 6. ESG GREEN LABEL AUDITS */}
          {section === 'esg' && (
            <div className="space-y-3">
              {esgAudits.map((e) => (
                <div
                  key={e.id}
                  className="flex flex-col justify-between gap-3.5 rounded-2xl border border-[#81B0B2]/35 bg-white p-4 sm:flex-row sm:items-center sm:p-5"
                >
                  <div className="min-w-0 flex-1 space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full bg-[#D6EAD4] px-2.5 py-0.5 text-[10px] font-bold text-[#132A2E]">
                        <Leaf className="h-3 w-3 text-[#97A675]" />
                        {e.sdgTag}
                      </span>
                      <span className="text-[11px] font-semibold text-[#00738C]">
                        {e.studioName}
                      </span>
                    </div>
                    <h3 className="text-sm font-bold leading-snug text-[#132A2E]">
                      {e.productName}
                    </h3>
                    <div className="space-y-1 rounded-xl bg-[#FAFAF7] p-3 text-xs text-[#496267]">
                      <p>
                        <strong className="text-[#132A2E]">Vật liệu:</strong> {e.materialProof}
                      </p>
                      <p>
                        <strong className="text-[#132A2E]">Bao bì:</strong> {e.packagingProof}
                      </p>
                    </div>
                  </div>
                  {e.status === 'pending' ? (
                    <div className="flex shrink-0 gap-2">
                      <button
                        type="button"
                        onClick={() => onUpdateEsg(e.id, 'approved')}
                        className="flex-1 whitespace-nowrap rounded-full bg-[#97A675] px-4 py-2 text-xs font-bold text-white sm:flex-none"
                      >
                        Cấp Nhãn Xanh ESG
                      </button>
                      <button
                        type="button"
                        onClick={() => onUpdateEsg(e.id, 'rejected')}
                        className="flex-1 whitespace-nowrap rounded-full border border-[#81B0B2] px-4 py-2 text-xs font-bold text-[#496267] sm:flex-none"
                      >
                        Yêu cầu bổ sung
                      </button>
                    </div>
                  ) : (
                    <span
                      className={`inline-flex w-fit shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-bold ${
                        e.status === 'rejected'
                          ? 'bg-[#FEE2E2] text-[#991B1B]'
                          : 'bg-[#D6EAD4] text-[#00738C]'
                      }`}
                    >
                      {e.status === 'rejected' ? (
                        'Đã yêu cầu bổ sung'
                      ) : (
                        <>
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Đã cấp Nhãn Xanh
                        </>
                      )}
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* 7. DISPUTES */}
          {section === 'disputes' && (
            <div className="space-y-3">
              {disputes.map((d) => (
                <div
                  key={d.id}
                  className="rounded-2xl border border-[#81B0B2]/35 bg-white p-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#00738C]">
                      <AlertOctagon className="h-4 w-4" />
                      {d.id} • {d.parties}
                    </span>
                    <span className="tabular-nums text-xs font-bold text-[#132A2E]">
                      Cọc Escrow tranh chấp: {formatVND(d.escrowAmount)}
                    </span>
                  </div>
                  <p className="mt-2 text-xs text-[#496267]">{d.issue}</p>
                  <div className="mt-4 flex flex-wrap justify-end gap-2">
                    {d.status === 'open' ? (
                      <>
                        <button
                          type="button"
                          onClick={() => onResolveDispute(d.id, 'resolved_artisan')}
                          className="rounded-full bg-[#00738C] px-4 py-2 text-xs font-bold text-white"
                        >
                          Phân bổ cọc cho Nghệ nhân (đã duyệt phác thảo)
                        </button>
                        <button
                          type="button"
                          onClick={() => onResolveDispute(d.id, 'resolved_buyer')}
                          className="rounded-full border border-[#81B0B2] px-4 py-2 text-xs font-bold text-[#132A2E]"
                        >
                          Hoàn tiền cho Người mua
                        </button>
                      </>
                    ) : (
                      <span className="rounded-full bg-[#D6EAD4] px-3 py-1 text-xs font-bold text-[#132A2E]">
                        Đã xử lý giải quyết Escrow
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* 8. REPORTS */}
          {section === 'reports' && (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
              <div className="rounded-2xl border border-[#81B0B2]/35 bg-white p-5">
                <p className="text-xs text-[#496267]">
                  Doanh thu hoa hồng sàn ({platformFeePercent}%)
                </p>
                <p className="tabular-nums mt-1 font-display text-2xl font-extrabold text-[#00738C]">
                  {formatVND(Math.round(totalGmv * (platformFeePercent / 100)))}
                </p>
              </div>
              <div className="rounded-2xl border border-[#81B0B2]/35 bg-white p-5">
                <p className="text-xs text-[#496267]">Doanh thu gói Handy Pro</p>
                <p className="tabular-nums mt-1 font-display text-2xl font-extrabold text-[#132A2E]">
                  19.600.000 ₫
                </p>
              </div>
              <div className="rounded-2xl border border-[#81B0B2]/35 bg-[#EFF2D8] p-5">
                <p className="text-xs text-[#496267]">Tỷ lệ vỡ hỏng sau đóng gói 3 lớp</p>
                <p className="tabular-nums mt-1 font-display text-2xl font-extrabold text-[#97A675]">
                  0,42%
                </p>
              </div>
            </div>
          )}

          {/* 9. SETTINGS & RBAC */}
          {section === 'settings' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const clampedFee = Math.min(10, Math.max(1, Number(platformFee) || 4));
                    const clampedIns = Math.max(0, Number(insuranceFee) || 0);
                    onSavePlatformConfig({
                      platformFeePercent: clampedFee,
                      fragileInsuranceFee: clampedIns,
                    });
                    setConfigSavedMsg(
                      `Đã lưu cấu hình: Phí sàn ${clampedFee}% • Bảo hiểm 3 lớp ${formatVND(clampedIns)}`
                    );
                    window.setTimeout(() => setConfigSavedMsg(''), 3500);
                  }}
                  className="space-y-4 rounded-2xl border border-[#81B0B2]/35 bg-white p-5"
                >
                  <h2 className="font-display text-base font-extrabold text-[#132A2E]">
                    Cấu hình phí sàn &amp; Bảo hiểm dễ vỡ
                  </h2>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#496267]">
                      Tỷ lệ hoa hồng sàn (%)
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={10}
                      step={0.5}
                      value={platformFee}
                      onChange={(e) => setPlatformFee(Number(e.target.value))}
                      className="tabular-nums w-full rounded-xl border border-[#81B0B2]/50 bg-[#FAFAF7] px-3.5 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#496267]">
                      Phí gói vận chuyển &amp; bảo hiểm vỡ hỏng 3 lớp (VNĐ)
                    </label>
                    <input
                      type="number"
                      min={0}
                      step={5000}
                      value={insuranceFee}
                      onChange={(e) => setInsuranceFee(Number(e.target.value))}
                      className="tabular-nums w-full rounded-xl border border-[#81B0B2]/50 bg-[#FAFAF7] px-3.5 py-2 text-sm"
                    />
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <button
                      type="submit"
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#00738C] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#005A6E]"
                    >
                      <Save className="h-3.5 w-3.5" />
                      Lưu cấu hình hệ thống
                    </button>
                    {configSavedMsg && (
                      <span className="text-xs font-semibold text-[#00738C]">{configSavedMsg}</span>
                    )}
                  </div>
                </form>

                <div className="rounded-2xl border border-[#81B0B2]/35 bg-white p-5">
                  <h2 className="font-display text-base font-extrabold text-[#132A2E]">
                    Nhật ký hoạt động (Audit Log — Thời gian thực)
                  </h2>
                  <ul className="mt-3 max-h-64 space-y-2 overflow-y-auto text-xs text-[#496267]">
                    {auditLogs.map((log) => (
                      <li key={log.id} className="rounded-xl bg-[#FAFAF7] p-3">
                        <div className="flex items-center justify-between gap-2">
                          <strong className="text-[#132A2E]">
                            {log.actorName} ({log.actorRole})
                          </strong>
                          <span className="tabular-nums text-[10px] text-[#81B0B2]">
                            {log.timestamp}
                          </span>
                        </div>
                        <p className="mt-1 text-[#496267]">{log.action}</p>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Interactive RBAC Role Permission Matrix */}
              <div className="rounded-2xl border border-[#81B0B2]/35 bg-white p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="font-display text-base font-extrabold text-[#132A2E]">
                      Điều chỉnh Phân quyền chi tiết (RBAC)
                    </h2>
                    <p className="mt-0.5 text-xs text-[#496267]">
                      Bật/tắt quyền truy cập từng phân hệ cho các nhóm nhân sự quản trị. Thay đổi có
                      hiệu lực ngay khi tài khoản tương ứng đăng nhập.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setRbacDraft({ ...DEFAULT_STAFF_PERMISSIONS });
                        onSaveStaffPermissions({ ...DEFAULT_STAFF_PERMISSIONS });
                        setRbacSavedMsg('Đã khôi phục phân quyền mặc định.');
                        window.setTimeout(() => setRbacSavedMsg(''), 3500);
                      }}
                      className="rounded-full border border-[#81B0B2] px-3.5 py-2 text-xs font-bold text-[#496267] hover:bg-[#FAFAF7]"
                    >
                      Khôi phục mặc định
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onSaveStaffPermissions(rbacDraft);
                        setRbacSavedMsg('Đã lưu ma trận phân quyền RBAC!');
                        window.setTimeout(() => setRbacSavedMsg(''), 3500);
                      }}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#00738C] px-4 py-2 text-xs font-bold text-white hover:bg-[#005A6E]"
                    >
                      <Save className="h-3.5 w-3.5" />
                      Lưu phân quyền RBAC
                    </button>
                  </div>
                </div>

                {rbacSavedMsg && (
                  <p className="mt-3 rounded-xl bg-[#D6EAD4] px-3.5 py-2 text-xs font-bold text-[#00738C]">
                    {rbacSavedMsg}
                  </p>
                )}

                <div className="mt-4 space-y-4">
                  {/* Super Admin (Locked 9/9) */}
                  <div className="rounded-xl border border-[#EFF2D8] bg-[#FAFAF7] p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="text-xs font-extrabold text-[#132A2E]">
                          Quản trị viên cấp cao (Super Admin)
                        </p>
                        <p className="text-[11px] text-[#496267]">
                          admin@handy.vn • Toàn quyền vận hành hệ thống
                        </p>
                      </div>
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#D6EAD4] px-3 py-1 text-[10px] font-bold text-[#00738C]">
                        <Lock className="h-3 w-3" />
                        Toàn quyền 9/9 (Cố định)
                      </span>
                    </div>
                  </div>

                  {/* Editable Staff Roles */}
                  {(
                    [
                      {
                        role: 'kyc_moderator' as EditableStaffRole,
                        title: 'Kiểm duyệt viên KYC & ESG',
                        email: 'kyc@handy.vn',
                        desc: 'Phụ trách duyệt hồ sơ nghệ nhân, tác phẩm & Nhãn Xanh ESG',
                      },
                      {
                        role: 'cskh_arbitrator' as EditableStaffRole,
                        title: 'CSKH & Hỗ trợ 24/7',
                        email: 'cskh@handy.vn',
                        desc: 'Phụ trách giám định bảo hiểm vỡ hỏng 100% & xử lý tranh chấp',
                      },
                    ] as const
                  ).map((staff) => {
                    const activeList = rbacDraft[staff.role];
                    const togglePerm = (secId: AdminSectionId) => {
                      setRbacDraft((prev) => {
                        const curr = prev[staff.role];
                        const exists = curr.includes(secId);
                        const next = exists
                          ? curr.filter((x) => x !== secId)
                          : [...curr, secId];
                        return {
                          ...prev,
                          [staff.role]: next.length > 0 ? next : ['dashboard'],
                        };
                      });
                    };

                    return (
                      <div
                        key={staff.role}
                        className="rounded-xl border border-[#81B0B2]/35 bg-[#FAFAF7] p-4"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <p className="text-xs font-extrabold text-[#132A2E]">{staff.title}</p>
                            <p className="text-[11px] text-[#496267]">
                              {staff.email} • {staff.desc}
                            </p>
                          </div>
                          <span className="rounded-full bg-[#EFF2D8] px-3 py-1 text-[11px] font-bold text-[#00738C]">
                            Đang mở: {activeList.length}/{ALL_ADMIN_SECTIONS.length} phân hệ
                          </span>
                        </div>

                        <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                          {MENU_ITEMS.map((m) => {
                            const checked = activeList.includes(m.id);
                            return (
                              <label
                                key={`${staff.role}-${m.id}`}
                                className={`flex cursor-pointer items-center gap-2.5 rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                                  checked
                                    ? 'border-[#00738C] bg-white text-[#132A2E]'
                                    : 'border-[#EFF2D8] bg-white/60 text-[#496267]'
                                }`}
                              >
                                <input
                                  type="checkbox"
                                  checked={checked}
                                  onChange={() => togglePerm(m.id)}
                                  className="h-4 w-4 rounded accent-[#00738C]"
                                />
                                <span className="truncate">{m.label}</span>
                              </label>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Admin Personal Profile Edit Modal */}
      {profileModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
          onClick={() => setProfileModalOpen(false)}
        >
          <form
            onSubmit={handleSaveAdminProfile}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md space-y-4 rounded-3xl bg-white p-6 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-display text-lg font-extrabold text-[#132A2E]">
                  Thông tin cá nhân Quản trị viên
                </h2>
                <p className="text-xs text-[#496267]">Vai trò: {currentUser.roleLabel}</p>
              </div>
              <button
                type="button"
                onClick={() => setProfileModalOpen(false)}
                className="rounded-full p-1 text-[#496267] hover:bg-[#EFF2D8]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex items-center gap-4 rounded-2xl border border-[#81B0B2]/35 bg-[#FAFAF7] p-4">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#00738C] font-display text-2xl font-extrabold text-white ring-4 ring-white shadow-xs">
                {adminAvatar ? (
                  <img src={adminAvatar} alt={adminName} className="h-full w-full object-cover" />
                ) : (
                  (adminName || currentUser.name).charAt(0).toUpperCase()
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold text-[#132A2E]">Ảnh đại diện</p>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#00738C] bg-white px-3.5 py-1.5 text-xs font-bold text-[#00738C] hover:bg-[#EFF2D8]">
                    <Camera className="h-3.5 w-3.5" />
                    Tải ảnh lên
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handleAdminAvatarUpload}
                    />
                  </label>
                  {adminAvatar && (
                    <button
                      type="button"
                      onClick={() => setAdminAvatar(undefined)}
                      className="inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-xs font-semibold text-[#C2410C] hover:bg-[#FFF7ED]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Xóa ảnh
                    </button>
                  )}
                </div>
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-[#496267]">Họ và tên</label>
              <input
                required
                type="text"
                value={adminName}
                onChange={(e) => setAdminName(e.target.value)}
                className="w-full rounded-xl border border-[#81B0B2]/50 bg-[#FAFAF7] px-3.5 py-2.5 text-sm text-[#132A2E] focus:border-[#00738C] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-[#496267]">
                Email công việc
              </label>
              <input
                required
                type="email"
                value={adminEmail}
                onChange={(e) => setAdminEmail(e.target.value)}
                className="w-full rounded-xl border border-[#81B0B2]/50 bg-[#FAFAF7] px-3.5 py-2.5 text-sm text-[#132A2E] focus:border-[#00738C] focus:bg-white focus:outline-none"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setProfileModalOpen(false)}
                className="rounded-full border border-[#81B0B2] px-5 py-2.5 text-xs font-semibold text-[#132A2E]"
              >
                Hủy
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#00738C] px-6 py-2.5 text-xs font-bold text-white hover:bg-[#005A6E]"
              >
                <Save className="h-3.5 w-3.5" />
                Lưu thay đổi
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
