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
    ownedArtisanId: 'art-minh-khue',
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
    roleLabel: 'CSKH & Hỗ trợ 24/7',
    description: 'Giám định hồ sơ bảo hiểm vỡ hỏng 100% và phân xử tranh chấp Escrow.',
    allowedPortals: ['buyer', 'admin'],
    allowedAdminSections: ['dashboard', 'claims', 'disputes'],
  },
];

const REGISTERED_ACCOUNTS_KEY = 'handy-registered-accounts';

export function getRegisteredAccounts(): AuthUser[] {
  try {
    const raw = localStorage.getItem(REGISTERED_ACCOUNTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as AuthUser[]) : [];
  } catch {
    return [];
  }
}

export function registerBuyerAccount(input: {
  name: string;
  email: string;
  password: string;
}): { user?: AuthUser; error?: string } {
  const normalized = input.email.trim().toLowerCase();
  const existing = [...HANDY_ACCOUNTS, ...getRegisteredAccounts()].find(
    (acc) => acc.email.toLowerCase() === normalized
  );
  if (existing) {
    return { error: 'Email này đã được đăng ký. Vui lòng đăng nhập hoặc dùng email khác.' };
  }

  const newUser: AuthUser = {
    id: `acc-user-${Date.now()}`,
    name: input.name.trim(),
    email: normalized,
    password: input.password,
    role: 'buyer',
    roleLabel: 'Người mua',
    description: 'Tài khoản thành viên Handy.',
    allowedPortals: ['buyer'],
    allowedAdminSections: [],
  };

  try {
    const next = [...getRegisteredAccounts(), newUser];
    localStorage.setItem(REGISTERED_ACCOUNTS_KEY, JSON.stringify(next));
  } catch {
    // ignore storage errors
  }

  return { user: newUser };
}

export type EditableStaffRole = 'kyc_moderator' | 'cskh_arbitrator';

const RBAC_OVERRIDES_KEY = 'handy-rbac-overrides';

export const DEFAULT_STAFF_PERMISSIONS: Record<EditableStaffRole, AdminSectionId[]> = {
  kyc_moderator: ['dashboard', 'kyc', 'products', 'esg'],
  cskh_arbitrator: ['dashboard', 'claims', 'disputes'],
};

export function getStaffPermissions(): Record<EditableStaffRole, AdminSectionId[]> {
  try {
    const raw = localStorage.getItem(RBAC_OVERRIDES_KEY);
    if (!raw) return { ...DEFAULT_STAFF_PERMISSIONS };
    const parsed = JSON.parse(raw) as Partial<Record<EditableStaffRole, AdminSectionId[]>>;
    return {
      kyc_moderator: Array.isArray(parsed.kyc_moderator)
        ? parsed.kyc_moderator
        : DEFAULT_STAFF_PERMISSIONS.kyc_moderator,
      cskh_arbitrator: Array.isArray(parsed.cskh_arbitrator)
        ? parsed.cskh_arbitrator
        : DEFAULT_STAFF_PERMISSIONS.cskh_arbitrator,
    };
  } catch {
    return { ...DEFAULT_STAFF_PERMISSIONS };
  }
}

export function saveStaffPermissions(
  perms: Record<EditableStaffRole, AdminSectionId[]>
): void {
  try {
    localStorage.setItem(RBAC_OVERRIDES_KEY, JSON.stringify(perms));
  } catch {
    // ignore storage errors
  }
}

export function applyStaffPermissions(user: AuthUser): AuthUser {
  if (user.role === 'kyc_moderator' || user.role === 'cskh_arbitrator') {
    const perms = getStaffPermissions();
    return {
      ...user,
      allowedAdminSections: perms[user.role],
    };
  }
  return user;
}

export const authenticateAccount = (email: string, password: string): AuthUser | null => {
  const normalized = email.trim().toLowerCase();
  const allAccounts = [...HANDY_ACCOUNTS, ...getRegisteredAccounts()];
  const found =
    allAccounts.find(
      (acc) => acc.email.toLowerCase() === normalized && acc.password === password
    ) ?? null;
  return found ? applyStaffPermissions(found) : null;
};
