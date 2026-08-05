export const API_BASE_URL = 'https://api.malieats.cloud';

export const WS_URL = `${API_BASE_URL.replace(/^http/, 'ws')}/ws/websocket`;

export const STORAGE_KEYS = {
  ACCESS_TOKEN: 'access_token',
  REFRESH_TOKEN: 'refresh_token',
  USER: 'user',
} as const;

export const DEFAULT_PAGE_SIZE = 10;

export const ORDER_STATUS = {
  EN_ATTENTE: 'EN_ATTENTE',
  EN_PREPARATION: 'EN_PREPARATION',
  EN_LIVRAISON: 'EN_LIVRAISON',
  LIVREE: 'LIVREE',
  ANNULEE: 'ANNULEE',
  DISPONIBLE: 'DISPONIBLE',
} as const;

export const PAYMENT_STATUS = {
  EN_ATTENTE: 'EN_ATTENTE',
  PAYE: 'PAYE',
  REMBOURSE: 'REMBOURSE',
  ECHEC: 'ECHEC',
} as const;

export const USER_TYPE = {
  CLIENT: 'CLIENT',
  RESTAURANT: 'RESTAURANT',
  DRIVER: 'DRIVER',
  ADMIN: 'ADMINISTRATEUR',
} as const;

export const ORDER_STATUS_LABELS: Record<string, string> = {
  EN_ATTENTE: 'En attente',
  EN_PREPARATION: 'En préparation',
  EN_LIVRAISON: 'En livraison',
  LIVREE: 'Livrée',
  ANNULEE: 'Annulée',
  DISPONIBLE: 'Disponible',
};

export const ORDER_STATUS_COLORS: Record<string, string> = {
  EN_ATTENTE: 'bg-amber-100 text-amber-700 border-amber-200',
  EN_PREPARATION: 'bg-blue-100 text-blue-700 border-blue-200',
  EN_LIVRAISON: 'bg-indigo-100 text-indigo-700 border-indigo-200',
  LIVREE: 'bg-emerald-100 text-emerald-700 border-emerald-200',
  ANNULEE: 'bg-rose-100 text-rose-700 border-rose-200',
  DISPONIBLE: 'bg-teal-100 text-teal-700 border-teal-200',
};

export const PAYMENT_STATUS_LABELS: Record<string, string> = {
  EN_ATTENTE: 'En attente',
  PAYE: 'Payé',
  REMBOURSE: 'Remboursé',
  ECHEC: 'Échec',
};

export const PAYMENT_STATUS_COLORS: Record<string, string> = {
  EN_ATTENTE: 'bg-amber-100 text-amber-700 border-amber-200',
  PAYE: 'bg-emerald-100 text-emerald-700 border-emerald-200',
  REMBOURSE: 'bg-blue-100 text-blue-700 border-blue-200',
  ECHEC: 'bg-rose-100 text-rose-700 border-rose-200',
};

export const DAYS_OF_WEEK = [
  'Lundi',
  'Mardi',
  'Mercredi',
  'Jeudi',
  'Vendredi',
  'Samedi',
  'Dimanche',
];

// Backend stores the day as a java.time.DayOfWeek enum constant (English, uppercase).
export const DAY_OF_WEEK_ENUM = [
  'MONDAY',
  'TUESDAY',
  'WEDNESDAY',
  'THURSDAY',
  'FRIDAY',
  'SATURDAY',
  'SUNDAY',
];

export const DAY_OF_WEEK_LABELS: Record<string, string> =
  DAY_OF_WEEK_ENUM.reduce(
    (acc, enumValue, i) => ({ ...acc, [enumValue]: DAYS_OF_WEEK[i] }),
    {}
  );

// Backend stores the promo code discount type as a French enum constant.
export const PROMO_CODE_TYPE = {
  PERCENT: 'POURCENT',
  FIXED: 'FIXE',
} as const;

export const PROMO_CODE_TYPE_LABELS: Record<string, string> = {
  [PROMO_CODE_TYPE.PERCENT]: 'Pourcentage',
  [PROMO_CODE_TYPE.FIXED]: 'Montant fixe',
};

// Backend stores the promo code scope as a French enum constant.
export const PROMO_CODE_SCOPE = {
  ALL: 'TOUT_LE_RESTAURANT',
  CATEGORIES: 'CATEGORIES',
  FOODS: 'PLATS',
} as const;

export const PROMO_CODE_SCOPE_LABELS: Record<string, string> = {
  [PROMO_CODE_SCOPE.ALL]: 'Tout le restaurant',
  [PROMO_CODE_SCOPE.CATEGORIES]: 'Certaines catégories',
  [PROMO_CODE_SCOPE.FOODS]: 'Certains plats',
};

export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: '/connexion',
    LOGIN_CLIENT: '/connexion/client',
    LOGIN_DRIVER: '/connexion/driver',
    REGISTER: '/inscription',
    REGISTER_RESTAURANT: '/inscription/restaurant',
    REGISTER_DRIVER: '/inscription/driver',
    REGISTER_CLIENT: '/inscription/client',
    LOGOUT: '/deconnexion',
    REFRESH: '/refresh-token',
    ACTIVATION: '/activation',
    CHANGE_PASSWORD: '/change-password',
  },
  OTP: {
    REQUEST: '/otp/demander',
    VERIFY: '/otp/verifier',
    RESEND: '/otp/renvoyer',
    RESET_PASSWORD: '/otp/reinitialiser-mdp',
  },
  PROFILE: '/api/profil',
  RESTAURANTS: '/api/restaurants',
  FOOD: '/api/food',
  CATEGORY: '/api/category',
  ORDER: '/api/order',
  PAYMENTS: '/api/payments/payments',
  RATINGS: '/api/ratings',
  HOURS: '/api/horaires',
  PROMO: '/api/food/promo',
  PROMO_CODES: '/api/restaurants/promo-codes',
  FAVORITES: '/api/favorites',
  ADDITIVES: '/api/additives',
  ADDRESS: '/api/address',
  CART: '/api/cart',
  MESSAGES: '/api/messages',
  EXPO: '/api/expo',
  UPLOAD_IMAGE: '/api/upload/image',
} as const;
