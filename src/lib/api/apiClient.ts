const API_BASE_URL =
  process.env.NEXT_PUBLIC_SERVER_API_URL || "http://localhost:5000/api/v1";

function getAuthToken(): string | null {
  if (typeof window === "undefined") return null;
  return (
    localStorage.getItem("terravo_token") ||
    localStorage.getItem("travello_token")
  );
}

export async function fetchApi<T>(
  endpoint: string,
  options?: RequestInit & { throwOnError?: boolean },
): Promise<T | null> {
  try {
    const token = getAuthToken();
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      ...((options?.headers as Record<string, string>) || {}),
    };

    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }

    const res = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers,
    });

    if (!res.ok) {
      let errorData: any = null;
      try {
        errorData = await res.json();
      } catch (_) {}

      console.warn(`API request to ${endpoint} returned status ${res.status}`);

      if (options?.throwOnError || (options?.method && options.method !== 'GET')) {
        const err: any = new Error(
          errorData?.message || `Request failed with status ${res.status}`,
        );
        err.status = res.status;
        err.data = errorData;
        throw err;
      }

      return null;
    }

    const data = await res.json();
    return data.data as T;
  } catch (error) {
    if (options?.throwOnError || (options?.method && options.method !== 'GET')) {
      throw error;
    }
    console.warn(`API fetch error for ${endpoint}:`, error);
    return null;
  }
}

