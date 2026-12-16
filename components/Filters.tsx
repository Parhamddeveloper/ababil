import { ChevronUp, RotateCw, Search, SlidersHorizontal } from "lucide-react";
import type { Metadata } from "@/lib/requests";

const field = "mt-1 flex w-full h-8 items-center gap-1 rounded-lg border border-slate-300 bg-white px-1 text-xs font-normal sm:gap-2 sm:px-3 sm:text-sm lg:h-9.5 lg:gap-3 lg:text-base";
const button = "flex h-8 cursor-pointer items-center justify-center gap-2 rounded-lg font-bold disabled:cursor-wait disabled:opacity-50 lg:h-9.5";

type Props = {
  loading: boolean;
  filters: Record<string, string>;
  metadata: Metadata;
  update: (changes: Record<string, string>) => void;
};

export default function Filters({ filters, metadata, update, loading }: Props) {
  const categories = metadata.categories.filter(item => !filters.category || item.value === filters.category);
  const types = categories.flatMap(item => item.types);
  const uniqueTypes = new Map(types.map(type => [type.value, type.label]));

  return (
    <details id="filters" open className="group my-3 overflow-hidden rounded-xl border-2 border-white shadow-md shadow-blue-100 lg:my-4 lg:border-4">
      <summary className="flex h-8 cursor-pointer items-center gap-3 bg-blue-100/70 px-3 text-lg font-extrabold lg:h-9 lg:gap-6 lg:px-5 lg:text-xl">
        <SlidersHorizontal className="size-5 lg:size-6" />
        Filters
        <ChevronUp className="rotate-180 group-open:rotate-0 ml-auto size-5 lg:size-6" />
      </summary>
      <form
        key={JSON.stringify(filters)}
        className="grid grid-cols-2 items-end gap-2 p-2 text-sm font-bold lg:grid-cols-24 lg:gap-x-5 lg:gap-y-2 lg:px-4 lg:pb-4 lg:text-lg lg:leading-tight"
        onSubmit={event => {
          event.preventDefault();
          if (loading) return;
          const fields = new FormData(event.currentTarget);
          update(Object.fromEntries(fields) as Record<string, string>);
        }}
        onReset={event => {
          if (loading) {
            event.preventDefault();
            return;
          }
          event.currentTarget.toDate.min = "";
          update({ reference: "", fromDate: "", toDate: "", priority: "", type: "" });
        }}
      >
        <fieldset className="col-span-2 lg:col-span-11">
          <legend>Creation Date</legend>
          <div className={field}>
            <label htmlFor="fromDate" className="sr-only">From Date</label>
            <input id="fromDate" type="date" name="fromDate" title="From Date" defaultValue={filters.fromDate} className="min-w-0 flex-1"
              onChange={event => event.target.form!.toDate.min = event.target.value} />
            –
            <label htmlFor="toDate" className="sr-only">To Date</label>
            <input id="toDate" type="date" name="toDate" title="To Date" defaultValue={filters.toDate} min={filters.fromDate} className="min-w-0 flex-1" />
          </div>
        </fieldset>
        <label className="col-span-2 lg:col-span-13">
          Reference (SR / PO)
          <span className={field}>
            <Search size={18} />
            <input id="reference" className="min-w-0 flex-1" name="reference" defaultValue={filters.reference} placeholder="Enter Reference / PO Number" />
          </span>
        </label>
        <label className="lg:col-span-7">
          Priority
          <select className={field} name="priority" defaultValue={filters.priority}>
            <option value="">All Priorities</option>
            {metadata.priorities.map(item => (
              <option key={item.value} value={item.value}>{item.label}</option>
            ))}
          </select>
        </label>
        <label className="lg:col-span-8">
          Type
          <select className={field} name="type" defaultValue={filters.type}>
            <option value="">All Types</option>
            {Array.from(uniqueTypes, ([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </label>
        <button type="submit" disabled={loading} className={`${button} bg-sky-700 text-white lg:col-span-4 lg:col-start-17`}>
          <Search size={20} />Search
        </button>
        <button type="reset" disabled={loading} className={`${button} border border-slate-300 bg-white lg:col-span-4`}>
          <RotateCw size={20} />Reset
        </button>
      </form>
    </details>
  );
}
