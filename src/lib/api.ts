// ─── Types ────────────────────────────────────────────────────────────────────

export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: "customer" | "nurse" | "admin";
  nurseProfile?: NurseProfile;
  createdAt: string;
}

export interface NurseProfile {
  id: string;
  userId: string;
  bio?: string;
  licenseNumber?: string;
  yearsExperience?: number;
  languages?: string;
  serviceCity?: string;
  availStatus: "available" | "busy" | "offline";
  verifyStatus: "pending" | "approved" | "rejected";
  avgRating?: number;
  reviewCount?: number;
  serviceAreaJson?: string;
  user?: User;
  services?: NurseService[];
}

export interface NurseListItem {
  id: string;
  userId: string;
  bio?: string;
  licenseNumber?: string;
  yearsExperience?: number;
  languages?: string;
  serviceCity?: string;
  availStatus: string;
  verifyStatus: string;
  avgRating?: number;
  reviewCount?: number;
  user?: { id: string; name: string; email: string };
  services?: NurseService[];
}

export interface NurseService {
  id: string;
  nurseProfileId: string;
  categoryId: string;
  title: string;
  description?: string;
  priceMode: "negotiable" | "fixed";
  priceFrom?: number;
  priceTo?: number;
  durationMin?: number;
  isActive: boolean;
  category?: Category;
}

export interface Category {
  id: string;
  name: string;
  icon?: string;
  description?: string;
  order: number;
  isActive: boolean;
}

export interface Address {
  id: string;
  userId: string;
  label: string;
  street: string;
  city: string;
  isDefault: boolean;
}

export interface AddressCreate {
  label: string;
  street: string;
  city: string;
  isDefault?: boolean;
}

export interface ServiceRequest {
  id: string;
  customerId: string;
  nurseProfileId?: string;
  categoryId?: string;
  addressId?: string;
  title: string;
  description?: string;
  type: "listed" | "custom";
  mode: "direct" | "broadcast";
  status: "pending" | "accepted" | "in_progress" | "completed" | "cancelled" | "declined";
  desiredDate?: string;
  patientNotes?: string;
  agreedPrice?: number;
  createdAt: string;
  updatedAt: string;
  customer?: User;
  nurseProfile?: NurseProfile;
  category?: Category;
  address?: Address;
  conversationId?: string;
}

export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  content: string;
  type: "text" | "offer" | "system";
  offerAmount?: number;
  createdAt: string;
  sender?: User;
}

export interface Conversation {
  id: string;
  requestId: string;
  request?: ServiceRequest;
  nurseProfileId: string;
  nurseProfile?: NurseProfile;
  messages: Message[];
  createdAt: string;
}

export interface ConversationListItem {
  id: string;
  requestId: string;
  request?: ServiceRequest;
  nurseProfileId: string;
  nurseProfile?: NurseProfile;
  lastMessage?: string;
  lastMessageAt?: string;
  unreadCount?: number;
  createdAt: string;
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  body: string;
  type: string;
  isRead: boolean;
  link?: string;
  createdAt: string;
}

export interface Review {
  id: string;
  requestId: string;
  reviewerId: string;
  revieweeId: string;
  rating: number;
  comment?: string;
  qualityRating?: number;
  commRating?: number;
  punctRating?: number;
  createdAt: string;
  reviewer?: User;
  reviewee?: User;
}

export interface AdminStats {
  totalUsers: number;
  totalNurses: number;
  activeNurses: number;
  pendingVerifications: number;
  totalRequests: number;
  openReports: number;
}

export interface AdminUserItem {
  id: string;
  name: string;
  email: string;
  role: string;
  phone?: string;
  createdAt: string;
  isActive?: boolean;
}

export interface AdminNurseItem {
  id: string;
  name?: string;
  email?: string;
  serviceCity?: string;
  verifyStatus: string;
  availStatus: string;
  avgRating?: number;
  reviewCount?: number;
  createdAt: string;
}

export interface Report {
  id: string;
  reporterId: string;
  targetType: string;
  targetId: string;
  reason: string;
  details?: string;
  status: "open" | "reviewing" | "resolved" | "dismissed";
  createdAt: string;
  reporter?: User;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  page_size: number;
}

// ─── API Client ──────────────────────────────────────────────────────────────

// Empty string = relative URLs, proxied through Next.js rewrites to the backend
const BASE = process.env.NEXT_PUBLIC_API_URL ?? "";

function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("cc_token");
}

async function req<T>(
  method: string,
  path: string,
  body?: unknown,
  params?: Record<string, string | number | boolean>
): Promise<T> {
  let url = `${BASE}${path}`;
  if (params) {
    const qs = new URLSearchParams(
      Object.entries(params)
        .filter(([, v]) => v !== undefined && v !== "")
        .map(([k, v]) => [k, String(v)])
    );
    if (qs.toString()) url += `?${qs}`;
  }
  const token = getToken();
  const headers: Record<string, string> = {};
  if (body) headers["Content-Type"] = "application/json";
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const res = await fetch(url, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) {
    let msg = `Request failed (${res.status})`;
    try {
      const j = await res.json();
      msg = j.detail || j.message || msg;
    } catch {}
    throw new Error(msg);
  }
  if (res.status === 204) return undefined as T;
  return res.json();
}

const get = <T>(path: string, params?: Record<string, string | number | boolean>) =>
  req<T>("GET", path, undefined, params);
