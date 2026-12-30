export type UserRole = 'buyer' | 'seller' | 'admin';

export type AccountRole = 'buyer' | 'seller' | 'super_admin' | 'kyc_moderator' | 'cskh_arbitrator';

export type AdminSectionId =
  | 'dashboard'
  | 'kyc'
  | 'products'
  | 'escrow'
  | 'claims'
  | 'esg'
  | 'disputes'
  | 'reports'
  | 'settings';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  password: string;
  avatar?: string;
  ownedArtisanId?: string;
  role: AccountRole;
  roleLabel: string;
  description: string;
  allowedPortals: UserRole[];
  allowedAdminSections: AdminSectionId[];
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  actorName: string;
  actorRole: string;
  action: string;
}

export type BuyerPage =
  | 'home'
  | 'explore'
  | 'product'
  | 'custom-studio'
  | 'artisan'
  | 'cart'
  | 'policies'
  | 'account';

export type CraftCategoryId = 'painting' | 'ceramic' | 'knitwear' | 'wood-diy';

export type CraftShape3D =
  | 'vase'
  | 'teapot'
  | 'lamp'
  | 'mug'
  | 'frame'
  | 'bag'
  | 'giftbox'
  | 'scarf';

export type GlazeFinish = 'gloss' | 'crackle' | 'matte';

export interface Artisan {
  id: string;
  name: string;
  studioName: string;
  location: string;
  joinedDate: string;
  verified: boolean;
  esgCertified: boolean;
  avatar: string;
  coverImage: string;
  bio: string;
  greenCommitment: string;
  followers: number;
  productCount: number;
  rating: number;
  reviewCount: number;
  onTimeRate: number;
  avgLeadDays: string;
  specialty: CraftCategoryId;
  acceptingCustom: boolean;
  storyPosts: {
    id: string;
    title: string;
    date: string;
    excerpt: string;
    image: string;
    readMinutes: number;
  }[];
}

export interface ProductReview {
  id: string;
  author: string;
  date: string;
  rating: number;
  comment: string;
  verifiedPurchase: boolean;
  isCustomOrder: boolean;
  photo?: string;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  category: CraftCategoryId;
  categoryLabel: string;
  artisanId: string;
  price: number;
  originalPrice?: number;
  rating: number;
  reviewCount: number;
  leadTimeDays: number;
  leadTimeRange: '<3' | '3-7' | '>7';
  leadTimeLabel: string;
  acceptsCustom: boolean;
  readyStock: number;
  esgLabels: string[];
  isFragile: boolean;
  shortDesc: string;
  story: string;
  dimensions: string;
  materials: string;
  origin: string;
  packagingNote: string;
  images: string[];
  shape3D: CraftShape3D;
  defaultColor3D: string;
  defaultFinish3D: GlazeFinish;
  reviews: ProductReview[];
}

export interface CustomSpec {
  shape?: CraftShape3D;
  colorName: string;
  colorHex: string;
  finish: GlazeFinish;
  engravingText: string;
  note: string;
  referenceImageName?: string;
}

export interface CartItem {
  id: string;
  product: Product;
  quantity: number;
  orderType: 'ready' | 'custom';
  customSpec?: CustomSpec;
}

export type OrderStatus =
  | 'pending'
  | 'crafting'
  | 'shipping'
  | 'inspecting_48h'
  | 'completed'
  | 'disputed';

export interface Order {
  id: string;
  createdAt: string;
  buyerId?: string;
  buyerName: string;
  artisanId: string;
  artisanName: string;
  productName: string;
  productImage: string;
  orderType: 'ready' | 'custom';
  customNote?: string;
  totalAmount: number;
  escrowHeldAmount: number;
  depositPaid: number;
  fragileInsurance: boolean;
  carrier: 'GHN' | 'GHTK' | 'Viettel Post';
  status: OrderStatus;
  deadlineDate: string;
  escrowCountdownHours?: number;
  packagingVerified: boolean;
  trackingCode?: string;
}

export interface KycApplication {
  id: string;
  applicantName: string;
  studioName: string;
  craft: string;
  location: string;
  sampleCount: number;
  esgPledge: string;
  submittedAt: string;
  status: 'pending' | 'approved' | 'rejected';
  documentNote: string;
}

export interface FragileClaim {
  id: string;
  orderId: string;
  productName: string;
  artisanName: string;
  buyerName: string;
  claimAmount: number;
  reason: string;
  buyerEvidence: string;
  sellerPackingVideo: string;
  submittedAt: string;
  status: 'pending' | 'approved_refund' | 'remake_assigned' | 'rejected';
}

export interface EsgAuditItem {
  id: string;
  studioName: string;
  productName: string;
  materialProof: string;
  packagingProof: string;
  sdgTag: 'SDG 8' | 'SDG 12' | 'SDG 8 & 12';
  status: 'pending' | 'approved' | 'rejected';
}

export interface DisputeTicket {
  id: string;
  orderId: string;
  parties: string;
  issue: string;
  escrowAmount: number;
  lastUpdate: string;
  status: 'open' | 'resolved_buyer' | 'resolved_artisan';
}

export interface WithdrawalRequest {
  id: string;
  artisanId: string;
  artisanName: string;
  studioName: string;
  amount: number;
  channel: string;
  createdAt: string;
  status: 'pending' | 'approved' | 'rejected';
  processedAt?: string;
}
