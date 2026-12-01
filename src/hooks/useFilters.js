import { useState } from "react";

export default function useFilters(initial) {
  const [filters, setFilters] = useState(initial);
  const setFilter = (key, value) => setFilters((f) => ({ ...f, [key]: value }));
  return { filters, setFilter };
}
