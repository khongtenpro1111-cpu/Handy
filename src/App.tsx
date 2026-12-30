import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, Lock } from 'lucide-react';
import {
  ARTISANS,
  INITIAL_CLAIMS,
  INITIAL_DISPUTES,
  INITIAL_ESG_AUDITS,
  INITIAL_KYC,
  INITIAL_ORDERS,
  INITIAL_PRODUCTS,
} from './data/mockData';
import {
  applyStaffPermissions,
  EditableStaffRole,
  getRegisteredAccounts,
  getStaffPermissions,
  HANDY_ACCOUNTS,
  saveStaffPermissions,
} from './data/authAccounts';
import {
  deleteDocument,
  isFirebaseConfigured,
  seedCollectionIfEmpty,
  subscribeCollection,
  subscribeUserProfile,
  upsertDocument,
  upsertUserProfile,
} from './lib/firebase';
import {
  AdminSectionId,
  Artisan,
  AuditLogEntry,
  AuthUser,
  BuyerPage,
  CartItem,
  CraftCategoryId,
  CustomSpec,
  DisputeTicket,
  EsgAuditItem,
  FragileClaim,
  KycApplication,
  Order,
  Product,
  UserRole,
  WithdrawalRequest,
} from './types';
import { Navbar, ThemePreference } from './components/Navbar';
import { Footer } from './components/Footer';
import { AuthModal } from './components/AuthModal';
import { HomePage } from './pages/HomePage';
import { ExplorePage } from './pages/ExplorePage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { CustomStudioPage } from './pages/CustomStudioPage';
import { ArtisanStorefrontPage } from './pages/ArtisanStorefrontPage';
import { CartCheckoutPage } from './pages/CartCheckoutPage';
import { PoliciesPage } from './pages/PoliciesPage';
import { BuyerAccountPage } from './pages/BuyerAccountPage';
import { SellerCenterPage } from './pages/SellerCenterPage';
import { AdminPortalPage } from './pages/AdminPortalPage';

function loadSavedProfile(user: AuthUser): AuthUser {
  try {
    const raw = localStorage.getItem(`handy-profile-${user.id}`);
    if (!raw) return user;
    const saved = JSON.parse(raw) as Partial<AuthUser>;
    return { ...user, ...saved };
  } catch {
    return user;
  }
}

function loadUserStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

const DEFAULT_BUYER_CART: CartItem[] = [
  {
    id: 'cart-init-1',
    product: INITIAL_PRODUCTS[0],
    quantity: 1,
    orderType: 'custom',
    customSpec: {
      shape: 'vase',
      colorName: 'Men Ngọc Lam',
      colorHex: '#00738C',
      finish: 'gloss',
      engravingText: 'An Yên 2026',
      note: 'Đóng hộp quà tặng kèm thiệp giấy hạt giống',
    },
  },
];

