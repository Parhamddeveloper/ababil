export const baseUrl = "https://ababilb2b.ir/api/mock/support";

export type SupportRequest = {
  reference: string;
  poNumber: string;
  category: "flight" | "hotel" | "rail" | "other";
  title: string;
  subtitle: string;
  createdAt: string;
  priority: "low" | "medium" | "high";
  status: "open" | "in_process" | "need_reply" | "closed";
  isUnread: boolean;
  assignee: { displayName: string } | null;
};

export type Option = { value: string; label: string };

export type Metadata = {
  categories: (Option & { types: Option[] })[];
  priorities: Option[];
  statuses: Option[];
};

export type RequestsResponse = {
  items: SupportRequest[];
  statusCounts: Record<string, number>;
  pagination: {
    totalItems: number;
    totalPages: number;
  };
};

export async function getMetadata(): Promise<Metadata | null> {
  try {
    const response = await fetch(baseUrl + "/metadata", {
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(10000),
    });
    if (!response.ok) return null;
    return await response.json();
  } catch {
    return null;
  }
}

export async function getRequests(query: URLSearchParams) {
  const url = baseUrl + "/requests?" + query;
  const load = () => fetch(url, {
    cache: "no-store",
    signal: AbortSignal.timeout(10000),
  });

  try {
    let response = await load();
    if (response.status === 503) {
      await new Promise(resolve => setTimeout(resolve, 1000));
      response = await load();
    }
    if (response.status === 429) {
      return { data: null, retryAfter: Number(response.headers.get("Retry-After")) || 5 };
    }
    if (!response.ok) return { data: null, retryAfter: 0 };

    const data: RequestsResponse = await response.json();
    return { data, retryAfter: 0 };
  } catch {
    return { data: null, retryAfter: 0 };
  }
}
