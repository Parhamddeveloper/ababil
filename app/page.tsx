import { Suspense } from "react";
import Dashboard from "@/components/Dashboard";
import { getMetadata, getRequests } from "@/lib/requests";
import RequestSkeleton from "@/components/RequestSkeleton";

async function SupportCenter({ searchParams }: PageProps<"/">) {
  const params = await searchParams;
  const query = new URLSearchParams();
  for (const key of [
    "category",
    "status",
    "reference",
    "priority",
    "type",
    "fromDate",
    "toDate",
    "sortBy",
  ]) {
    const value = params[key];
    if (typeof value === "string" && value.trim()) query.set(key, value.trim());
  }
  if (params.unread === "true") query.set("unread", "true");
  if (
    typeof params.scenario === "string" &&
    ["slow", "empty", "error", "rate_limit"].includes(params.scenario)
  ) {
    query.set("scenario", params.scenario);
  }
  if (!query.has("sortBy")) query.set("sortBy", "createdAt");
  query.set("sortDirection", params.sortDirection === "asc" ? "asc" : "desc");
  query.set("page", String(Math.max(1, parseInt(String(params.page)) || 1)));
  query.set(
    "pageSize",
    [5, 10, 20, 50, 100].includes(Number(params.pageSize))
      ? String(params.pageSize)
      : "10",
  );

  const [metadata, result] = await Promise.all([
    getMetadata(),
    getRequests(query),
  ]);
  return (
    <Dashboard
      metadata={metadata}
      data={result.data}
      retryAfter={result.retryAfter}
      filters={Object.fromEntries(query)}
    />
  );
}

export default function Home(props: PageProps<"/">) {
  return (
    <Suspense
      fallback={
        <main className="mx-auto max-w-screen-2xl p-4">
          <RequestSkeleton />
        </main>
      }
    >
      <SupportCenter {...props} />
    </Suspense>
  );
}