export function App() {
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(() => {
    try {
      const savedId = localStorage.getItem('handy-active-user-id');
      if (savedId === '__logged_out__') return null;
      const allAccounts = [...HANDY_ACCOUNTS, ...getRegisteredAccounts()];
      const found = allAccounts.find((a) => a.id === savedId) ?? HANDY_ACCOUNTS[0];
      return applyStaffPermissions(loadSavedProfile(found));
    } catch {
      return HANDY_ACCOUNTS[0];
    }
  });

  const parseHashRoute = (user: AuthUser | null) => {
    const raw = (typeof window !== 'undefined' ? window.location.hash : '#home').replace(/^#/, '');
    if (raw === 'seller') {
      return {
        role: (user?.allowedPortals.includes('seller') ? 'seller' : 'buyer') as UserRole,
        buyerPage: 'home' as BuyerPage,
        activeProductId: INITIAL_PRODUCTS[0].id,
        activeArtisanId: ARTISANS[0].id,
      };
    }
    if (raw === 'admin') {
      return {
        role: (user?.allowedPortals.includes('admin') ? 'admin' : 'buyer') as UserRole,
        buyerPage: 'home' as BuyerPage,
        activeProductId: INITIAL_PRODUCTS[0].id,
        activeArtisanId: ARTISANS[0].id,
      };
    }
    if (raw.startsWith('product/')) {
      return {
        role: 'buyer' as UserRole,
        buyerPage: 'product' as BuyerPage,
        activeProductId: raw.slice('product/'.length) || INITIAL_PRODUCTS[0].id,
        activeArtisanId: ARTISANS[0].id,
      };
    }
    if (raw.startsWith('artisan/')) {
      return {
        role: 'buyer' as UserRole,
        buyerPage: 'artisan' as BuyerPage,
        activeProductId: INITIAL_PRODUCTS[0].id,
        activeArtisanId: raw.slice('artisan/'.length) || ARTISANS[0].id,
      };
    }
    const validPages: BuyerPage[] = [
      'home',
      'explore',
      'product',
      'custom-studio',
      'artisan',
      'cart',
      'policies',
      'account',
    ];
    const page = validPages.includes(raw as BuyerPage) ? (raw as BuyerPage) : 'home';
    return {
      role: 'buyer' as UserRole,
      buyerPage: page,
      activeProductId: INITIAL_PRODUCTS[0].id,
      activeArtisanId: ARTISANS[0].id,
    };
  };

  const initialRoute = useMemo(() => parseHashRoute(currentUser), []);
  const [role, setRole] = useState<UserRole>(initialRoute.role);
  const [buyerPage, setBuyerPage] = useState<BuyerPage>(initialRoute.buyerPage);
  const [theme, setTheme] = useState<ThemePreference>(() => {
    try {
      const saved = localStorage.getItem('handy-theme');
      if (saved === 'light' || saved === 'dark' || saved === 'system') return saved;
    } catch {
      // ignore storage errors
    }
    return 'system';
  });

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const applyTheme = () => {
      const resolved =
        theme === 'dark' || (theme === 'system' && mediaQuery.matches) ? 'dark' : 'light';
      document.documentElement.dataset.theme = resolved;
      document.documentElement.style.colorScheme = resolved;
    };

    applyTheme();
    try {
      localStorage.setItem('handy-theme', theme);
    } catch {
      // ignore storage errors
    }

    mediaQuery.addEventListener('change', applyTheme);
    return () => mediaQuery.removeEventListener('change', applyTheme);
  }, [theme]);

  // Shared live state across Buyer, Seller, and Admin portals
  const [artisans, setArtisans] = useState<Artisan[]>(() => {
    try {
      const raw = localStorage.getItem('handy-artisans');
      if (raw) {
        const parsed = JSON.parse(raw) as Artisan[];
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore
    }
    return ARTISANS;
  });
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [orders, setOrders] = useState<Order[]>(INITIAL_ORDERS);
  const [kycList, setKycList] = useState<KycApplication[]>(INITIAL_KYC);
  const [claims, setClaims] = useState<FragileClaim[]>(INITIAL_CLAIMS);
  const [esgAudits, setEsgAudits] = useState<EsgAuditItem[]>(INITIAL_ESG_AUDITS);
  const [disputes, setDisputes] = useState<DisputeTicket[]>(INITIAL_DISPUTES);
  const [withdrawals, setWithdrawals] = useState<WithdrawalRequest[]>(() => {
    try {
      const raw = localStorage.getItem('handy-withdrawals');
      if (raw) {
        const parsed = JSON.parse(raw) as WithdrawalRequest[];
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore
    }
    return [];
  });
  const [platformConfig, setPlatformConfig] = useState<{
    platformFeePercent: number;
    fragileInsuranceFee: number;
  }>(() => {
    try {
      const raw = localStorage.getItem('handy-platform-config');
      if (raw) {
        const parsed = JSON.parse(raw) as {
          platformFeePercent?: number;
          fragileInsuranceFee?: number;
        };
        if (
          typeof parsed.platformFeePercent === 'number' &&
          typeof parsed.fragileInsuranceFee === 'number'
        ) {
          return {
            platformFeePercent: parsed.platformFeePercent,
            fragileInsuranceFee: parsed.fragileInsuranceFee,
          };
        }
      }
    } catch {
      // ignore
    }
    return { platformFeePercent: 4, fragileInsuranceFee: 35000 };
  });

  // Buyer UI state
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategories, setSelectedCategories] = useState<CraftCategoryId[]>([]);
  const [activeProductId, setActiveProductId] = useState<string>(initialRoute.activeProductId);
  const [activeArtisanId, setActiveArtisanId] = useState<string>(initialRoute.activeArtisanId);
  const [wishlist, setWishlist] = useState<string[]>(() => {
    if (!currentUser) return [];
    const fallback = currentUser.id === 'acc-buyer' ? ['prd-01', 'prd-04'] : [];
    return loadUserStorage<string[]>(`handy-wishlist-${currentUser.id}`, fallback);
  });
  const [cart, setCart] = useState<CartItem[]>(() => {
    if (!currentUser) return [];
    const fallback = currentUser.id === 'acc-buyer' ? DEFAULT_BUYER_CART : [];
    return loadUserStorage<CartItem[]>(`handy-cart-${currentUser.id}`, fallback);
  });

  // Switch cart & wishlist cleanly whenever the active account changes
  const prevUserIdRef = useRef<string | null>(currentUser?.id ?? null);
  useEffect(() => {
    const nextId = currentUser?.id ?? null;
    if (prevUserIdRef.current === nextId) return;
    prevUserIdRef.current = nextId;
    if (!nextId) {
      setWishlist([]);
      setCart([]);
      return;
    }
    const wlFallback = nextId === 'acc-buyer' ? ['prd-01', 'prd-04'] : [];
    const cartFallback = nextId === 'acc-buyer' ? DEFAULT_BUYER_CART : [];
    setWishlist(loadUserStorage<string[]>(`handy-wishlist-${nextId}`, wlFallback));
    setCart(loadUserStorage<CartItem[]>(`handy-cart-${nextId}`, cartFallback));
  }, [currentUser?.id]);

  // Persist current user's own cart & wishlist
  useEffect(() => {
    if (!currentUser) return;
    try {
      localStorage.setItem(`handy-wishlist-${currentUser.id}`, JSON.stringify(wishlist));
    } catch {
      // ignore storage errors
    }
  }, [wishlist, currentUser?.id]);

  useEffect(() => {
    if (!currentUser) return;
    try {
      localStorage.setItem(`handy-cart-${currentUser.id}`, JSON.stringify(cart));
    } catch {
      // ignore storage errors
    }
  }, [cart, currentUser?.id]);

  const [authModalMode, setAuthModalMode] = useState<'login' | 'kyc' | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [canGoBack, setCanGoBack] = useState<boolean>(false);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([
    {
      id: 'log-init-1',
      timestamp: '28/12/2026 • 09:00',
      actorName: 'Trần Quốc Minh',
      actorRole: 'Quản trị viên cấp cao',
      action: 'Khởi tạo cấu hình phân quyền RBAC 3 cấp và quỹ đối soát Escrow 48h.',
    },
    {
      id: 'log-init-2',
      timestamp: '28/12/2026 • 10:15',
      actorName: 'Lê Hồng Nhung',
      actorRole: 'Kiểm duyệt viên KYC & ESG',
      action: 'Cấp Nhãn Xanh ESG (SDG 8 & 12) cho Hộp Quà Tặng Doanh Nghiệp Xanh.',
    },
  ]);
  const historyIndexRef = useRef<number>(0);

  const appendAuditLog = (action: string) => {
    const now = new Date();
    const ts = `${String(now.getDate()).padStart(2, '0')}/${String(now.getMonth() + 1).padStart(2, '0')}/${now.getFullYear()} • ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    const entry: AuditLogEntry = {
      id: `log-${Date.now()}`,
      timestamp: ts,
      actorName: currentUser?.name ?? 'Hệ thống',
      actorRole: currentUser?.roleLabel ?? 'Tự động',
      action,
    };
    setAuditLogs((prev) => [entry, ...prev]);
    void upsertDocument('auditLogs', entry);
  };

  const handleUpdateArtisan = (updated: Artisan) => {
    setArtisans((prev) => {
      const next = prev.map((a) => (a.id === updated.id ? updated : a));
      try {
        localStorage.setItem('handy-artisans', JSON.stringify(next));
      } catch {
        // ignore storage quota
      }
      return next;
    });
    void upsertDocument('artisans', updated);
    notify(`Đã cập nhật hồ sơ gian hàng "${updated.studioName}".`);
  };

  // Real-time Cloud Firestore synchronization across devices (active when VITE_FIREBASE_* is set)
  useEffect(() => {
    if (!isFirebaseConfigured) return;

    void seedCollectionIfEmpty('artisans', ARTISANS);
    void seedCollectionIfEmpty('products', INITIAL_PRODUCTS);
    void seedCollectionIfEmpty('orders', INITIAL_ORDERS);
    void seedCollectionIfEmpty('kyc', INITIAL_KYC);
    void seedCollectionIfEmpty('claims', INITIAL_CLAIMS);
    void seedCollectionIfEmpty('esgAudits', INITIAL_ESG_AUDITS);
    void seedCollectionIfEmpty('disputes', INITIAL_DISPUTES);

    const unsubs = [
      subscribeCollection<Artisan>('artisans', (list) => setArtisans(list)),
      subscribeCollection<Product>('products', (list) =>
        setProducts(
          list.map((item) => {
            const def = INITIAL_PRODUCTS.find((p) => p.id === item.id);
            return def ? { ...item, shape3D: def.shape3D } : item;
          })
        )
      ),
      subscribeCollection<Order>('orders', (list) => setOrders(list)),
      subscribeCollection<KycApplication>('kyc', (list) => setKycList(list)),
      subscribeCollection<FragileClaim>('claims', (list) => setClaims(list)),
      subscribeCollection<EsgAuditItem>('esgAudits', (list) => setEsgAudits(list)),
      subscribeCollection<DisputeTicket>('disputes', (list) => setDisputes(list)),
      subscribeCollection<AuditLogEntry>('auditLogs', (list) => setAuditLogs(list)),
      subscribeCollection<WithdrawalRequest>('withdrawals', (list) => {
        setWithdrawals(list);
        try {
          localStorage.setItem('handy-withdrawals', JSON.stringify(list));
        } catch {
          // ignore
        }
      }),
    ];

    return () => {
      unsubs.forEach((u) => u());
    };
  }, []);

  useEffect(() => {
    if (!isFirebaseConfigured || !currentUser) return;
    return subscribeUserProfile(currentUser.id, (remote) => {
      setCurrentUser((prev) =>
        prev
          ? {
              ...prev,
              name: remote.name ?? prev.name,
              email: remote.email ?? prev.email,
              avatar: remote.avatar ?? prev.avatar,
            }
          : prev
      );
    });
  }, [currentUser?.id]);

  const canAccessPortal = (targetRole: UserRole, user: AuthUser | null = currentUser) => {
    if (targetRole === 'buyer') return true;
    return user?.allowedPortals.includes(targetRole) ?? false;
  };

  type NavSnapshot = {
    role: UserRole;
    buyerPage: BuyerPage;
    activeProductId: string;
    activeArtisanId: string;
    idx: number;
  };

  const buildHash = (nextRole: UserRole, nextPage: BuyerPage, prodId: string, artId: string) => {
    if (nextRole !== 'buyer') return `#${nextRole}`;
    if (nextPage === 'product') return `#product/${prodId}`;
    if (nextPage === 'artisan') return `#artisan/${artId}`;
    return `#${nextPage}`;
  };

  useEffect(() => {
    const initialState: NavSnapshot = {
      role: initialRoute.role,
      buyerPage: initialRoute.buyerPage,
      activeProductId: initialRoute.activeProductId,
      activeArtisanId: initialRoute.activeArtisanId,
      idx: 0,
    };
    const initialHash = buildHash(
      initialRoute.role,
      initialRoute.buyerPage,
      initialRoute.activeProductId,
      initialRoute.activeArtisanId
    );
    window.history.replaceState(initialState, '', initialHash);

    const handlePopState = (event: PopStateEvent) => {
      const st = event.state as NavSnapshot | null;
      if (!st) return;
      setRole(st.role);
      setBuyerPage(st.buyerPage);
      setActiveProductId(st.activeProductId);
      setActiveArtisanId(st.activeArtisanId);
      historyIndexRef.current = st.idx ?? 0;
      setCanGoBack((st.idx ?? 0) > 0);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const pushNavigation = (
    nextRole: UserRole,
    nextPage: BuyerPage,
    nextProdId = activeProductId,
    nextArtId = activeArtisanId,
    userOverride?: AuthUser | null
  ) => {
    const effectiveUser = userOverride !== undefined ? userOverride : currentUser;
    if (!canAccessPortal(nextRole, effectiveUser)) {
      notify(
        nextRole === 'admin'
          ? 'Bạn không có quyền vào Cổng Quản trị. Vui lòng đăng nhập tài khoản Ban quản trị.'
          : 'Bạn không có quyền vào Kênh Người bán. Vui lòng đăng nhập tài khoản Nghệ nhân.'
      );
      setAuthModalMode('login');
      return;
    }

    const nextIdx = historyIndexRef.current + 1;
    historyIndexRef.current = nextIdx;
    const snapshot: NavSnapshot = {
      role: nextRole,
      buyerPage: nextPage,
      activeProductId: nextProdId,
      activeArtisanId: nextArtId,
      idx: nextIdx,
    };
    window.history.pushState(snapshot, '', buildHash(nextRole, nextPage, nextProdId, nextArtId));
    setCanGoBack(true);
    setRole(nextRole);
    setBuyerPage(nextPage);
    setActiveProductId(nextProdId);
    setActiveArtisanId(nextArtId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleGoBack = () => {
    if (canGoBack) {
      window.history.back();
    } else {
      pushNavigation('buyer', 'home');
    }
  };

  const notify = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 3400);
  };

  const navigateBuyer = (page: BuyerPage) => {
    pushNavigation('buyer', page);
  };

  const handleToggleWishlist = (id: string) => {
    setWishlist((prev) => {
      const exists = prev.includes(id);
      notify(exists ? 'Đã bỏ khỏi danh sách yêu thích' : 'Đã lưu tác phẩm vào mục yêu thích');
      return exists ? prev.filter((x) => x !== id) : [...prev, id];
    });
  };

  const handleSelectProduct = (product: Product) => {
    pushNavigation('buyer', 'product', product.id, activeArtisanId);
  };

  const handleSelectCategory = (cat: CraftCategoryId) => {
    setSelectedCategories([cat]);
    pushNavigation('buyer', 'explore');
  };

  const handleSelectArtisan = (artisanId: string) => {
    pushNavigation('buyer', 'artisan', activeProductId, artisanId);
  };

  const handleAddToCart = (
    product: Product,
    orderType: 'ready' | 'custom',
    customSpec?: CustomSpec,
    goCheckout = false
  ) => {
    setCart((prev) => [
      ...prev,
      {
        id: `cart-${Date.now()}`,
        product,
        quantity: 1,
        orderType,
        customSpec,
      },
    ]);
    notify(
      orderType === 'custom'
        ? `Đã thêm đơn đặt Custom "${product.name}" vào giỏ hàng`
        : `Đã thêm "${product.name}" vào giỏ hàng`
    );
    if (goCheckout) {
      navigateBuyer('cart');
    }
  };

  const handleUpdateQty = (id: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.id === id ? { ...item, quantity: Math.max(0, item.quantity + delta) } : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveCartItem = (id: string) => {
    setCart((prev) => prev.filter((i) => i.id !== id));
  };

  const handlePlaceOrder = (payload: {
    buyerName: string;
    phone: string;
    address: string;
    carrier: 'GHN' | 'GHTK' | 'Viettel Post';
    fragileInsurance: boolean;
    paymentMethod: string;
  }): Order => {
    const first = cart[0];
    const subtotal = cart.reduce((sum, i) => sum + i.product.price * i.quantity, 0);
    const total =
      subtotal + 32000 + (payload.fragileInsurance ? platformConfig.fragileInsuranceFee : 0);
    const hasCustom = cart.some((i) => i.orderType === 'custom');
    const isCod = payload.paymentMethod === 'COD';
    const deposit = isCod ? (hasCustom ? Math.round(total * 0.5) : 0) : hasCustom ? Math.round(total * 0.5) : total;
    const artisan = artisans.find((a) => a.id === first.product.artisanId) ?? artisans[0];

    const now = new Date();
    const pad = (n: number) => String(n).padStart(2, '0');
    const createdAt = `${pad(now.getHours())}:${pad(now.getMinutes())} • ${pad(now.getDate())}/${pad(now.getMonth() + 1)}/${now.getFullYear()}`;
    const deadline = new Date(now.getTime() + (hasCustom ? 6 : 3) * 24 * 60 * 60 * 1000);
    const deadlineDate = `${pad(deadline.getDate())}/${pad(deadline.getMonth() + 1)}/${deadline.getFullYear()}`;

    const newOrder: Order = {
      id: `HDY-${pad(now.getMonth() + 1)}${pad(now.getDate())}-${Math.floor(1000 + Math.random() * 8999)}`,
      createdAt,
      buyerId: currentUser?.id,
      buyerName: payload.buyerName,
      artisanId: artisan.id,
      artisanName: artisan.studioName,
      productName:
        cart.length > 1
          ? `${first.product.name} (+${cart.length - 1} tác phẩm)`
          : first.product.name,
      productImage: first.product.images[0],
      orderType: hasCustom ? 'custom' : 'ready',
      customNote: first.customSpec
        ? `${first.customSpec.colorName}${first.customSpec.engravingText ? ` • Khắc: "${first.customSpec.engravingText}"` : ''}`
        : undefined,
      totalAmount: total,
      escrowHeldAmount: deposit,
      depositPaid: deposit,
      fragileInsurance: payload.fragileInsurance,
      carrier: payload.carrier,
      status: 'pending',
      deadlineDate,
      packagingVerified: false,
    };

    setOrders((prev) => [newOrder, ...prev]);
    void upsertDocument('orders', newOrder);
    setCart([]);
    notify(`Đơn hàng ${newOrder.id} đã nạp tiền an toàn vào Quỹ Escrow`);
    return newOrder;
  };

  const handleConfirmReceived = (orderId: string) => {
    setOrders((prev) =>
      prev.map((o) => {
        if (o.id !== orderId) return o;
        const updated: Order = {
          ...o,
          status: 'completed',
          escrowHeldAmount: 0,
          escrowCountdownHours: undefined,
        };
        void upsertDocument('orders', updated);
        return updated;
      })
    );
    notify(`Đã xác nhận đồng kiểm đơn ${orderId} và giải ngân Escrow cho nghệ nhân.`);
  };

  const handleSubmitFragileClaim = (order: Order, reason: string) => {
    const now = new Date();
    const pad = (n: number) => String(n).padStart(2, '0');
    const submittedAt = `${pad(now.getHours())}:${pad(now.getMinutes())} • ${pad(now.getDate())}/${pad(now.getMonth() + 1)}/${now.getFullYear()}`;
    const newClaim: FragileClaim = {
      id: `CLM-${Math.floor(210 + Math.random() * 700)}`,
      orderId: order.id,
      productName: order.productName,
      artisanName: order.artisanName,
      buyerName: order.buyerName,
      claimAmount: order.totalAmount,
      reason,
      buyerEvidence: 'Video mở hộp đồng kiểm (đã tải lên hệ thống)',
      sellerPackingVideo: order.packagingVerified
        ? 'Video đóng gói 3 lớp đã xác thực từ xưởng'
        : 'Chưa có video đóng gói 3 lớp từ xưởng',
      submittedAt,
      status: 'pending',
    };
    setClaims((prev) => [newClaim, ...prev]);
    void upsertDocument('claims', newClaim);

    // Also create a linked Escrow dispute ticket in Admin Section 7 if Escrow is held
    if (order.escrowHeldAmount > 0) {
      const newDispute: DisputeTicket = {
        id: `DSP-${Math.floor(210 + Math.random() * 700)}`,
        orderId: order.id,
        parties: `${order.buyerName} ↔ ${order.artisanName}`,
        issue: `Khiếu nại đồng kiểm 48h (${newClaim.id}): ${reason}`,
        escrowAmount: order.escrowHeldAmount,
        lastUpdate: submittedAt,
        status: 'open',
      };
      setDisputes((prev) => [newDispute, ...prev]);
      void upsertDocument('disputes', newDispute);
    }

    setOrders((prev) =>
      prev.map((o) => {
        if (o.id !== order.id) return o;
        const updated: Order = { ...o, status: 'disputed' };
        void upsertDocument('orders', updated);
        return updated;
      })
    );
    appendAuditLog(
      `Người mua ${order.buyerName} gửi hồ sơ bảo hiểm/tranh chấp ${newClaim.id} cho đơn ${order.id}`
    );
    notify(`Đã gửi hồ sơ bảo hiểm ${newClaim.id} — Escrow tạm giữ chờ Admin giám định.`);
  };

  const activeProduct = useMemo(
    () => products.find((p) => p.id === activeProductId) ?? products[0],
    [products, activeProductId]
  );

  const activeArtisan = useMemo(
    () => artisans.find((a) => a.id === activeArtisanId) ?? artisans[0],
    [artisans, activeArtisanId]
  );

  const productArtisan = useMemo(
    () => artisans.find((a) => a.id === activeProduct.artisanId) ?? artisans[0],
    [artisans, activeProduct]
  );

  const sellerOwnArtisan = useMemo(
    () =>
      artisans.find((a) => a.id === currentUser?.ownedArtisanId) ?? artisans[0],
    [artisans, currentUser?.ownedArtisanId]
  );

  const myBuyerOrders = useMemo(() => {
    if (!currentUser) return [];
    return orders.filter(
      (o) =>
        (o.buyerId && o.buyerId === currentUser.id) ||
        (!o.buyerId &&
          o.buyerName.trim().toLowerCase() === currentUser.name.trim().toLowerCase())
    );
  }, [orders, currentUser]);

  const myNotificationOrders = useMemo(() => {
    if (!currentUser) return [];
    if (currentUser.ownedArtisanId) {
      return orders.filter(
        (o) =>
          o.artisanId === currentUser.ownedArtisanId ||
          (o.buyerId && o.buyerId === currentUser.id) ||
          (!o.buyerId &&
            o.buyerName.trim().toLowerCase() === currentUser.name.trim().toLowerCase())
      );
    }
    return myBuyerOrders;
  }, [orders, currentUser, myBuyerOrders]);

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-clip bg-[#FAFAF7] text-[#132A2E]">
      <Navbar
        role={role}
        setRole={(nextRole) => {
          pushNavigation(nextRole, buyerPage);
        }}
        theme={theme}
        setTheme={setTheme}
        buyerPage={buyerPage}
        navigateBuyer={navigateBuyer}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        cartCount={cartCount}
        orders={myNotificationOrders}
        onOpenAuth={(m) => setAuthModalMode(m)}
        onLogout={() => {
          setCurrentUser(null);
          try {
            localStorage.setItem('handy-active-user-id', '__logged_out__');
          } catch {
            // ignore storage errors
          }
          pushNavigation('buyer', 'home', activeProductId, activeArtisanId, null);
          notify('Đã đăng xuất khỏi hệ thống Handy.');
        }}
        currentUser={currentUser}
      />

      {/* ROLE 1: BUYER STOREFRONT */}
      {role === 'buyer' && (
        <main className="pb-safe-nav">
          {buyerPage !== 'home' && buyerPage !== 'product' && (
            <div className="mx-auto max-w-[1280px] px-4 pt-4 lg:px-6">
              <button
                type="button"
                onClick={handleGoBack}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#81B0B2]/45 bg-white px-3.5 py-1.5 text-xs font-semibold text-[#132A2E] transition-colors hover:border-[#00738C] hover:text-[#00738C]"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Quay lại trang trước
              </button>
            </div>
          )}

          {buyerPage === 'home' && (
            <HomePage
              products={products}
              artisans={artisans}
              wishlist={wishlist}
              onToggleWishlist={handleToggleWishlist}
              onSelectProduct={handleSelectProduct}
              onSelectCategory={handleSelectCategory}
              onSelectArtisan={handleSelectArtisan}
              onNavigate={navigateBuyer}
            />
          )}

          {buyerPage === 'explore' && (
            <ExplorePage
              products={products}
              artisans={artisans}
              searchQuery={searchQuery}
              setSearchQuery={setSearchQuery}
              selectedCategories={selectedCategories}
              setSelectedCategories={setSelectedCategories}
              wishlist={wishlist}
              onToggleWishlist={handleToggleWishlist}
              onSelectProduct={handleSelectProduct}
              onSelectArtisan={handleSelectArtisan}
              onGoHome={() => navigateBuyer('home')}
            />
          )}

          {buyerPage === 'product' && (
            <ProductDetailPage
              product={activeProduct}
              artisan={productArtisan}
              isWishlisted={wishlist.includes(activeProduct.id)}
              onToggleWishlist={handleToggleWishlist}
              onBack={handleGoBack}
              onOpenArtisan={handleSelectArtisan}
              onAddToCart={handleAddToCart}
            />
          )}

          {buyerPage === 'custom-studio' && (
            <CustomStudioPage
              products={products}
              onAddCustomToCart={(prod, spec, goCheckout) =>
                handleAddToCart(prod, 'custom', spec, goCheckout)
              }
            />
          )}

          {buyerPage === 'artisan' && (
            <ArtisanStorefrontPage
              artisan={activeArtisan}
              allArtisans={artisans}
              products={products}
              wishlist={wishlist}
              currentUserName={currentUser?.name ?? 'Khách hàng Handy'}
              ownedArtisanId={currentUser?.ownedArtisanId}
              onToggleWishlist={handleToggleWishlist}
              onSelectProduct={handleSelectProduct}
              onSelectArtisan={handleSelectArtisan}
              onOpenCustomStudio={() => navigateBuyer('custom-studio')}
              onUpdateArtisan={handleUpdateArtisan}
              onGoSellerCenter={() => pushNavigation('seller', buyerPage)}
            />
          )}

          {buyerPage === 'cart' && (
            <CartCheckoutPage
              items={cart}
              defaultBuyerName={currentUser?.name}
              fragileInsuranceFee={platformConfig.fragileInsuranceFee}
              onUpdateQty={handleUpdateQty}
              onRemoveItem={handleRemoveCartItem}
              onPlaceOrder={handlePlaceOrder}
              onExplore={() => navigateBuyer('explore')}
              onViewOrders={() => navigateBuyer('account')}
            />
          )}

          {buyerPage === 'policies' && <PoliciesPage />}

          {buyerPage === 'account' && (
            <BuyerAccountPage
              isLoggedIn={Boolean(currentUser)}
              userName={currentUser?.name ?? 'Khách truy cập Handy'}
              userEmail={currentUser?.email ?? ''}
              userAvatar={currentUser?.avatar}
              userRoleLabel={
                currentUser
                  ? `${currentUser.roleLabel} • Đã xác thực`
                  : 'Chưa đăng nhập tài khoản'
              }
              canAccessSeller={canAccessPortal('seller')}
              orders={myBuyerOrders}
              wishlistProducts={
                currentUser ? products.filter((p) => wishlist.includes(p.id)) : []
              }
              artisans={artisans}
              onConfirmReceived={handleConfirmReceived}
              onSubmitFragileClaim={handleSubmitFragileClaim}
              onToggleWishlist={handleToggleWishlist}
              onSelectProduct={handleSelectProduct}
              onSwitchToSeller={() => pushNavigation('seller', buyerPage)}
              onOpenLogin={() => setAuthModalMode('login')}
              onOpenKyc={() => setAuthModalMode('kyc')}
              onUpdateProfile={(profile) => {
                setCurrentUser((prev) => {
                  if (!prev) return prev;
                  const updated: AuthUser = {
                    ...prev,
                    name: profile.name,
                    email: profile.email,
                    avatar: profile.avatar,
                  };
                  try {
                    localStorage.setItem(
                      `handy-profile-${prev.id}`,
                      JSON.stringify({
                        name: updated.name,
                        email: updated.email,
                        avatar: updated.avatar,
                      })
                    );
                  } catch {
                    // ignore storage quota errors
                  }
                  void upsertUserProfile(prev.id, {
                    name: updated.name,
                    email: updated.email,
                    avatar: updated.avatar,
                  });
                  return updated;
                });
                notify('Đã lưu thông tin cá nhân & ảnh đại diện.');
              }}
            />
          )}

          <Footer
            onNavigate={navigateBuyer}
            onSwitchRole={(target) => {
              pushNavigation(target, buyerPage);
            }}
          />
        </main>
      )}

      {/* ROLE 2: SELLER CENTER (RBAC Guarded) */}
      {role === 'seller' &&
        (canAccessPortal('seller') ? (
          <SellerCenterPage
            artisan={sellerOwnArtisan}
            products={products}
            orders={orders}
            withdrawals={withdrawals.filter((w) => w.artisanId === sellerOwnArtisan.id)}
            platformFeePercent={platformConfig.platformFeePercent}
            onRequestWithdrawal={({ amount, channel }) => {
              const now = new Date();
              const pad = (n: number) => String(n).padStart(2, '0');
              const createdAt = `${pad(now.getHours())}:${pad(now.getMinutes())} • ${pad(now.getDate())}/${pad(now.getMonth() + 1)}/${now.getFullYear()}`;
              const req: WithdrawalRequest = {
                id: `WD-${pad(now.getMonth() + 1)}${pad(now.getDate())}-${Math.floor(1000 + Math.random() * 8999)}`,
                artisanId: sellerOwnArtisan.id,
                artisanName: sellerOwnArtisan.name,
                studioName: sellerOwnArtisan.studioName,
                amount,
                channel,
                createdAt,
                status: 'pending',
              };
              setWithdrawals((prev) => {
                const next = [req, ...prev];
                try {
                  localStorage.setItem('handy-withdrawals', JSON.stringify(next));
                } catch {
                  // ignore
                }
                return next;
              });
              void upsertDocument('withdrawals', req);
              appendAuditLog(
                `${sellerOwnArtisan.studioName} gửi lệnh rút ${amount.toLocaleString('vi-VN')}₫ (${req.id}) về ${channel}`
              );
              notify(`Đã gửi lệnh rút ${amount.toLocaleString('vi-VN')} ₫ — đang chờ Admin duyệt chi`);
            }}
            onAddProduct={(newProd) => {
              setProducts((prev) => [newProd, ...prev]);
              void upsertDocument('products', newProd);
              if (newProd.esgLabels.length > 0) {
                const newEsg: EsgAuditItem = {
                  id: `ESG-${Math.floor(310 + Math.random() * 680)}`,
                  studioName: sellerOwnArtisan.studioName,
                  productName: newProd.name,
                  materialProof: newProd.materials,
                  packagingProof: newProd.packagingNote,
                  sdgTag: 'SDG 8 & 12',
                  status: 'pending',
                };
                setEsgAudits((prev) => [newEsg, ...prev]);
                void upsertDocument('esgAudits', newEsg);
                appendAuditLog(
                  `${sellerOwnArtisan.studioName} đăng tác phẩm "${newProd.name}" kèm hồ sơ Nhãn Xanh ${newEsg.id}`
                );
              }
              notify(`Đã xuất bản tác phẩm "${newProd.name}" lên sàn Handy`);
            }}
            onUpdateProduct={(updatedProd) => {
              setProducts((prev) =>
                prev.map((p) => (p.id === updatedProd.id ? updatedProd : p))
              );
              void upsertDocument('products', updatedProd);
              notify(`Đã cập nhật tác phẩm "${updatedProd.name}"`);
            }}
            onDeleteProduct={(productId) => {
              setProducts((prev) => prev.filter((p) => p.id !== productId));
              void deleteDocument('products', productId);
              notify('Đã xóa tác phẩm khỏi gian hàng');
            }}
            onUpdateOrderStatus={(orderId, status) => {
              setOrders((prev) =>
                prev.map((o) => {
                  if (o.id !== orderId) return o;
                  const updated: Order = {
                    ...o,
                    status,
                    packagingVerified:
                      status === 'shipping' || status === 'inspecting_48h'
                        ? true
                        : o.packagingVerified,
                    trackingCode:
                      status === 'shipping' && !o.trackingCode
                        ? `${o.carrier.replace(/\s+/g, '')}-${o.id.slice(-4)}-VN`
                        : o.trackingCode,
                    escrowCountdownHours:
                      status === 'inspecting_48h' ? 48 : o.escrowCountdownHours,
                  };
                  void upsertDocument('orders', updated);
                  return updated;
                })
              );
              notify(`Đã cập nhật trạng thái đơn ${orderId}`);
            }}
            onUpdateOrderDeadline={(orderId, deadlineDate) => {
              setOrders((prev) =>
                prev.map((o) => {
                  if (o.id !== orderId) return o;
                  const updated: Order = { ...o, deadlineDate };
                  void upsertDocument('orders', updated);
                  return updated;
                })
              );
              notify(`Đã cập nhật hạn giao đơn ${orderId} thành ${deadlineDate}`);
            }}
            onVerifyOrderPackaging={(orderId, proofName) => {
              setOrders((prev) =>
                prev.map((o) => {
                  if (o.id !== orderId) return o;
                  const updated: Order = { ...o, packagingVerified: true };
                  void upsertDocument('orders', updated);
                  return updated;
                })
              );
              notify(
                `Đã kích hoạt Tem Bảo Hiểm 100% cho đơn ${orderId} (bằng chứng: ${proofName})`
              );
            }}
            onUpdateArtisan={handleUpdateArtisan}
            onViewPublicStore={() => handleSelectArtisan(sellerOwnArtisan.id)}
          />
        ) : (
          <div className="mx-auto my-16 max-w-md rounded-3xl border border-[#81B0B2]/45 bg-white p-8 text-center shadow-xs">
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#EFF2D8] text-[#00738C]">
              <Lock className="h-7 w-7" />
            </span>
            <h1 className="mt-4 font-display text-xl font-extrabold text-[#132A2E]">
              403 — Không có quyền truy cập
            </h1>
            <p className="mt-2 text-xs leading-relaxed text-[#496267]">
              Kênh Người bán chỉ dành cho tài khoản <strong>Nghệ nhân / Người bán</strong> đã xác
              thực.
            </p>
            <div className="mt-5 flex justify-center gap-2.5">
              <button
                type="button"
                onClick={() => setAuthModalMode('login')}
                className="rounded-full bg-[#00738C] px-5 py-2.5 text-xs font-bold text-white"
              >
                Đăng nhập tài khoản Nghệ nhân
              </button>
              <button
                type="button"
                onClick={() => pushNavigation('buyer', 'home')}
                className="rounded-full border border-[#81B0B2] px-4 py-2.5 text-xs font-semibold text-[#132A2E]"
              >
                Về Trang chủ
              </button>
            </div>
          </div>
        ))}

      {/* ROLE 3: ADMIN PORTAL (RBAC Guarded) */}
      {role === 'admin' &&
        (canAccessPortal('admin') && currentUser ? (
          <AdminPortalPage
            currentUser={currentUser}
            products={products}
            orders={orders}
            kycList={kycList}
            claims={claims}
            esgAudits={esgAudits}
            disputes={disputes}
            auditLogs={auditLogs}
            withdrawals={withdrawals}
            onProcessWithdrawal={(id, status) => {
              const now = new Date();
              const pad = (n: number) => String(n).padStart(2, '0');
              const processedAt = `${pad(now.getHours())}:${pad(now.getMinutes())} • ${pad(now.getDate())}/${pad(now.getMonth() + 1)}/${now.getFullYear()}`;
              setWithdrawals((prev) => {
                const next = prev.map((w) => {
                  if (w.id !== id) return w;
                  const updated: WithdrawalRequest = { ...w, status, processedAt };
                  void upsertDocument('withdrawals', updated);
                  return updated;
                });
                try {
                  localStorage.setItem('handy-withdrawals', JSON.stringify(next));
                } catch {
                  // ignore
                }
                return next;
              });
              appendAuditLog(
                `Xử lý lệnh rút tiền ${id} → ${status === 'approved' ? 'Đã duyệt chuyển khoản' : 'Từ chối & hoàn số dư'}`
              );
              notify(
                status === 'approved'
                  ? `Đã duyệt chuyển khoản lệnh rút ${id}`
                  : `Đã từ chối lệnh rút ${id} và hoàn số dư cho xưởng`
              );
            }}
            platformFeePercent={platformConfig.platformFeePercent}
            fragileInsuranceFee={platformConfig.fragileInsuranceFee}
            staffPermissions={getStaffPermissions()}
            onSaveStaffPermissions={(perms: Record<EditableStaffRole, AdminSectionId[]>) => {
              saveStaffPermissions(perms);
              appendAuditLog(
                `Cập nhật phân quyền RBAC: Kiểm duyệt KYC (${perms.kyc_moderator.length}/9 mục), CSKH 24/7 (${perms.cskh_arbitrator.length}/9 mục)`
              );
              notify('Đã lưu cấu hình phân quyền RBAC cho đội ngũ quản trị');
            }}
            onSavePlatformConfig={(cfg) => {
              setPlatformConfig(cfg);
              try {
                localStorage.setItem('handy-platform-config', JSON.stringify(cfg));
              } catch {
                // ignore
              }
              appendAuditLog(
                `Cập nhật cấu hình hệ thống: Phí sàn ${cfg.platformFeePercent}%, Bảo hiểm 3 lớp ${cfg.fragileInsuranceFee.toLocaleString('vi-VN')}₫`
              );
              notify('Đã lưu cấu hình phí sàn & bảo hiểm vỡ hỏng');
            }}
            onUpdateKyc={(id, status) => {
              setKycList((prev) =>
                prev.map((k) => {
                  if (k.id !== id) return k;
                  const updated = { ...k, status };
                  void upsertDocument('kyc', updated);
                  return updated;
                })
              );
              appendAuditLog(`Cập nhật hồ sơ KYC ${id} → ${status === 'approved' ? 'Đã duyệt' : 'Từ chối'}`);
              notify(`Đã cập nhật hồ sơ KYC ${id}`);
            }}
            onUpdateClaim={(id, status) => {
              let targetOrderId: string | null = null;
              setClaims((prev) =>
                prev.map((c) => {
                  if (c.id !== id) return c;
                  targetOrderId = c.orderId;
                  const updated = { ...c, status };
                  void upsertDocument('claims', updated);
                  return updated;
                })
              );
              if (targetOrderId) {
                setOrders((prev) =>
                  prev.map((o) => {
                    if (o.id !== targetOrderId) return o;
                    const updated: Order = {
                      ...o,
                      status: status === 'remake_assigned' ? 'crafting' : 'completed',
                      escrowHeldAmount: status === 'approved_refund' ? 0 : o.escrowHeldAmount,
                      escrowCountdownHours: undefined,
                    };
                    void upsertDocument('orders', updated);
                    return updated;
                  })
                );
              }
              appendAuditLog(`Xử lý yêu cầu bảo hiểm vỡ hỏng ${id} → ${status}`);
              notify(`Đã xử lý hồ sơ bảo hiểm ${id}`);
            }}
            onUpdateEsg={(id, status) => {
              setEsgAudits((prev) =>
                prev.map((e) => {
                  if (e.id !== id) return e;
                  const updated = { ...e, status };
                  void upsertDocument('esgAudits', updated);
                  return updated;
                })
              );
              appendAuditLog(`Kiểm duyệt Nhãn Xanh ESG ${id} → ${status === 'approved' ? 'Cấp nhãn' : 'Yêu cầu bổ sung'}`);
              notify(`Đã cập nhật kiểm duyệt Nhãn Xanh ${id}`);
            }}
            onResolveDispute={(id, status) => {
              let targetOrderId: string | null = null;
              setDisputes((prev) =>
                prev.map((d) => {
                  if (d.id !== id) return d;
                  targetOrderId = d.orderId;
                  const updated = { ...d, status };
                  void upsertDocument('disputes', updated);
                  return updated;
                })
              );
              if (targetOrderId) {
                setOrders((prev) =>
                  prev.map((o) => {
                    if (o.id !== targetOrderId) return o;
                    const updated: Order = {
                      ...o,
                      status: 'completed',
                      escrowHeldAmount: 0,
                      escrowCountdownHours: undefined,
                    };
                    void upsertDocument('orders', updated);
                    return updated;
                  })
                );
              }
              appendAuditLog(`Giải quyết tranh chấp Escrow ${id} → ${status}`);
              notify(`Đã xử lý tranh chấp ${id} và cập nhật trạng thái đơn hàng`);
            }}
            onDeleteProduct={(productId, productName) => {
              setProducts((prev) => prev.filter((p) => p.id !== productId));
              void deleteDocument('products', productId);
              appendAuditLog(`Gỡ tác phẩm "${productName}" (${productId}) khỏi sàn Handy`);
              notify(`Đã gỡ tác phẩm "${productName}" khỏi sàn`);
            }}
            onReleaseEscrow={(orderId) => {
              handleConfirmReceived(orderId);
              appendAuditLog(`Giải ngân thủ công Quỹ Escrow cho đơn hàng ${orderId}`);
            }}
            onUpdateAdminProfile={(profile) => {
              setCurrentUser((prev) => {
                if (!prev) return prev;
                const updated: AuthUser = {
                  ...prev,
                  name: profile.name,
                  email: profile.email,
                  avatar: profile.avatar,
                };
                try {
                  localStorage.setItem(
                    `handy-profile-${prev.id}`,
                    JSON.stringify({
                      name: updated.name,
                      email: updated.email,
                      avatar: updated.avatar,
                    })
                  );
                } catch {
                  // ignore storage errors
                }
                void upsertUserProfile(prev.id, {
                  name: updated.name,
                  email: updated.email,
                  avatar: updated.avatar,
                });
                return updated;
              });
              appendAuditLog(`Cập nhật thông tin cá nhân quản trị viên (${profile.name})`);
              notify('Đã cập nhật thông tin cá nhân Quản trị viên.');
            }}
          />
        ) : (
          <div className="mx-auto my-16 max-w-md rounded-3xl border border-[#81B0B2]/45 bg-white p-8 text-center shadow-xs">
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#EFF2D8] text-[#00738C]">
              <Lock className="h-7 w-7" />
            </span>
            <h1 className="mt-4 font-display text-xl font-extrabold text-[#132A2E]">
              403 — Khu vực chỉ dành cho Ban Quản Trị
            </h1>
            <p className="mt-2 text-xs leading-relaxed text-[#496267]">
              Tài khoản hiện tại không có quyền truy cập Cổng Quản trị Hệ thống. Vui lòng đăng nhập
              bằng tài khoản <strong>Admin / Kiểm duyệt KYC / CSKH</strong>.
            </p>
            <div className="mt-5 flex justify-center gap-2.5">
              <button
                type="button"
                onClick={() => setAuthModalMode('login')}
                className="rounded-full bg-[#00738C] px-5 py-2.5 text-xs font-bold text-white"
              >
                Đăng nhập Ban quản trị
              </button>
              <button
                type="button"
                onClick={() => pushNavigation('buyer', 'home')}
                className="rounded-full border border-[#81B0B2] px-4 py-2.5 text-xs font-semibold text-[#132A2E]"
              >
                Về Trang chủ
              </button>
            </div>
          </div>
        ))}

      {/* Auth & KYC Modal */}
      {authModalMode && (
        <AuthModal
          mode={authModalMode}
          onClose={() => setAuthModalMode(null)}
          onLoginSuccess={(user) => {
            const hydrated = loadSavedProfile(user);
            setCurrentUser(hydrated);
            try {
              localStorage.setItem('handy-active-user-id', hydrated.id);
            } catch {
              // ignore storage errors
            }
            if (hydrated.allowedPortals.includes('admin')) {
              pushNavigation('admin', buyerPage, activeProductId, activeArtisanId, hydrated);
            } else if (hydrated.allowedPortals.includes('seller')) {
              pushNavigation('seller', buyerPage, activeProductId, activeArtisanId, hydrated);
            } else {
              pushNavigation('buyer', 'home', activeProductId, activeArtisanId, hydrated);
            }
            notify(`Đã đăng nhập: ${hydrated.name} (${hydrated.roleLabel})`);
          }}
          onSubmitKyc={(app) => {
            setKycList((prev) => [app, ...prev]);
            void upsertDocument('kyc', app);
            notify(`Đã tiếp nhận hồ sơ KYC cho xưởng ${app.studioName}`);
          }}
        />
      )}

      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          className="fixed left-1/2 top-20 z-50 -translate-x-1/2 rounded-full border border-[#81B0B2]/50 bg-[#132A2E] px-5 py-2.5 text-xs font-semibold text-white shadow-lg"
        >
          {toast}
        </div>
      )}
    </div>
  );
}

export default App;
