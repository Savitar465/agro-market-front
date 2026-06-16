export const USERS_REPOSITORY = Symbol('USERS_REPOSITORY');
export const PRODUCTS_REPOSITORY = Symbol('PRODUCTS_REPOSITORY');
export const SELLERS_REPOSITORY = Symbol('SELLERS_REPOSITORY');
export const CART_REPOSITORY = Symbol('CART_REPOSITORY');
export const PAYMENTS_REPOSITORY = Symbol('PAYMENTS_REPOSITORY');
export const ORDERS_REPOSITORY = Symbol('ORDERS_REPOSITORY');
export const RECOMMENDATIONS_REPOSITORY = Symbol('RECOMMENDATIONS_REPOSITORY');
export const FAVORITES_REPOSITORY = Symbol('FAVORITES_REPOSITORY');

export const USERS_SERVICE = Symbol('USERS_SERVICE');
export const PRODUCTS_SERVICE = Symbol('PRODUCTS_SERVICE');
export const SELLERS_SERVICE = Symbol('SELLERS_SERVICE');
export const CART_SERVICE = Symbol('CART_SERVICE');
export const PAYMENTS_SERVICE = Symbol('PAYMENTS_SERVICE');
export const ORDERS_SERVICE = Symbol('ORDERS_SERVICE');
export const STRIPE_SERVICE = Symbol('STRIPE_SERVICE');
export const RECOMMENDATIONS_SERVICE = Symbol('RECOMMENDATIONS_SERVICE');
export const FAVORITES_SERVICE = Symbol('FAVORITES_SERVICE');
export const SELLER_ANALYTICS_SERVICE = Symbol('SELLER_ANALYTICS_SERVICE');
export const REVIEWS_SERVICE = Symbol('REVIEWS_SERVICE');

export const AUTH_SERVICE = Symbol('AUTH_SERVICE');
export const ADMIN_SERVICE = Symbol('ADMIN_SERVICE');

// Swappable LLM provider used for the natural-language layer (recommendation
// explanations). Implemented today by GeminiAiProvider; replaceable without
// touching the recommendation engine.
export const AI_PROVIDER = Symbol('AI_PROVIDER');
