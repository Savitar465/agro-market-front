export enum SellerVerificationStatus {
  /** Newly registered producer awaiting admin review. */
  PENDING = 'PENDING',
  /** Reviewed and approved by an admin — shows the "Verificado" badge. */
  VERIFIED = 'VERIFIED',
  /** Reviewed and rejected by an admin. */
  REJECTED = 'REJECTED',
}
