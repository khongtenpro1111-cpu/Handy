import { AdminSectionId, AuthUser } from '../types';

export const ALL_ADMIN_SECTIONS: AdminSectionId[] = [
  'dashboard',
  'kyc',
  'products',
  'escrow',
  'claims',
  'esg',
  'disputes',
  'reports',
  'settings',
];

export const HANDY_ACCOUNTS: AuthUser[] = [
  {
    id: 'acc-buyer',
    name: 'Nguyễn Thảo Linh',
    email: 'buyer@handy.vn',
    password: '123456',
    role: 'buyer',
    roleLabel: 'Người mua',
    description: 'Mua sắm, đặt làm riêng 3D, thanh toán Escrow, đánh giá nghệ nhân.',
    allowedPortals: ['buyer'],
    allowedAdminSections: [],
  },
  {
    id: 'acc-seller',
    name: 'Nguyễn Minh Khuê',
    email: 'artisan@handy.vn',
    password: '123456',
    role: 'seller',
    roleLabel: 'Nghệ nhân / Người bán',
    description: 'Quản lý xưởng Gốm Ven Sông, đăng tác phẩm, lịch chế tác & rút tiền Escrow.',
    allowedPortals: ['buyer', 'seller'],
    allowedAdminSections: [],
  },
  {
    id: 'acc-super-admin',
    name: 'Trần Quốc Minh',
    email: 'admin@handy.vn',
    password: 'admin123',
    role: 'super_admin',
    roleLabel: 'Quản trị viên cấp cao',
    description: 'Toàn quyền 9/9 mục Cổng Quản trị, đối soát Escrow, cấu hình phí & Audit Log.',
    allowedPortals: ['buyer', 'admin'],
    allowedAdminSections: ALL_ADMIN_SECTIONS,
  },
  {
    id: 'acc-kyc-mod',
    name: 'Lê Hồng Nhung',
    email: 'kyc@handy.vn',
    password: 'kyc123',
    role: 'kyc_moderator',
    roleLabel: 'Kiểm duyệt viên KYC & ESG',
    description: 'Duyệt hồ sơ KYC nghệ nhân, kiểm duyệt sản phẩm và cấp Nhãn Xanh ESG.',
    allowedPortals: ['buyer', 'admin'],
    allowedAdminSections: ['dashboard', 'kyc', 'products', 'esg'],
  },
  {
    id: 'acc-cskh',
    name: 'Phạm Gia Bảo',
    email: 'cskh@handy.vn',
    password: 'cskh123',
    role: 'cskh_arbitrator',
    roleLabel: 'CSKH & Trọng tài 24/7',
    description: 'Giám định hồ sơ bảo hiểm vỡ hỏng 100% và phân xử tranh chấp Escrow.',
    allowedPortals: ['buyer', 'admin'],
    allowedAdminSections: ['dashboard', 'claims', 'disputes'],
  },
];

export const authenticateAccount = (email: string, password: string): AuthUser | null => {
  const normalized = email.trim().toLowerCase();
  return (
    HANDY_ACCOUNTS.find(
      (acc) => acc.email.toLowerCase() === normalized && acc.password === password
    ) ?? null
  );
};
