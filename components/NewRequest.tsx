import { useEffect, useRef, useState, type FormEvent } from "react";
import { baseUrl, type Metadata } from "@/lib/requests";

type Props = {
  metadata: Metadata;
  category?: string;
  onClose: () => void;
};

const button = "cursor-pointer rounded-lg px-4 py-2 font-bold disabled:opacity-50";

type FieldErrors = Record<string, string>;

function field(error?: string) {
  const colors = error ? "border-red-600 bg-red-50" : "border-slate-300 bg-white";
  return `mt-1 w-full rounded-lg border p-2 font-normal ${colors}`;
}

function validate(body: Record<string, string>) {
  const errors: FieldErrors = {};
  if (!body.category) errors.category = "Choose a category.";
  if (!body.type) errors.type = "Choose a request type.";
  if (!body.priority) errors.priority = "Choose a priority.";
  if (!/^PO[0-9]{8}$/.test(body.poNumber)) {
    errors.poNumber = "Enter PO followed by 8 digits, e.g. PO13600001.";
  }
  if (body.subject.length < 5 || body.subject.length > 120) {
    errors.subject = "Subject must be 5–120 characters.";
  }
  if (body.description.length < 10 || body.description.length > 2000) {
    errors.description = "Description must be 10–2000 characters.";
  }
  return errors;
}

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <span className="mt-1 block text-sm font-medium text-red-700">{message}</span>;
}

export default function NewRequest({ metadata, category, onClose }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [service, setService] = useState(category || metadata.categories[0].value);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [requestId, setRequestId] = useState("");
  const types = metadata.categories.find(item => item.value === service)?.types ?? [];

  useEffect(() => {
    dialog.current?.showModal();
  }, []);

  function showErrors(messages: FieldErrors) {
    setErrors(messages);
    const first = Object.keys(messages)[0];
    if (first) {
      requestAnimationFrame(() => {
        dialog.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      });
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending) return;
    const body: Record<string, string> = {};
    for (const [name, value] of new FormData(event.currentTarget)) {
      body[name] = String(value).trim();
    }
    body.poNumber = body.poNumber.toUpperCase();
    const validation = validate(body);
    setError("");
    showErrors(validation);
    if (Object.keys(validation).length) return;

    setSending(true);

    try {
      const response = await fetch(baseUrl + "/requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(10000),
      });

      if (!response.ok) {
        const result = await response.json().catch(() => null);
        const messages: FieldErrors = {};
        for (const name of Object.keys(body)) {
          const message = result?.errors?.[name]?.[0];
          if (message) messages[name] = message;
        }
        if (Object.keys(messages).length) {
          showErrors(messages);
          return;
        }
        setError(response.status === 429
          ? "Too many requests. Please wait before trying again."
          : result?.error?.message || "Could not submit the request. Please try again.");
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
        <form
          noValidate
          onSubmit={submit}
          onChange={event => {
            const name = event.target.getAttribute("name");
            if (!name) return;
            if (errors[name] || name === "category") {
              const next = { ...errors };
              delete next[name];
              if (name === "category") delete next.type;
              setErrors(next);
            }
          }}
          className="space-y-4 p-5"
        >
          <p className="text-sm text-slate-600">Test API · Use demo data only. Requests are not saved.</p>
          <fieldset disabled={sending} className="grid grid-cols-2 gap-3 font-bold">
            <label>
              Category
              <select name="category" className={field(errors.category)} value={service} onChange={event => setService(event.target.value)}>
                {metadata.categories.map(item => (
                  <option key={item.value} value={item.value}>{item.label}</option>
                ))}
              </select>
              <FieldError message={errors.category} />
            </label>
            <label>
              Type
              <select key={service} name="type" className={field(errors.type)} required>
                {types.map(item => <option key={item.value} value={item.value}>{item.label}</option>)}
              </select>
              <FieldError message={errors.type} />
            </label>
            <label>
              Priority
              <select name="priority" className={field(errors.priority)} defaultValue="medium">
                {metadata.priorities.map(item => (
                  <option key={item.value} value={item.value}>{item.label}</option>
                ))}
              </select>
              <FieldError message={errors.priority} />
            </label>
            <label>
              PO number
              <input name="poNumber" className={field(errors.poNumber)} placeholder="PO13600001" required />
              <FieldError message={errors.poNumber} />
            </label>
            <label className="col-span-2">
              Subject
              <input name="subject" className={field(errors.subject)} required />
              <FieldError message={errors.subject} />
            </label>
            <label className="col-span-2">
              Description
              <textarea name="description" rows={4} className={field(errors.description)} required />
              <FieldError message={errors.description} />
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
