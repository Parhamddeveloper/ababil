"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  BedDouble, Building2, CircleCheck, FolderClosed, Mail,
  MessageCircle, Plane, Plus, RefreshCw, Ticket,
} from "lucide-react";
import Header from "./Header";
import Filters from "./Filters";
import Requests from "./Requests";
import type { RequestsResponse } from "@/lib/requests";

const services = [
  { label: "Flight", icon: Plane },
  { label: "Hotel", icon: BedDouble },
  { label: "Rail", icon: Ticket },
  { label: "Other", icon: Building2 },
];

const statuses = [
  { value: "unread", label: "Unread", icon: Mail },
  { value: "open", label: "Open", icon: FolderClosed },
  { value: "in_process", label: "In Process", icon: RefreshCw },
  { value: "need_reply", label: "Need Reply", icon: MessageCircle },
  { value: "closed", label: "Close", icon: CircleCheck },
];

const activeTab = "bg-sky-600 text-white shadow-sm";
const inactiveTab = "bg-blue-100";

type Props = {
  data: (RequestsResponse & { types: string[] }) | null;
  filters: Record<string, string>;
  mock: boolean;
};

export default function Dashboard({ data, filters, mock }: Props) {
  const router = useRouter();
  const [loading, startTransition] = useTransition();

  function update(changes: Record<string, string>) {
    const query = new URLSearchParams(filters);
    query.delete("page");
    for (const [key, value] of Object.entries(changes)) {
      if (value.trim()) query.set(key, value.trim());
      else query.delete(key);
    }
    startTransition(() => router.push("/?" + query, { scroll: false }));
  }

  return (
    <>
      <Header reference={filters.reference} search={reference => update({ reference })} />
      <main className="mx-auto max-w-screen-2xl px-4 pb-8 lg:px-5 lg:py-4">
        {mock && <p className="mb-2 text-sm text-amber-800">Demo data · Local development</p>}
        <div className="flex flex-col gap-3 lg:flex-row lg:gap-8">
          <div className="flex flex-1 gap-1 lg:gap-2">
            {services.map(({ label, icon: Icon }) => {
              const category = label.toLowerCase();
              const active = filters.category === category;
              return (
                <button
                  key={category}
                  onClick={() => update({ category: active ? "" : category, type: "" })}
                  className={`flex h-9 flex-1 cursor-pointer items-center justify-center gap-1 rounded-xl text-sm font-bold lg:h-12 lg:gap-4 lg:text-xl ${active ? activeTab : inactiveTab}`}
                >
                  <Icon className={`size-5 lg:size-7 ${Icon === Plane ? "rotate-12 fill-current" : ""}`} />
                  {label}
                </button>
              );
            })}
          </div>
          <button disabled className="flex h-9 items-center justify-center gap-2 rounded-xl bg-sky-600 font-bold text-white shadow-sm lg:h-12 lg:w-45 lg:text-lg">
            <Plus />New Request
          </button>
        </div>

        <Filters filters={filters} types={data?.types ?? []} update={update} />

        <div className="flex gap-1 overflow-x-auto pb-2 lg:gap-2 lg:pb-0">
          {statuses.map(({ label, value, icon: Icon }) => {
            const unread = value === "unread";
            const active = unread ? filters.unread === "true" : filters.status === value;
            return (
              <button
                key={value}
                onClick={() => update(unread ? { unread: active ? "" : "true" } : { status: active ? "" : value })}
                className={`flex h-8 flex-1 cursor-pointer items-center justify-center gap-4 rounded-xl px-3 text-sm font-bold whitespace-nowrap lg:h-11 lg:text-lg ${active ? activeTab : inactiveTab}`}
              >
                <Icon className="hidden lg:block" />
                {label} ({data?.statusCounts?.[value] ?? 0})
              </button>
            );
          })}
        </div>

        {loading ? (
          <p className="py-8 text-center">Loading requests...</p>
        ) : data ? (
          <Requests data={data} filters={filters} update={update} />
        ) : (
          <div className="mt-6 rounded-xl bg-white p-6 text-center">
            <p>Could not load support requests.</p>
            <button onClick={() => startTransition(() => router.refresh())} className="mt-2 cursor-pointer text-blue-700 underline">
              Try again
            </button>
          </div>
        )}
      </main>
    </>
  );
}
