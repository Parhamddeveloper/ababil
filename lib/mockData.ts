import type { SupportRequest } from "./requests";

const examples = [
  ["flight", "reissue", "SYZ – ABD (QR)", "Ali N."],
  ["flight", "cancellation", "IKA – NJF (EK)", "Sara M."],
  ["flight", "date_change", "NJF – IKA (EK)", "Reza K."],
  ["hotel", "amendment", "Najaf – Babylon Hotel", "Lina A."],
  ["flight", "name_correction", "THR – ZBR (TK)", "Omid R."],
  ["rail", "ticket_issue", "THR – MST (RAI)", "Fatemeh S."],
  ["hotel", "cancellation", "Mashhad – Espinas Hotel", "Hossein D."],
  ["other", "account_issue", "Agent portal login problem", "Mina G."],
] as const;

const statuses = ["open", "in_process", "need_reply", "closed"] as const;
const priorities = ["high", "medium", "low"] as const;

const descriptions = {
  reissue: "Please confirm the fare difference before reissuing this ticket.",
  cancellation: "Please check the cancellation fee and the refundable amount.",
  date_change: "Can we move this booking to the following day?",
  amendment: "Please confirm whether we can extend the stay by one night.",
  name_correction: "The passenger's last name needs a spelling correction.",
  ticket_issue: "The booking is confirmed but the ticket has not arrived.",
  account_issue: "I cannot sign in to the agent portal after resetting my password.",
};

const requests: SupportRequest[] = Array.from({ length: 96 }, (_, index) => {
  const [category, type, subject, agentName] = examples[index % examples.length];
  const created = Date.UTC(2026, 11, 21, 10, 24) - index * 6 * 3600000;

  return {
    reference: "SR" + String(45281 - index).padStart(8, "0"),
    poNumber: "PO" + (13625320 - index),
    category, type, subject, agentName,
    description: descriptions[type],
    createdAt: new Date(created).toISOString(),
    updatedAt: new Date(created + (index % 5) * 36000000).toISOString(),
    status: statuses[(index + Math.floor(index / 8)) % 4],
    priority: priorities[index % 3],
    unread: index % 5 < 3,
  };
});

export function getMockRequests(query: URLSearchParams) {
  const reference = query.get("reference")?.toUpperCase() ?? "";
  const from = query.get("fromDate");
  const to = query.get("toDate");
  const category = query.get("category");
  const priority = query.get("priority");
  const type = query.get("type");
  const status = query.get("status");

  const categoryItems = requests.filter(item => !category || item.category === category);
  const types = [...new Set(categoryItems.map(item => item.type))];
  const filtered = categoryItems.filter(item => {
    const date = item.createdAt.slice(0, 10);
    return (!priority || item.priority === priority)
      && (!type || item.type === type)
      && (!from || date >= from)
      && (!to || date <= to)
      && (item.reference.includes(reference) || item.poNumber.includes(reference));
  });

  const statusCounts: Record<string, number> = { unread: 0 };
  for (const item of filtered) {
    if (item.unread) statusCounts.unread++;
    statusCounts[item.status] = (statusCounts[item.status] ?? 0) + 1;
  }

  const results = filtered.filter(item =>
    (!status || item.status === status) && (!query.has("unread") || item.unread)
  );
  const sortBy = query.get("sortBy");
  const direction = query.get("sortDirection") === "asc" ? 1 : -1;
  results.sort((a, b) => {
    if (sortBy === "priority") {
      return direction * (priorities.indexOf(b.priority) - priorities.indexOf(a.priority));
    }
    const key = sortBy === "reference" || sortBy === "updatedAt" ? sortBy : "createdAt";
    return direction * a[key].localeCompare(b[key]);
  });

  const pageSize = Number(query.get("pageSize"));
  const start = (Number(query.get("page")) - 1) * pageSize;
  return {
    types,
    statusCounts,
    items: results.slice(start, start + pageSize),
    pagination: { totalItems: results.length, totalPages: Math.ceil(results.length / pageSize) },
  };
}
