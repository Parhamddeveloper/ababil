import { Bell, ChevronDown, Headset, Menu, Search } from "lucide-react";
import { useEffect, useRef } from "react";

type Props = {
  loading: boolean;
  reference?: string;
  search: (value: string) => void;
  onUnread: () => void;
};

export default function Header({ reference = "", search, onUnread, loading }: Props) {
  const input = useRef<HTMLInputElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const latestSearch = useRef(search);

  useEffect(() => {
    latestSearch.current = search;
  }, [search]);

  useEffect(() => {
    if (input.current) input.current.value = reference;
  }, [reference]);

  useEffect(() => {
    function focusSearch(event: KeyboardEvent) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        const target = input.current?.offsetWidth ? input.current : document.getElementById("reference");
        target?.closest("details")?.setAttribute("open", "");
        target?.focus();
      }
    }
    window.addEventListener("keydown", focusSearch);
    return () => {
      clearTimeout(timer.current);
      window.removeEventListener("keydown", focusSearch);
    };
  }, []);

  return (
    <header className="lg:border-b lg:border-blue-100">
      <div className="mx-auto flex h-16 max-w-screen-2xl items-center gap-2 px-4 lg:gap-3">
        <button popoverTarget="navigation" title="Menu">
          <Menu className="size-5 lg:size-6" />
          <span className="sr-only">Menu</span>
        </button>
        <nav id="navigation" popover="auto" className="m-4 rounded-xl bg-white p-4 text-navy shadow-lg">
          <a className="block p-2" href="#filters">Filters</a>
          <a className="block p-2" href="#requests">Support Requests</a>
        </nav>
        <Headset className="size-7 shrink-0 sm:ml-3 lg:size-11" />
        <div className="mr-auto">
          <h1 className="text-lg font-extrabold leading-tight sm:text-xl lg:text-3xl">
            Support Center
          </h1>
          <p className="hidden text-purple-900 lg:block">
            Manage and track all your support requests
          </p>
        </div>
        <form
          className="hidden h-11 w-1/4 items-center xl:w-1/3 gap-3 rounded-xl border border-slate-300 bg-slate-50 px-3 shadow-xs focus-within:ring-2 focus-within:ring-sky-700 lg:flex"
          onSubmit={event => {
            event.preventDefault();
            if (loading) return;
            clearTimeout(timer.current);
            search(input.current?.value ?? "");
          }}
        >
          <button disabled={loading}><Search size={20} /><span className="sr-only">Search</span></button>
          <label htmlFor="quick-search" className="sr-only">Search by reference or PO</label>
          <input
            id="quick-search"
            ref={input}
            type="search"
            name="reference"
            defaultValue={reference}
            onChange={event => {
              const value = event.target.value;
              clearTimeout(timer.current);
              timer.current = setTimeout(() => latestSearch.current(value), 400);
            }}
            className="min-w-0 flex-1 truncate placeholder:text-blue-950 focus:outline-0"
            placeholder="Search by reference or PO..."
          />
          <kbd className="hidden rounded border border-slate-300 px-1 text-xs xl:block">Ctrl + K</kbd>
        </form>
        <button title="Unread requests" onClick={onUnread} className="relative cursor-pointer sm:mx-4">
          <Bell className="size-5 lg:size-7" />
          <span className="sr-only">Show unread requests</span>
        </button>
        <button popoverTarget="account" className="flex items-center gap-2 rounded-xl bg-blue-50 pr-2 lg:gap-3 lg:rounded-none lg:border-l lg:border-slate-300 lg:bg-transparent lg:pl-5">
          <b className="grid size-8 place-items-center rounded-full bg-blue-600 text-sm lg:size-10 lg:text-base text-white">
            AN
          </b>
          <span className="hidden text-left lg:block">
            <strong>Ali Navid</strong>
            <br />
            Operations
          </span>
          <ChevronDown size={18} />
        </button>
        <div popover="auto" id="account" className="mt-16 mr-4 ml-auto rounded-xl bg-white p-4 text-navy shadow-lg">
          <strong>Ali Navid</strong>
          <p>Operations</p>
        </div>
      </div>
    </header>
  );
}
