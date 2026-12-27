import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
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

export function App() {
  const [role, setRole] = useState<UserRole>('buyer');
  const [buyerPage, setBuyerPage] = useState<BuyerPage>('home');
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
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [orders, setOrders] = useState<Order[]>(INITIAL_ORDERS);
  const [kycList, setKycList] = useState<KycApplication[]>(INITIAL_KYC);
  const [claims, setClaims] = useState<FragileClaim[]>(INITIAL_CLAIMS);
  const [esgAudits, setEsgAudits] = useState<EsgAuditItem[]>(INITIAL_ESG_AUDITS);
  const [disputes, setDisputes] = useState<DisputeTicket[]>(INITIAL_DISPUTES);

  // Buyer UI state
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategories, setSelectedCategories] = useState<CraftCategoryId[]>([]);
  const [activeProductId, setActiveProductId] = useState<string>(INITIAL_PRODUCTS[0].id);
  const [activeArtisanId, setActiveArtisanId] = useState<string>(ARTISANS[0].id);
  const [wishlist, setWishlist] = useState<string[]>(['prd-01', 'prd-04']);
  const [cart, setCart] = useState<CartItem[]>([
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
  ]);

  const [userName, setUserName] = useState<string | null>('Nguyễn Thảo Linh');
  const [authModalMode, setAuthModalMode] = useState<'login' | 'kyc' | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [canGoBack, setCanGoBack] = useState<boolean>(false);
  const historyIndexRef = useRef<number>(0);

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
      role: 'buyer',
      buyerPage: 'home',
      activeProductId: INITIAL_PRODUCTS[0].id,
      activeArtisanId: ARTISANS[0].id,
      idx: 0,
    };
    window.history.replaceState(initialState, '', '#home');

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
    nextArtId = activeArtisanId
  ) => {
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
    const total = subtotal + 32000 + (payload.fragileInsurance ? 35000 : 0);
    const hasCustom = cart.some((i) => i.orderType === 'custom');
    const deposit = hasCustom ? Math.round(total * 0.5) : total;
    const artisan = ARTISANS.find((a) => a.id === first.product.artisanId) ?? ARTISANS[0];

    const newOrder: Order = {
      id: `HDY-2612-${Math.floor(8850 + Math.random() * 900)}`,
      createdAt: '27/12/2026',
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
      deadlineDate: '02/01/2027',
      packagingVerified: false,
    };

    setOrders((prev) => [newOrder, ...prev]);
    setCart([]);
    notify(`Đơn hàng ${newOrder.id} đã nạp tiền an toàn vào Quỹ Escrow`);
    return newOrder;
  };

  const handleConfirmReceived = (orderId: string) => {
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId ? { ...o, status: 'completed', escrowHeldAmount: 0 } : o
      )
    );
    notify(`Đã xác nhận đồng kiểm đơn ${orderId} và giải ngân Escrow cho nghệ nhân.`);
  };

  const handleSubmitFragileClaim = (order: Order, reason: string) => {
    const newClaim: FragileClaim = {
      id: `CLM-${Math.floor(210 + Math.random() * 700)}`,
      orderId: order.id,
      productName: order.productName,
      artisanName: order.artisanName,
      buyerName: order.buyerName,
      claimAmount: order.totalAmount,
      reason,
      buyerEvidence: 'Video mở hộp đồng kiểm (đã tải lên hệ thống)',
      sellerPackingVideo: 'Video đóng gói 3 lớp từ xưởng',
      submittedAt: '27/12/2026 • Vừa xong',
      status: 'pending',
    };
    setClaims((prev) => [newClaim, ...prev]);
    setOrders((prev) =>
      prev.map((o) => (o.id === order.id ? { ...o, status: 'disputed' } : o))
    );
    notify(`Đã gửi hồ sơ bảo hiểm ${newClaim.id} — Escrow tạm giữ chờ giám định.`);
  };

  const activeProduct = useMemo(
    () => products.find((p) => p.id === activeProductId) ?? products[0],
    [products, activeProductId]
  );

  const activeArtisan = useMemo(
    () => ARTISANS.find((a) => a.id === activeArtisanId) ?? ARTISANS[0],
    [activeArtisanId]
  );

  const productArtisan = useMemo(
    () => ARTISANS.find((a) => a.id === activeProduct.artisanId) ?? ARTISANS[0],
    [activeProduct]
  );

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
        unreadNotifications={orders.filter((o) => o.status === 'inspecting_48h').length}
        onOpenAuth={(m) => setAuthModalMode(m)}
        userName={userName}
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
              artisans={ARTISANS}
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
              artisans={ARTISANS}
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
              allArtisans={ARTISANS}
              products={products}
              wishlist={wishlist}
              currentUserName={userName ?? 'Khách hàng Handy'}
              onToggleWishlist={handleToggleWishlist}
              onSelectProduct={handleSelectProduct}
              onSelectArtisan={handleSelectArtisan}
              onOpenCustomStudio={() => navigateBuyer('custom-studio')}
            />
          )}

          {buyerPage === 'cart' && (
            <CartCheckoutPage
              items={cart}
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
              userName={userName ?? 'Khách hàng Handy'}
              orders={orders}
              wishlistProducts={products.filter((p) => wishlist.includes(p.id))}
              artisans={ARTISANS}
              onConfirmReceived={handleConfirmReceived}
              onSubmitFragileClaim={handleSubmitFragileClaim}
              onToggleWishlist={handleToggleWishlist}
              onSelectProduct={handleSelectProduct}
              onSwitchToSeller={() => setRole('seller')}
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

      {/* ROLE 2: SELLER CENTER */}
      {role === 'seller' && (
        <SellerCenterPage
          artisan={ARTISANS[0]}
          products={products}
          orders={orders}
          onAddProduct={(newProd) => {
            setProducts((prev) => [newProd, ...prev]);
            notify(`Đã xuất bản tác phẩm "${newProd.name}" lên sàn Handy`);
          }}
          onUpdateOrderStatus={(orderId, status) => {
            setOrders((prev) =>
              prev.map((o) =>
                o.id === orderId
                  ? {
                      ...o,
                      status,
                      escrowCountdownHours: status === 'inspecting_48h' ? 48 : o.escrowCountdownHours,
                    }
                  : o
              )
            );
            notify(`Đã cập nhật trạng thái đơn ${orderId}`);
          }}
          onViewPublicStore={() => handleSelectArtisan(ARTISANS[0].id)}
        />
      )}

      {/* ROLE 3: ADMIN PORTAL */}
      {role === 'admin' && (
        <AdminPortalPage
          products={products}
          orders={orders}
          kycList={kycList}
          claims={claims}
          esgAudits={esgAudits}
          disputes={disputes}
          onUpdateKyc={(id, status) => {
            setKycList((prev) => prev.map((k) => (k.id === id ? { ...k, status } : k)));
            notify(`Đã cập nhật hồ sơ KYC ${id}`);
          }}
          onUpdateClaim={(id, status) => {
            setClaims((prev) => prev.map((c) => (c.id === id ? { ...c, status } : c)));
            notify(`Đã xử lý hồ sơ bảo hiểm ${id}`);
          }}
          onUpdateEsg={(id, status) => {
            setEsgAudits((prev) => prev.map((e) => (e.id === id ? { ...e, status } : e)));
            notify(`Đã cập nhật kiểm duyệt Nhãn Xanh ${id}`);
          }}
          onResolveDispute={(id, status) => {
            setDisputes((prev) => prev.map((d) => (d.id === id ? { ...d, status } : d)));
            notify(`Đã phán quyết tranh chấp ${id}`);
          }}
          onReleaseEscrow={(orderId) => {
            handleConfirmReceived(orderId);
          }}
        />
      )}

      {/* Auth & KYC Modal */}
      {authModalMode && (
        <AuthModal
          mode={authModalMode}
          onClose={() => setAuthModalMode(null)}
          onLoginSuccess={(name) => {
            setUserName(name);
            notify(`Xin chào ${name}, bạn đã đăng nhập vào Handy.`);
          }}
          onSubmitKyc={(app) => {
            setKycList((prev) => [app, ...prev]);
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
