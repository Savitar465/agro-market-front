import type { Coordinates } from "@/data/products";
import type { Seller, SellerVerificationStatus } from "@/data/sellers";
import { apiRequest } from "@/lib/services/http-client";

const SELLERS_PATH = "/sellers";

export type SellerProfile = {
  id: string;
  name: string;
  location?: string;
  userId?: string;
  coords?: Coordinates;
  region?: string;
  story?: string;
  practices?: string[];
  tags?: string[];
  since?: number;
  verificationStatus?: SellerVerificationStatus;
};

type ApiSeller = {
  id?: string;
  name?: string;
  location?: string;
  userId?: string;
  coords?: Coordinates;
  region?: string | null;
  story?: string | null;
  practices?: string[] | null;
  tags?: string[] | null;
  since?: number | null;
  verificationStatus?: SellerVerificationStatus | null;
};

export type SellerPayload = {
  name: string;
  location?: string;
  coords?: Coordinates;
  region?: string;
  story?: string;
  practices?: string[];
  tags?: string[];
  since?: number;
};

function normalizeSeller(raw: ApiSeller): SellerProfile {
  return {
    id: String(raw.id || ""),
    name: raw.name || "",
    location: raw.location,
    userId: raw.userId,
    coords: raw.coords,
    region: raw.region ?? undefined,
    story: raw.story ?? undefined,
    practices: raw.practices ?? undefined,
    tags: raw.tags ?? undefined,
    since: raw.since ?? undefined,
    verificationStatus: raw.verificationStatus ?? undefined,
  };
}

/** Map a backend seller into the shape the store/UI expects. */
export function toStoreSeller(seller: SellerProfile): Seller {
  return {
    id: seller.id,
    name: seller.name,
    location: seller.location,
    coords: seller.coords,
    region: seller.region,
    story: seller.story,
    practices: seller.practices,
    tags: seller.tags,
    since: seller.since,
    verificationStatus: seller.verificationStatus,
    productIds: [],
  };
}

export async function getSellers(): Promise<SellerProfile[]> {
  const response = await apiRequest<ApiSeller[]>(SELLERS_PATH, {
    method: "GET",
  });
  return (response || []).map(normalizeSeller);
}

/** Returns the seller profile owned by the user, or null if none exists yet. */
export async function getSellerByUserId(
  userId: string,
): Promise<SellerProfile | null> {
  const response = await apiRequest<ApiSeller | null>(
    `${SELLERS_PATH}/by-user/${userId}`,
    { method: "GET" },
  );
  return response ? normalizeSeller(response) : null;
}

export async function createSeller(
  payload: SellerPayload,
): Promise<SellerProfile> {
  const response = await apiRequest<ApiSeller>(SELLERS_PATH, {
    method: "POST",
    body: JSON.stringify(payload),
  });
  return normalizeSeller(response);
}

export async function updateSeller(
  id: string,
  payload: SellerPayload,
): Promise<SellerProfile> {
  const response = await apiRequest<ApiSeller>(`${SELLERS_PATH}/${id}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
  return normalizeSeller(response);
}
