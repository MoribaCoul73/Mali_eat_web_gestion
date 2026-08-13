export interface GeoLocation {
  latitude: number;
  longitude: number;
  valid?: boolean;
}

export interface Role {
  id: number;
  libelle: string;
}

export interface AddressDTO {
  id: number;
  userId?: number;
  addressLine1: string;
  addressName: string;
  postalCode: string;
  deliveryInstructions: string;
  latitude: number;
  longitude: number;
  default: boolean;
}

export interface UtilisateurDTO {
  id: number;
  nom: string;
  prenom: string;
  email: string;
  userType?: string;
  actif: boolean;
  role: RoleDTO;
  uid: string;
  fcm?: string;
  otp?: string;
  verified: boolean;
  phone: string;
  profile?: string;
  addresses?: AddressDTO[];
}

export interface RoleDTO {
  id: number;
  libelle: string;
}

export interface RestaurantDTO {
  id: number;
  title: string;
  priorityLevel?: string;
  averageRating?: number;
  time?: string;
  imageUrl?: string;
  pickup: boolean;
  delivery: boolean;
  owner?: string;
  verification?: string;
  verificationMessage?: string;
  code?: string;
  logoUrl?: string;
  ratingCount?: string;
  distance?: string;
  address?: string;
  location?: GeoLocation;
  available: boolean;
}

export interface PagedResponseRestaurantDTO {
  items: RestaurantDTO[];
  hasMore: boolean;
  nextCursor: string | null;
  count: number;
}

export interface AdditiveDTO {
  id: number;
  name: string;
  price: number;
}

export interface FoodDTO {
  id: number;
  title: string;
  categoryId?: number;
  foodTags?: string[];
  imageUrl?: string[];
  foodType?: string[];
  code?: string;
  restaurantId?: number;
  rating?: number;
  ratingCount?: string;
  distance?: number;
  description?: string;
  time?: string;
  isFavorite?: boolean;
  restaurant?: RestaurantDTO;
  price: number;
  additives?: AdditiveDTO[];
  location?: GeoLocation;
  available: boolean;
  favorite?: boolean;
  promoPrice?: number;
  promoStartDate?: string;
  promoEndDate?: string;
  promoQuantityLimit?: number;
  promoQuantityUsed?: number;
  promoActive?: boolean;
}

export interface CategoryDTO {
  id: number;
  title: string;
  slug: string;
  imageUrl?: string;
}

export interface OrderItemDTO {
  id: number;
  foodId: number;
  quantity: number;
  price: number;
  additives?: AdditiveDTO[];
  instructions?: string;
  title: string;
  imageUrl?: string[];
  time?: string;
}

export interface OrderDTO {
  id: number;
  userId: number;
  temporaryId?: string;
  batchGroupId?: string;
  orderItems: OrderItemDTO[];
  orderedDishes?: OrderItemDTO[];
  orderTotal: number;
  restaurantLatitude?: number;
  restaurantLongitude?: number;
  driverLatitude?: number;
  driverLongitude?: number;
  deliveryFee: number;
  grandTotal: number;
  deliveryAddressName?: string;
  deliveryAddressDetails?: string;
  deliveryAddressId?: number;
  paymentMethod?: string;
  paymentStatus: string;
  orderStatus: string;
  orderDate: string;
  restaurantId: number;
  restaurantName?: string;
  driverId?: number;
  rating?: number;
  feedback?: string;
  promoCode?: string;
  driverName?: string;
  driverPhone?: string;
  pickupCode?: string;
  securityCode?: string;
  discountAmount?: number;
  notes?: string;
}

export interface RestaurantOrderEvent {
  type: 'NEW_ORDER' | 'ORDER_CANCELLED';
  orderId: number;
  temporaryId?: string;
  grandTotal: number;
  pendingCount: number;
  timestamp: string;
}

export interface PaymentDTO {
  id: number;
  orderId: number;
  amount: number;
  status: string;
  createdAt: string;
  processedAt?: string;
  refundedAt?: string;
  transactionId?: string;
  refundId?: string;
  errorMessage?: string;
  stripePaymentId?: string;
  clientSecret?: string;
}

export interface RatingDTO {
  id: number;
  userId: number;
  restaurantId: number;
  orderId?: number;
  rating: number;
  comment: string;
}

export interface HoraireDTO {
  id: number;
  jour: string;
  heureOuverture: string;
  heureFermeture: string;
  ferme: boolean;
}

export interface PromoCode {
  id: number;
  code: string;
  type: string;
  value: number;
  minOrderAmount: number;
  maxUses: number;
  uses: number;
  oneUsePerUser: boolean;
  active: boolean;
  startDate: string;
  endDate: string;
  scope?: string;
  foodIds?: number[];
  categoryIds?: number[];
}

export interface PromoResponse {
  discountAmount: number;
  newGrandTotal: number;
}

export interface AuthResponse {
  access_token?: string;
  accessToken?: string;
  refresh_token?: string;
  refreshToken?: string;
  user?: UtilisateurDTO;
  [key: string]: unknown;
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface RegisterRequest {
  nom: string;
  prenom: string;
  email: string;
  phone: string;
  motDePasse: string;
  userType?: string;
  restaurantTitle?: string;
  location?: GeoLocation;
}

export interface ChangePasswordRequest {
  ancienMotDePasse: string;
  nouveauMotDePasse: string;
}

export interface UpdateProfilRequest {
  nom: string;
  prenom: string;
  telephone: string;
  profile: string;
}

export interface MessageDTO {
  orderId: number;
  senderId: number;
  senderType: string;
  messageContent: string;
  dateEnvoi?: string;
}

export interface SendMessageRequest {
  orderId: number;
  senderId: number;
  senderType: string;
  messageContent: string;
}

export interface DashboardStats {
  totalRevenue: number;
  totalOrders: number;
  pendingOrders: number;
  completedOrders: number;
  cancelledOrders: number;
  availableFoods: number;
  unavailableFoods: number;
  totalCustomers: number;
  totalReviews: number;
  averageRating: number;
  todayOrders: number;
}
