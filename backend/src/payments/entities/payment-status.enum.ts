export enum PaymentStatus {
  PENDING = 'PENDING',
  PAID = 'PAID',
  FAILED = 'FAILED',
  CANCELED = 'CANCELED',
}

export enum PaymentMethod {
  CARD = 'card',
  QR = 'qr',
  // Cash on delivery: no online payment; the order is committed immediately and
  // the buyer pays the courier in cash on arrival.
  CASH = 'cash',
}
