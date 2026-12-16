import { useState } from "react";
import RequestDetails from "./RequestDetails";
import {
  ArrowDown,
  BedDouble,
  Building2,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Eye,
  Flag,
  List,
  Plane,
  TrainFront,
  UserRound,
} from "lucide-react";

import type { SupportRequest, RequestsResponse } from "@/lib/requests";

const services = {
  flight: { icon: Plane, color: "bg-blue-600" },
  hotel: { icon: BedDouble, color: "bg-sky-500" },
  rail: { icon: TrainFront, color: "bg-purple-500" },
  other: { icon: Building2, color: "bg-slate-400" },
};

function formatRequest(request: SupportRequest) {
  const created = new Date(request.createdAt);

  return {
    request,
    ...services[request.category],
    ref: request.reference,
    po: request.poNumber,
    title: request.category + " – " + request.type.replaceAll("_", " "),
    detail: request.subject,
    date: created.toLocaleDateString("en-GB", { dateStyle: "medium", timeZone: "UTC" }),
    time: created.toLocaleTimeString("en-GB", { timeStyle: "short", timeZone: "UTC" }),
    priority: request.priority,
    agent: request.agentName ?? request.assignedTo ?? "—",
    status: request.status,
  };
}

const priorityColors = {
  high: "bg-red-100 text-red-700",
  medium: "bg-amber-100 text-amber-800",
  low: "bg-green-100 text-green-800",
};

const statusColors = {
  open: "bg-blue-100 text-blue-800",
  in_process: "bg-green-100 text-green-800",
  need_reply: "bg-blue-100 text-blue-800",
  closed: "bg-slate-200 text-navy",
};

const badge =
  "flex items-center justify-center gap-1 rounded-full capitalize px-1.5 py-1 font-bold whitespace-nowrap sm:px-3 lg:gap-2";

type Props = {
  data: RequestsResponse;
  filters: Record<string, string>;
  update: (changes: Record<string, string>) => void;
};

function Pagination({ data, filters, update }: Props) {
  const page = Number(filters.page);
  const size = Number(filters.pageSize);
  const total = data.pagination.totalItems ?? data.pagination.totalCount ?? data.items.length;
  const pages = data.pagination.totalPages || Math.ceil(total / size);
  const start = (page - 1) * size;
  const first = Math.max(1, Math.min(page - 1, pages - 3));
  const buttons = Array.from({ length: Math.min(4, pages) }, (_, index) => first + index);
  const pageButton = "grid size-8 cursor-pointer place-items-center rounded-lg border border-slate-300 disabled:opacity-40 lg:size-9";

  function goTo(number: number) {
    update({ page: String(number) });
  }

  return (
    <footer className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-blue-100 pt-3 text-sm lg:text-base">
      <span>Showing {start + 1} – {start + data.items.length} of {total} requests</span>
      <div className="order-last flex w-full justify-center gap-1 lg:order-none lg:w-auto lg:gap-2">
        <button title="First page" disabled={page === 1} onClick={() => goTo(1)} className={pageButton}>
          <ChevronsLeft size={18} />
        </button>
        <button title="Previous page" disabled={page === 1} onClick={() => goTo(page - 1)} className={pageButton}>
          <ChevronLeft size={18} />
        </button>
        {buttons.map(number => (
          <button key={number} onClick={() => goTo(number)}
            className={`${pageButton} ${number === page ? "bg-blue-600 text-white" : "bg-white"}`}>
            {number}
          </button>
        ))}
        <button title="Next page" disabled={page >= pages} onClick={() => goTo(page + 1)} className={pageButton}>
          <ChevronRight size={18} />
        </button>
        <button title="Last page" disabled={page >= pages} onClick={() => goTo(pages)} className={pageButton}>
          <ChevronsRight size={18} />
        </button>
      </div>
      <label className="flex items-center gap-2">
        Rows per page:
        <select value={size} onChange={event => update({ pageSize: event.target.value })}
          className="rounded-lg border border-slate-300 bg-white px-2 py-1 lg:px-3 lg:py-2">
          {[5, 10, 20, 50, 100].map(value => <option key={value}>{value}</option>)}
        </select>
      </label>
    </footer>
  );
}

