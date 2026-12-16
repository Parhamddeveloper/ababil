import { useEffect, useRef, useState, type FormEvent } from "react";
import { baseUrl, type Metadata } from "@/lib/requests";

type Props = {
  metadata: Metadata;
  category?: string;
  onClose: () => void;
};

const field = "mt-1 w-full rounded-lg border border-slate-300 bg-white p-2 font-normal";
const button = "cursor-pointer rounded-lg px-4 py-2 font-bold disabled:opacity-50";

export default function NewRequest({ metadata, category, onClose }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [service, setService] = useState(category || metadata.categories[0].value);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [requestId, setRequestId] = useState("");
  const types = metadata.categories.find(item => item.value === service)?.types ?? [];

  useEffect(() => {
    dialog.current?.showModal();
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const body = Object.fromEntries(fields);

    for (const value of Object.values(body)) {
      if (!String(value).trim()) {
        setError("Please complete all fields.");
        return;
      }
    }

    setSending(true);
    setError("");

    try {
      const response = await fetch(baseUrl + "/requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(10000),
      });

      if (!response.ok) {
        setError(response.status === 429
          ? "Too many requests. Please wait before trying again."
          : "Could not submit the request. Check the fields and try again.");
        return;
      }

      const result = await response.json();
      setRequestId(result.id);
    } catch {
      setError("Could not reach the server. Please try again.");
    } finally {
      setSending(false);
    }
  }

  return (
    <dialog
      ref={dialog}
      onClose={onClose}
      onCancel={event => { if (sending) event.preventDefault(); }}
      className="m-auto w-11/12 max-w-lg rounded-2xl bg-white text-navy shadow-xl backdrop:bg-slate-950/40"
    >
      <h2 className="bg-blue-50 px-5 py-4 text-xl font-bold">New Request</h2>
      {requestId ? (
        <div className="space-y-3 p-5">
          <h3 className="text-lg font-bold text-green-800">Test request submitted</h3>
          <p>Simulation ID: {requestId}</p>
          <p>The test API does not save requests. This entry will not appear in the list.</p>
          <button className={`${button} w-full bg-sky-700 text-white`} onClick={onClose}>Close</button>
        </div>
      ) : (
        <form onSubmit={submit} className="space-y-4 p-5">
          <p className="text-sm text-slate-600">Test API · Use demo data only. Requests are not saved.</p>
          <fieldset disabled={sending} className="grid grid-cols-2 gap-3 font-bold">
            <label>
              Category
              <select name="category" className={field} value={service} onChange={event => setService(event.target.value)}>
                {metadata.categories.map(item => (
                  <option key={item.value} value={item.value}>{item.label}</option>
                ))}
              </select>
            </label>
            <label>
              Type
              <select key={service} name="type" className={field} required>
                {types.map(item => <option key={item.value} value={item.value}>{item.label}</option>)}
              </select>
            </label>
            <label>
              Priority
              <select name="priority" className={field} defaultValue="medium">
                {metadata.priorities.map(item => (
                  <option key={item.value} value={item.value}>{item.label}</option>
                ))}
              </select>
            </label>
            <label>
              PO number
              <input name="poNumber" className={field} placeholder="PO13600001" required />
            </label>
            <label className="col-span-2">
              Subject
              <input name="subject" className={field} required />
            </label>
            <label className="col-span-2">
              Description
              <textarea name="description" rows={4} className={field} required />
            </label>
          </fieldset>
          {error && <p className="text-red-700">{error}</p>}
          <div className="flex justify-end gap-3">
            <button type="button" disabled={sending} onClick={onClose} className={`${button} border border-slate-300`}>
              Cancel
            </button>
            <button disabled={sending} className={`${button} bg-sky-700 text-white`}>
              {sending ? "Submitting..." : "Submit Request"}
            </button>
          </div>
        </form>
      )}
    </dialog>
  );
}
