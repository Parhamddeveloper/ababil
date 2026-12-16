import { Suspense } from "react";
import Dashboard from "@/components/Dashboard";
import { getRequests, useMockData } from "@/lib/requests";

async function SupportCenter({ searchParams }: PageProps<"/">) {
  const params = await searchParams;
  const query = new URLSearchParams();
  for (const key of ["category", "status", "reference", "priority", "type", "fromDate", "toDate", "sortBy"]) {
    const value = params[key];
    if (typeof value === "string" && value.trim()) query.set(key, value.trim());
  }
  if (params.unread === "true") query.set("unread", "true");
  if (!query.has("sortBy")) query.set("sortBy", "createdAt");
  query.set("sortDirection", params.sortDirection === "asc" ? "asc" : "desc");
  query.set("page", String(Math.max(1, parseInt(String(params.page)) || 1)));
  query.set("pageSize", [5, 10, 20, 50, 100].includes(Number(params.pageSize)) ? String(params.pageSize) : "10");

  const data = await getRequests(query);
  return <Dashboard data={data} filters={Object.fromEntries(query)} mock={useMockData} />;
}

export default function Home(props: PageProps<"/">) {
  return (
    <Suspense fallback={<p className="py-8 text-center">Loading requests...</p>}>
      <SupportCenter {...props} />
    </Suspense>
  );
}