export default function Requests({ data, filters, update }: Props) {
  const [selected, setSelected] = useState<SupportRequest | null>(null);
  const requests = data.items.map(formatRequest);
  const { pagination } = data;
  const total =
    pagination.totalItems ?? pagination.totalCount ?? requests.length;

  return (
    <section>
      <div className="mt-3 mb-2 flex items-center justify-between lg:mt-6 lg:mb-4">
        <h2 className="flex items-center gap-2 font-extrabold sm:text-lg lg:text-2xl">
          <List className="hidden h-9 w-11 rounded-xl bg-blue-50 p-1 lg:block" />
          Support Requests ({total})
        </h2>
        <div className="flex items-center gap-1 rounded-xl border border-slate-300 bg-white px-2 py-1 text-xs font-bold sm:text-sm lg:gap-3 lg:px-3 lg:py-2 lg:text-base">
          <select title="Sort by" value={filters.sortBy} onChange={event => update({ sortBy: event.target.value })}>
            <option value="createdAt">Creation Date</option>
            <option value="updatedAt">Updated Date</option>
            <option value="priority">Priority</option>
            <option value="reference">Reference</option>
          </select>
          <button title="Reverse order" className="cursor-pointer"
            onClick={() => update({ sortDirection: filters.sortDirection === "asc" ? "desc" : "asc" })}>
            <ArrowDown size={16} className={filters.sortDirection === "asc" ? "rotate-180" : ""} />
          </button>
        </div>
      </div>

      <div className="grid gap-2">
        {requests.map(
          ({
            ref,
            po,
            request,
            icon: Icon,
            title,
            detail,
            color,
            date,
            time,
            priority,
            agent,
            status,
          }) => (
            <button
              key={ref}
              onClick={() => setSelected(request)}
              className="flex min-w-0 cursor-pointer items-center gap-2 rounded-xl bg-white px-2 py-1.5 text-left text-xs leading-tight shadow-md shadow-blue-100 hover:bg-blue-50 lg:gap-4 lg:px-3 lg:text-sm lg:leading-tight xl:text-base xl:leading-tight"
            >
              <span
                className={`w-1.5 self-stretch rounded-full lg:w-2.5 ${color}`}
              />

              <span className="grid flex-1 grid-cols-12 items-center gap-y-0.5 lg:grid-cols-24">
                <span className="col-span-5 lg:col-span-3">
                  <strong className="font-extrabold text-blue-700">
                    Ref: {ref}
                  </strong>
                  <span className="block">
                    <b>PO:</b> {po}
                  </span>
                </span>
                <span className="order-3 col-span-full flex items-center gap-2 lg:order-none lg:col-span-6 lg:border-l lg:border-blue-100 lg:pl-4 xl:gap-5">
                  <Icon
                    className={`size-5 text-blue-700 lg:size-6 ${Icon === Plane ? "rotate-12 fill-current" : ""}`}
                  />
                  <span className="min-w-0">
                    <strong className="font-extrabold capitalize">
                      {title}
                    </strong>
                    <span className="block truncate text-blue-950">{detail}</span>
                  </span>
                </span>
                <span className="order-4 col-span-6 flex items-center gap-1 sm:gap-2 lg:order-none lg:col-span-4 xl:gap-3">
                  <CalendarDays className="size-4 lg:size-5" />
                  {date}
                  <span>{time}</span>
                </span>
                <span
                  className={`${badge} col-span-3 justify-self-center lg:justify-self-start ${priorityColors[priority]}`}
                >
                  <Flag className="size-3 lg:size-4" />
                  {priority}
                </span>
                <span className="order-5 col-span-6 flex items-center gap-2 border-l border-slate-300 pl-4 lg:order-none lg:col-span-3 lg:border-0 lg:pl-0">
                  <UserRound className="size-4 lg:size-5" />
                  {agent}
                </span>
                <span
                  className={`${badge} col-span-4 min-w-14 justify-self-end lg:min-w-24 lg:justify-self-start ${statusColors[status]}`}
                >
                  {status.replaceAll("_", " ")}
                </span>
                <Eye className="hidden size-5 lg:block" />
              </span>
              <ChevronRight className="size-4 lg:hidden" />
            </button>
          ),
        )}
      </div>
      {selected && (
        <RequestDetails request={selected} onClose={() => setSelected(null)} />
      )}
      {requests.length === 0 ? (
        <p className="py-8 text-center">No requests found.</p>
      ) : (
        <Pagination data={data} filters={filters} update={update} />
      )}
    </section>
  );
}
