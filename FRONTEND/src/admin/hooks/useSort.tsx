import { useState } from "react";

export function useSort(
  initialSortBy: string = "CompanyName",
  initialSortOrder: "asc" | "desc" = "desc"
) {
  const [sortBy, setSortBy] = useState<string>(initialSortBy);
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">(initialSortOrder);

  const toggleSortOrder = () => {
    setSortOrder((prev) => (prev === "asc" ? "desc" : "asc"));
  };

  return { sortBy, setSortBy, sortOrder, setSortOrder, toggleSortOrder };
}
