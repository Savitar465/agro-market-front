export interface ReviewView {
  id: string;
  rating: number;
  comment: string | null;
  authorName: string;
  createDateTime?: Date;
  /** True when this review belongs to the requesting user. */
  mine: boolean;
}

export interface ReviewSummary {
  count: number;
  average: number | null;
  /** Number of reviews per star value, keyed "1".."5". */
  distribution: Record<string, number>;
}

export interface ProductReviewsResponse {
  summary: ReviewSummary;
  reviews: ReviewView[];
}

/** The requesting user's relationship to a product's reviews. */
export interface MyReviewResponse {
  /** True when the user has a paid order containing the product. */
  canReview: boolean;
  myReview: ReviewView | null;
}
