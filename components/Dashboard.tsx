"use client";

import { useOptimistic, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  BedDouble, Building2, CircleCheck, FolderClosed, Mail,
  MessageCircle, Plane, Plus, RefreshCw, Ticket,
} from "lucide-react";
import Header from "./Header";
import Filters from "./Filters";
import Requests from "./Requests";
import NewRequest from "./NewRequest";
import RequestSkeleton from "./RequestSkeleton";
import RequestError from "./RequestError";
import type { Metadata, RequestsResponse } from "@/lib/requests";
import type { LucideIcon } from "lucide-react";

const icons: Record<string, LucideIcon> = {
  flight: Plane, hotel: BedDouble, rail: Ticket, other: Building2,
  unread: Mail, open: FolderClosed, in_process: RefreshCw,
  need_reply: MessageCircle, closed: CircleCheck,
};

const activeTab = "bg-sky-700 text-white shadow-sm";
const inactiveTab = "bg-blue-100";

type Props = {
  data: RequestsResponse | null;
  metadata: Metadata | null;
  retryAfter: number;
  filters: Record<string, string>;
};

export default function Dashboard({ data, metadata, retryAfter, filters: applied }: Props) {
  const router = useRouter();
  const [loading, startTransition] = useTransition();
  const [filters, setFilters] = useOptimistic(applied);
  const [showForm, setShowForm] = useState(false);
  const services = metadata?.categories ?? [];
  const statuses = [
    { value: "unread", label: "Unread" },
    ...(metadata?.statuses ?? []),
  ];

  function update(changes: Record<string, string>, replace = false) {
    const changed = Object.entries(changes).some(
      ([key, value]) => value.trim() !== (filters[key] ?? "")
    );
    if (!changed) return;

    const query = new URLSearchParams(filters);
    query.set("page", "1");
    for (const [key, value] of Object.entries(changes)) {
      if (value.trim()) query.set(key, value.trim());
      else query.delete(key);
    }
    startTransition(() => {
      setFilters(Object.fromEntries(query));
      if (replace) router.replace("/?" + query, { scroll: false });
      else router.push("/?" + query, { scroll: false });
    });
  }

  return (
    <>
      <Header
        loading={loading}
        reference={filters.reference}
        search={reference => update({ reference }, true)}
        onUnread={() => update({ unread: "true", status: "" })}
      />
      <main className="mx-auto max-w-screen-2xl px-4 pb-8 lg:px-5 lg:py-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:gap-8">
          <div className="flex flex-1 gap-1 lg:gap-2">
            {services.map(({ value: category, label }) => {
              const Icon = icons[category] ?? Building2;
              const active = filters.category === category;
              return (
                <button
                  key={category}
                  onClick={() => update({ category: active ? "" : category, type: "" })}
                  className={`flex h-9 flex-1 cursor-pointer items-center justify-center gap-1 rounded-xl text-sm font-bold lg:h-12 lg:gap-4 lg:text-xl ${active ? activeTab : inactiveTab}`}
                >
                  <Icon className={`size-5 lg:size-7 ${Icon === Plane ? "rotate-12 fill-current" : ""}`} />
                  {label}{active && <span className="sr-only"> selected</span>}
                </button>
              );
            })}
          </div>
          <button
            disabled={!metadata}
            onClick={() => setShowForm(true)}
            className="flex h-9 cursor-pointer items-center justify-center gap-2 rounded-xl bg-sky-700 font-bold text-white shadow-sm disabled:opacity-50 lg:h-12 lg:w-45 lg:text-lg"
          >
            <Plus />New Request
          </button>
        </div>

        {showForm && metadata && (
          <NewRequest
            metadata={metadata}
            category={filters.category}
            onClose={() => setShowForm(false)}
          />
        )}

        {metadata && (
          <Filters filters={filters} metadata={metadata} update={update} loading={loading} />
        )}

        <div className="flex gap-1 overflow-x-auto pb-2 lg:gap-2 lg:pb-0">
          {statuses.map(({ label, value }) => {
            const Icon = icons[value] ?? FolderClosed;
            const unread = value === "unread";
            const active = unread ? filters.unread === "true" : filters.status === value;
            return (
              <button
                key={value}
                onClick={() => update(unread ? { unread: active ? "" : "true" } : { status: active ? "" : value })}
                className={`flex h-8 flex-1 cursor-pointer items-center justify-center gap-4 rounded-xl px-3 text-sm font-bold whitespace-nowrap lg:h-11 lg:text-lg ${active ? activeTab : inactiveTab}`}
              >
                <Icon className="hidden lg:block" />
                {label} ({data?.statusCounts?.[value] ?? "–"})
                {active && <span className="sr-only"> selected</span>}
              </button>
            );
          })}
        </div>

        {loading ? (
          <RequestSkeleton />
        ) : data && metadata ? (
          <Requests data={data} filters={filters} update={update} />
        ) : (
          <RequestError retryAfter={retryAfter} retry={() => startTransition(() => router.refresh())} />
        )}
      </main>
    </>
  );
}
