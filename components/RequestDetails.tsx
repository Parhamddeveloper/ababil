import { useEffect, useRef, useState } from "react";
import { baseUrl, type SupportRequest } from "@/lib/requests";

type Props = {
  request: SupportRequest;
  onClose: () => void;
};

type Details = {
  description: string;
  booking: { provider: string; totalAmount: number; currency: string; bookingStatus: string };
  messages: { id: string; senderName: string; body: string }[];
  attachments: { id: string; fileName: string; sizeBytes: number }[];
  timeline: { status: string; actor: string; createdAt: string }[];
};

export default function RequestDetails({ request, onClose }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [details, setDetails] = useState<Details | null>(null);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    dialog.current?.showModal();
    const controller = new AbortController();

    async function loadDetails() {
      try {
        const response = await fetch(baseUrl + "/requests/" + request.reference, {
          signal: AbortSignal.any([controller.signal, AbortSignal.timeout(10000)]),
        });
        if (response.status === 429) {
          setError("Too many requests. Wait a few seconds and try again.");
          return;
        }
        if (!response.ok) throw new Error();
        setDetails(await response.json());
      } catch {
        if (!controller.signal.aborted) setError("Could not load additional details.");
      }
    }

    loadDetails();
    return () => controller.abort();
  }, [request.reference, attempt]);

  return (
    <dialog
      ref={dialog}
      onClose={onClose}
      className="m-auto max-h-9/10 w-11/12 max-w-lg rounded-2xl bg-white text-navy shadow-xl backdrop:bg-slate-950/40"
    >
      <div className="bg-blue-50 px-5 py-4">
        <p className="font-bold text-blue-700">{request.reference}</p>
        <h2 className="text-xl font-bold">{request.title}</h2>
        <p>{request.subtitle}</p>
      </div>
      <div className="space-y-4 p-5">
        <dl className="grid grid-cols-2 gap-2">
          <dt>PO number</dt>
          <dd>{request.poNumber}</dd>
          <dt>Status</dt>
          <dd className="capitalize">{request.status.replaceAll("_", " ")}</dd>
          <dt>Priority</dt>
          <dd className="capitalize">{request.priority}</dd>
          <dt>Assigned to</dt>
          <dd>{request.assignee?.displayName ?? "Unassigned"}</dd>
          <dt>Created (UTC)</dt>
          <dd>{new Date(request.createdAt).toLocaleString("en-GB", { timeZone: "UTC" })}</dd>
        </dl>

        {error && (
          <div>
            <p className="text-red-700">{error}</p>
            <button className="cursor-pointer text-blue-700 underline" onClick={() => {
              setError("");
              setAttempt(attempt + 1);
            }}>Try again</button>
          </div>
        )}
        {!details && !error && <p>Loading details...</p>}
        {details && (
          <>
            <p>{details.description}</p>
            <div className="rounded-lg bg-blue-50 p-3">
              <h3 className="font-bold">Booking</h3>
              <p>{details.booking.provider} · {details.booking.totalAmount} {details.booking.currency}</p>
              <p className="capitalize">{details.booking.bookingStatus.replaceAll("_", " ")}</p>
            </div>
            <details>
              <summary className="cursor-pointer font-bold">Messages ({details.messages.length})</summary>
              {details.messages.map(message => (
                <div key={message.id} className="mt-2 rounded-lg bg-slate-50 p-3">
                  <strong>{message.senderName}</strong>
                  <p>{message.body}</p>
                </div>
              ))}
            </details>
            <details>
              <summary className="cursor-pointer font-bold">Status history</summary>
              {details.timeline.map(event => (
                <p key={event.createdAt} className="mt-2 capitalize">
                  {event.status.replaceAll("_", " ")} · {event.actor} · {event.createdAt.slice(0, 10)}
                </p>
              ))}
            </details>
            <div>
              <h3 className="font-bold">Attachments ({details.attachments.length})</h3>
              {details.attachments.map(file => (
                <p key={file.id}>{file.fileName} · {file.sizeBytes} bytes</p>
              ))}
            </div>
          </>
        )}
        <form method="dialog">
          <button className="w-full cursor-pointer rounded-lg bg-sky-700 py-2 font-bold text-white">
            Close
          </button>
        </form>
      </div>
    </dialog>
  );
}