export const Api = {
  getDestinations: () => fetchApi<any[]>("/destinations"),
  getPackages: (params?: {
    type?: string;
    country?: string;
    maxPrice?: number;
    search?: string;
    beds?: number;
  }) => {
    const query = new URLSearchParams();
    if (params?.type) query.append("type", params.type);
    if (params?.country) query.append("country", params.country);
    if (params?.maxPrice) query.append("maxPrice", params.maxPrice.toString());
    if (params?.search) query.append("search", params.search);
    if (params?.beds) query.append("beds", params.beds.toString());
    const queryString = query.toString() ? `?${query.toString()}` : "";
    return fetchApi<any[]>(`/packages${queryString}`);
  },
  getPackageById: (id: number | string) => fetchApi<any>(`/packages/${id}`),
  getTransports: (params?: {
    category?: string;
    subCategory?: string;
    hasAc?: boolean | string;
    comfortLevel?: string;
    coachType?: string;
    boatSize?: string;
    seats?: number | string;
    minPrice?: number | string;
    maxPrice?: number | string;
    search?: string;
    origin?: string;
    destination?: string;
  }) => {
    const query = new URLSearchParams();
    if (params?.category && params.category !== "All") query.append("category", params.category);
    if (params?.subCategory && params.subCategory !== "All") query.append("subCategory", params.subCategory);
    if (params?.hasAc !== undefined && params.hasAc !== "") query.append("hasAc", String(params.hasAc));
    if (params?.comfortLevel && params.comfortLevel !== "All") query.append("comfortLevel", params.comfortLevel);
    if (params?.coachType && params.coachType !== "All") query.append("coachType", params.coachType);
    if (params?.boatSize && params.boatSize !== "All") query.append("boatSize", params.boatSize);
    if (params?.seats) query.append("seats", String(params.seats));
    if (params?.minPrice) query.append("minPrice", String(params.minPrice));
    if (params?.maxPrice) query.append("maxPrice", String(params.maxPrice));
    if (params?.origin) query.append("origin", params.origin);
    if (params?.destination) query.append("destination", params.destination);
    if (params?.search) query.append("search", params.search);
    const queryString = query.toString() ? `?${query.toString()}` : "";
    return fetchApi<any[]>(`/transports${queryString}`);
  },
  getTransportRecommendation: (criteria: any) =>
    fetchApi<any>("/transports/recommend", {
      method: "POST",
      body: JSON.stringify(criteria),
    }),
  getTransportById: (id: number | string) =>
    fetchApi<any>(`/transports/${id}`),
  getProducts: (params?: { category?: string; search?: string }) => {
    const query = new URLSearchParams();
    if (params?.category && params.category !== "All")
      query.append("category", params.category);
    if (params?.search) query.append("search", params.search);
    const queryString = query.toString() ? `?${query.toString()}` : "";
    return fetchApi<any[]>(`/products${queryString}`);
  },
  getProductById: (id: number | string) => fetchApi<any>(`/products/${id}`),
  getProductComments: (productId: number | string) =>
    fetchApi<any[]>(`/products/${productId}/comments`),
  addProductComment: (
    productId: number | string,
    commentData: { content?: string; comment?: string; rating?: number; author?: string; avatar?: string },
  ) =>
    fetchApi<any>(`/products/${productId}/comments`, {
      method: "POST",
      body: JSON.stringify(commentData),
      throwOnError: true,
    }),
  updateProductComment: (
    commentId: number | string,
    data: { content?: string; comment?: string; rating?: number },
  ) =>
    fetchApi<any>(`/products/comments/${commentId}`, {
      method: "PATCH",
      body: JSON.stringify(data),
      throwOnError: true,
    }),
  deleteProductComment: (commentId: number | string) =>
    fetchApi<any>(`/products/comments/${commentId}`, {
      method: "DELETE",
      throwOnError: true,
    }),
  getBlogs: (category?: string) => {
    const query =
      category && category !== "All"
        ? `?category=${encodeURIComponent(category)}`
        : "";
    return fetchApi<any[]>(`/blogs${query}`);
  },
  getBlogById: (id: number) => fetchApi<any>(`/blogs/${id}`),
  addBlogComment: (
    id: number,
    commentData: { author?: string; comment: string; avatar?: string },
  ) =>
    fetchApi<any>(`/blogs/${id}/comments`, {
      method: "POST",
      body: JSON.stringify(commentData),
      throwOnError: true,
    }),
  updateBlogComment: (commentId: number, comment: string) =>
    fetchApi<any>(`/blogs/comments/${commentId}`, {
      method: "PATCH",
      body: JSON.stringify({ comment }),
      throwOnError: true,
    }),
  deleteBlogComment: (commentId: number) =>
    fetchApi<any>(`/blogs/comments/${commentId}`, {
      method: "DELETE",
      throwOnError: true,
    }),
  updateComment: (
    commentId: number | string,
    data: { comment?: string; content?: string; rating?: number },
  ) =>
    fetchApi<any>(`/comments/${commentId}`, {
      method: "PATCH",
      body: JSON.stringify(data),
      throwOnError: true,
    }),
  deleteComment: (commentId: number | string) =>
    fetchApi<any>(`/comments/${commentId}`, {
      method: "DELETE",
      throwOnError: true,
    }),
  createBooking: (bookingPayload: any) =>
    fetchApi<any>("/bookings", {
      method: "POST",
      body: JSON.stringify(bookingPayload),
    }),
  getBookings: () => fetchApi<any[]>("/bookings"),
  getMyBookings: () => fetchApi<any[]>("/bookings/my-bookings"),
  getSpecialOffers: () => fetchApi<any[]>("/packages?isSpecialOffer=true"),
  getTeamMembers: () => fetchApi<any[]>("/team-members"),
  getCoreValues: () => fetchApi<any[]>("/core-values"),
  getSiteContent: (section: string) =>
    fetchApi<any[]>(`/site-content?section=${section}`),
  addToWishlist: (itemType: string, itemId: number) =>
    fetchApi<any>("/wishlist", {
      method: "POST",
      body: JSON.stringify({ itemType, itemId }),
    }),
  removeFromWishlist: (itemType: string, itemId: number) =>
    fetchApi<any>(`/wishlist/${itemType}/${itemId}`, { method: "DELETE" }),
  getMyWishlist: () => fetchApi<any[]>("/wishlist/my-wishlist"),
  checkWishlist: (itemType: string, itemId: number) =>
    fetchApi<{ isIn: boolean }>(`/wishlist/check/${itemType}/${itemId}`),
  subscribeNewsletter: (email: string) =>
    fetchApi<{ id: string; email: string; createdAt: string; isNew: boolean }>(
      '/newsletter/subscribe',
      {
        method: 'POST',
        body: JSON.stringify({ email }),
        throwOnError: true,
      },
    ),
  updateProfile: (data: {
    name?: string;
    phone?: string | null;
    country?: string | null;
    avatar?: string | null;
  }) =>
    fetchApi<any>('/auth/profile', {
      method: 'PATCH',
      body: JSON.stringify(data),
      throwOnError: true,
    }),
  changePassword: (data: {
    currentPassword: string;
    newPassword: string;
  }) =>
    fetchApi<any>('/auth/change-password', {
      method: 'PATCH',
      body: JSON.stringify(data),
      throwOnError: true,
    }),
};

export const api = Api;

