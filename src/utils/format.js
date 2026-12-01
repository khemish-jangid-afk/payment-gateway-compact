export const formatINR = (n) => n === null || n === undefined || n === "" ? "—" : `₹${Number(n).toLocaleString("en-IN")}`;

export const formatDateTime = (iso) =>
  new Date(iso).toLocaleString("en-IN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

export const formatLongDate = (iso) =>
  iso ? new Date(iso)
    .toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })
    .toUpperCase() : "—";

export const maskAccount = (acc = "") => (acc.length > 4 ? "XXXXXX" + acc.slice(-4) : acc);

export const maskApiKey = (key = "") => (key ? `${key.slice(0, 8)}********` : "");

export const maskSecret = (value = "") => "*".repeat(value.length);

export const shortHash = (h = "") => (h.length > 16 ? `${h.slice(0, 10)}...${h.slice(-6)}` : h);
