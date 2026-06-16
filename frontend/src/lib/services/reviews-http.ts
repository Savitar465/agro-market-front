import { apiRequest } from "@/lib/services/http-client";

export type ReviewView = {
  id: string;
  rating: number;
  comment: string | null;
  authorName: string;
  createDateTime?: string;
  mine: boolean;
};

export type ReviewSummary = {
  count: number;
  average: number | null;
  /** Number of reviews per star value, keyed "1".."5". */
  distribution: Record<string, number>;
};

export type ProductReviews = {
  summary: ReviewSummary;
  reviews: ReviewView[];
};

export type MyReview = {
  canReview: boolean;
  myReview: ReviewView | null;
};

export async function getProductReviews(
  productId: string,
): Promise<ProductReviews> {
  return apiRequest<ProductReviews>(`/products/${productId}/reviews`, {
    method: "GET",
  });
}

export async function getMyReview(productId: string): Promise<MyReview> {
  return apiRequest<MyReview>(`/products/${productId}/reviews/me`, {
    method: "GET",
  });
}

export async function submitReview(
  productId: string,
  payload: { rating: number; comment?: string },
): Promise<ProductReviews> {
  return apiRequest<ProductReviews>(`/products/${productId}/reviews`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function deleteReview(productId: string): Promise<ProductReviews> {
  return apiRequest<ProductReviews>(`/products/${productId}/reviews`, {
    method: "DELETE",
  });
}

export async function getSellerReviews(
  sellerId: string,
): Promise<ProductReviews> {
  return apiRequest<ProductReviews>(`/sellers/${sellerId}/reviews`, {
    method: "GET",
  });
}
