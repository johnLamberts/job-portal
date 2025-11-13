import { useState } from "react";

export const useFilter = (initialSearch = "", onFilterChange?: () => void) => {
  const [searchTerm, setSearchTerm] = useState(initialSearch);
  const [triggerFilter, setTriggerFilter] = useState(false);

  const handleFilter = (filterValue: any) => {
    setSearchTerm(filterValue);
    if (onFilterChange) onFilterChange();
  };

  return { searchTerm, triggerFilter, handleFilter };
};