const post = <T>(path: string, body?: unknown) => req<T>("POST", path, body);
const put = <T>(path: string, body?: unknown) => req<T>("PUT", path, body);
const del = <T>(path: string) => req<T>("DELETE", path);
const patch = <T>(path: string, body?: unknown) => req<T>("PATCH", path, body);

// ─── Auth ─────────────────────────────────────────────────────────────────────

export const auth = {
  login: (email: string, password: string) =>
    post<{ token: string; user: User }>("/api/auth/login", { email, password }),
  register: (data: { name: string; email: string; password: string; role: string; phone?: string }) =>
    post<{ token: string; user: User }>("/api/auth/register", data),
  me: () => get<User>("/api/auth/me"),
  updateMe: (data: Partial<Pick<User, "name" | "phone">>) => put<User>("/api/auth/me", data),
  resetPassword: (email: string) => post("/api/auth/reset-password", { email }),
};

// ─── Nurses ──────────────────────────────────────────────────────────────────

export const nurses = {
  list: (params?: Record<string, string | number | boolean>) =>
    get<{ data: NurseListItem[]; total: number }>("/api/nurses", params),
  get: (id: string) => get<NurseListItem>(`/api/nurses/${id}`),
  reviews: (id: string) => get<Review[]>(`/api/nurses/${id}/reviews`),
  myProfile: () => get<NurseProfile>("/api/nurses/me/profile"),
  updateProfile: (data: Partial<NurseProfile>) => put<NurseProfile>("/api/nurses/me/profile", data),
  updateAvailability: (availStatus: "available" | "busy" | "offline") =>
    put<NurseProfile>("/api/nurses/me/profile", { availStatus }),
  requestVerification: () => post<{ message: string; verifyStatus: string }>("/api/nurses/me/verification/request"),
  myServices: () => get<NurseService[]>("/api/nurses/me/services"),
  createService: (data: Omit<NurseService, "id" | "nurseProfileId" | "isActive">) =>
    post<NurseService>("/api/nurses/me/services", data),
  updateService: (id: string, data: Partial<NurseService>) =>
    put<NurseService>(`/api/nurses/me/services/${id}`, data),
  deleteService: (id: string) => del(`/api/nurses/me/services/${id}`),
};

// ─── Categories ──────────────────────────────────────────────────────────────

export const categories = {
  list: () => get<Category[]>("/api/categories"),
};

// ─── Addresses ───────────────────────────────────────────────────────────────

export const addresses = {
  list: () => get<Address[]>("/api/addresses"),
  create: (data: AddressCreate) => post<Address>("/api/addresses", data),
  update: (id: string, data: Partial<Address>) => put<Address>(`/api/addresses/${id}`, data),
  delete: (id: string) => del(`/api/addresses/${id}`),
};

// ─── Requests ────────────────────────────────────────────────────────────────

export const requests = {
  list: (params?: Record<string, string | number | boolean>) =>
    get<{ data: ServiceRequest[]; total: number }>("/api/requests", params),
  get: (id: string) => get<ServiceRequest>(`/api/requests/${id}`),
  create: (data: Partial<ServiceRequest>) => post<ServiceRequest>("/api/requests", data),
  updateStatus: (id: string, status: string) =>
    put<ServiceRequest>(`/api/requests/${id}/status`, { status }),
};

// ─── Conversations ───────────────────────────────────────────────────────────

export const conversations = {
  list: () => get<ConversationListItem[]>("/api/conversations"),
  get: (id: string) => get<Conversation>(`/api/conversations/${id}`),
  sendMessage: (id: string, data: { content: string; type?: string; offerAmount?: number }) =>
    post<Message>(`/api/conversations/${id}/messages`, data),
};

// ─── Notifications ───────────────────────────────────────────────────────────

export const notifications = {
  list: () => get<Notification[]>("/api/notifications"),
  markAllRead: () => put("/api/notifications/read-all"),
};

// ─── Reviews ─────────────────────────────────────────────────────────────────

export const reviews = {
  create: (data: {
    requestId: string;
    revieweeId: string;
    rating: number;
    comment?: string;
    qualityRating?: number;
    commRating?: number;
    punctRating?: number;
  }) => post<Review>("/api/reviews", data),
  myReviews: () => get<Review[]>("/api/reviews/my"),
};

// ─── Admin ───────────────────────────────────────────────────────────────────

export const adminApi = {
  stats: () => get<AdminStats>("/api/admin/stats"),
  users: (params?: Record<string, string | number>) =>
    get<PaginatedResponse<AdminUserItem>>("/api/admin/users", params),
  nurses: (params?: Record<string, string | number>) =>
    get<PaginatedResponse<AdminNurseItem>>("/api/admin/nurses", params),
  verifications: (params?: Record<string, string | number>) =>
    get<PaginatedResponse<AdminNurseItem>>("/api/admin/verifications", params),
  verifyNurse: (id: string, status: "approved" | "rejected") =>
    put(`/api/admin/nurses/${id}/verify`, { status }),
  reports: (params?: Record<string, string | number>) =>
    get<PaginatedResponse<Report>>("/api/admin/reports", params),
  updateReport: (id: string, status: string) =>
    patch(`/api/admin/reports/${id}`, { status }),
  seed: () => post("/api/admin/seed"),
  createCategory: (data: Partial<Category>) =>
    post<Category>("/api/categories", data),
  deleteCategory: (id: string) => del(`/api/categories/${id}`),
};
