// Date (YYYY-MM-DD) range. from/to khali ho to filter skip hota hai.
export const inDateRange = (iso, from, to) => {
  if (!from && !to) return true;
  const day = iso.slice(0, 10);
  if (from && day < from) return false;
  if (to && day > to) return false;
  return true;
};

// Search text ko multiple fields mein dhoondhta hai (case-insensitive)
export const matchesQuery = (query, fields) => {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  return fields.some((f) => String(f ?? "").toLowerCase().includes(q));
};

// Common filter: status + date range + search
export const filterRows = (rows, { query = "", status = "ALL", from = "", to = "" }, { searchFields, dateField = "createdAt" }) =>
  rows.filter(
    (r) =>
      (status === "ALL" || r.status === status) &&
      inDateRange(r[dateField], from, to) &&
      matchesQuery(query, searchFields(r))
  );
