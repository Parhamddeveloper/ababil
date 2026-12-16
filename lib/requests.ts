export type SupportRequest = {
  reference: string;
  poNumber: string;
  category: "flight" | "hotel" | "rail" | "other";
  type: string;
  subject: string;
  description?: string;
  createdAt: string;
  priority: "low" | "medium" | "high";
  status: "open" | "in_process" | "need_reply" | "closed";
  unread: boolean;
  updatedAt: string;
  assignedTo?: string;
  agentName?: string;
};

export type RequestsResponse = {
  items: SupportRequest[];
  statusCounts: Record<string, number>;
  pagination: {
    totalItems?: number;
    totalCount?: number;
    totalPages: number;
  };
};


export const useMockData = process.env.NODE_ENV === "development" && process.env.USE_MOCK_DATA === "true";

const baseUrl = "https://ababilb2b.ir/api/mock/support";

async function getTypes(category: string): Promise<string[]> {
  const response = await fetch(baseUrl + "/metadata", {
    cache: "force-cache",
    signal: AbortSignal.timeout(10000),
  });
  if (!response.ok) return [];

  const metadata = await response.json();
  const types = metadata.types ?? metadata.requestTypes;
  const options = Array.isArray(types) ? types : types?.[category] ?? [];
  return options.map((option: string | { value: string }) =>
    typeof option === "string" ? option : option.value
  ).filter(Boolean);
}

export async function getRequests(query: URLSearchParams): Promise<(RequestsResponse & { types: string[] }) | null> {
  if (useMockData) {
    const { getMockRequests } = await import("./mockData");
    return getMockRequests(query);
  }

  try {
    const [response, types] = await Promise.all([
      fetch(baseUrl + "/requests?" + query, { signal: AbortSignal.timeout(10000) }),
      getTypes(query.get("category") ?? "").catch(() => []),
    ]);
    if (!response.ok) return null;
    const data = await response.json();
    if (!Array.isArray(data.items) || !data.pagination) return null;
    return { ...data, types };
  } catch {
    return null;
  }
}
