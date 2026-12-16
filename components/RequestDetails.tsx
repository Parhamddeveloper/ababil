import { useEffect, useRef } from "react";
import type { SupportRequest } from "@/lib/requests";

type Props = {
  request: SupportRequest;
  onClose: () => void;
};

export default function RequestDetails({ request, onClose }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    dialog.current?.showModal();
  }, []);

  return (
    <dialog
      ref={dialog}
      onClose={onClose}
      className="m-auto w-11/12 max-w-md rounded-2xl bg-white text-navy shadow-xl backdrop:bg-slate-950/40"
    >
      <div className="bg-blue-50 px-5 py-4">
        <p className="font-bold text-blue-700">{request.reference}</p>
        <h2 className="text-xl font-bold capitalize">
          {request.category} – {request.type.replaceAll("_", " ")}
        </h2>
      </div>
      <div className="space-y-4 p-5">
        <div>
          <h3 className="font-bold">{request.subject}</h3>
          <p className="mt-1 text-slate-600">{request.description}</p>
        </div>
        <dl className="grid grid-cols-2 gap-3 border-t border-slate-200 pt-4">
          <dt>PO number</dt>
          <dd>{request.poNumber}</dd>
          <dt>Status</dt>
          <dd className="capitalize">{request.status.replaceAll("_", " ")}</dd>
          <dt>Priority</dt>
          <dd className="capitalize">{request.priority}</dd>
          <dt>Assigned to</dt>
          <dd>{request.agentName ?? request.assignedTo ?? "—"}</dd>
          <dt>Created (UTC)</dt>
          <dd>{new Date(request.createdAt).toLocaleString("en-GB", { timeZone: "UTC" })}</dd>
        </dl>
        <form method="dialog">
          <button className="w-full cursor-pointer rounded-lg bg-sky-600 py-2 font-bold text-white">
            Close
          </button>
        </form>
      </div>
    </dialog>
  );
}
