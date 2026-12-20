/** What pos-api's /api/platform routes answer. Dates arrive as ISO strings. */

export type Page<T> = { items: T[]; total: number; page: number; pageSize: number };

export type PlatformAdmin = { id: string; name: string; email: string; lastLoginAt: string | null };

export type Stats = {
  users: { total: number; blocked: number; newThisWeek: number };
  businesses: { active: number; archived: number };
  requests: { pending: number };
};

export type UserStatus = "ACTIVE" | "BLOCKED";

export type User = {
  id: string;
  name: string;
  email: string;
  emailVerifiedAt: string | null;
  lastLoginAt: string | null;
  blockedAt: string | null;
  createdAt: string;
  status: UserStatus;
  providers: ("LOCAL" | "GOOGLE")[];
  businessesOwned: number;
  businessesJoined: number;
};

export type MembershipRole = "OWNER" | "ADMIN" | "EMPLOYEE";
export type MembershipStatus = "INVITED" | "ACTIVE" | "DISABLED" | "REMOVED";
export type BusinessStatus = "ACTIVE" | "ARCHIVED";
export type RequestStatus = "PENDING" | "APPROVED" | "REJECTED" | "CANCELLED";

export type UserDetail = User & {
  memberships: {
    id: string;
    role: MembershipRole;
    status: MembershipStatus;
    createdAt: string;
    business: { id: string; name: string; slug: string; status: BusinessStatus };
  }[];
  requests: {
    id: string;
    name: string;
    status: RequestStatus;
    createdAt: string;
    decidedAt: string | null;
    rejectionReason: string | null;
  }[];
};

export type Business = {
  id: string;
  name: string;
  slug: string;
  status: BusinessStatus;
  timezone: string;
  createdAt: string;
  deletedAt: string | null;
  owner: { id: string; name: string; email: string; deleted: boolean } | null;
  members: number;
  approvedRequestId: string | null;
};

export type BusinessRequest = {
  id: string;
  name: string;
  details: {
    name: string;
    timezone?: string;
    address?: string | null;
    phone?: string | null;
    tin?: string | null;
    vatRegistered?: boolean;
    locationName?: string;
    sampleCategories?: string;
  };
  status: RequestStatus;
  rejectionReason: string | null;
  createdAt: string;
  decidedAt: string | null;
  businessId: string | null;
  user: { id: string; name: string; email: string; blockedAt: string | null; deletedAt: string | null };
  decidedBy: { id: string; name: string; email: string } | null;
};
