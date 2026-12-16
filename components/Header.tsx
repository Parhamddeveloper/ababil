import { Bell, ChevronDown, Headset, Menu, Search } from "lucide-react";

type Props = {
  reference?: string;
  search: (value: string) => void;
};

export default function Header({ reference, search }: Props) {
  return (
    <header className="lg:border-b lg:border-blue-100">
      <div className="mx-auto flex h-16 max-w-screen-2xl items-center gap-2 px-4 lg:gap-3">
        <button>
          <Menu className="size-5 lg:size-6" />
        </button>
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
          className="hidden h-11 w-1/4 items-center xl:w-1/3 gap-3 rounded-xl border border-slate-300 bg-slate-50 px-3 shadow-xs lg:flex"
          onSubmit={event => {
            event.preventDefault();
            search(String(new FormData(event.currentTarget).get("reference")));
          }}
        >
          <button><Search size={20} /></button>
          <input
            key={reference}
            name="reference"
            defaultValue={reference}
            className="min-w-0 flex-1 truncate placeholder:text-blue-950 focus:outline-0"
            placeholder="Search by reference or PO..."
          />
        </form>
        <button className="relative sm:mx-4">
          <Bell className="size-5 lg:size-7" />
        </button>
        <button className="flex items-center gap-2 rounded-xl bg-blue-50 pr-2 lg:gap-3 lg:rounded-none lg:border-l lg:border-slate-300 lg:bg-transparent lg:pl-5">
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
      </div>
    </header>
  );
}
